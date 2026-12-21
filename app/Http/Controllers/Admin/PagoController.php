<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StorePagoRequest;
use App\Models\Operacion;
use App\Models\Pago;
use App\Services\PagoService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PagoController extends Controller
{
    /**
     * Mostrar el historial de pagos.
     */
    public function index(Request $request): Response
    {
        $filtros = $request->validate([
            'buscar' => ['nullable', 'string', 'max:100'],
            'desde' => ['nullable', 'date'],
            'hasta' => ['nullable', 'date'],
            'metodo_pago' => ['nullable', 'string', 'max:50'],
            'estado' => ['nullable', 'string', 'max:50'],
        ]);

        $buscar = trim($filtros['buscar'] ?? '');

        $query = Pago::query()
            ->with([
                'aplicacionesPago.operacion.contribuyente',
            ]);

        /*
        |--------------------------------------------------------------------------
        | Búsqueda
        |--------------------------------------------------------------------------
        */

        if ($buscar !== '') {
            $query->where(function (Builder $consulta) use ($buscar) {
                $termino = "%{$buscar}%";

                $consulta
                    ->where('numero_recibo', 'like', $termino)
                    ->orWhere('referencia', 'like', $termino)
                    ->orWhereHas(
                        'aplicacionesPago.operacion',
                        function (Builder $operacion) use ($termino) {
                            $operacion
                                ->where('numero_operacion', 'like', $termino)
                                ->orWhereHas(
                                    'contribuyente',
                                    function (Builder $contribuyente) use ($termino) {
                                        $contribuyente
                                            ->where('nombres', 'like', $termino)
                                            ->orWhere('apellidos', 'like', $termino)
                                            ->orWhere(
                                                'numero_documento',
                                                'like',
                                                $termino
                                            );
                                    }
                                );
                        }
                    );
            });
        }

        /*
        |--------------------------------------------------------------------------
        | Filtros
        |--------------------------------------------------------------------------
        */

        if (!empty($filtros['desde'])) {
            $query->whereDate('fecha_pago', '>=', $filtros['desde']);
        }

        if (!empty($filtros['hasta'])) {
            $query->whereDate('fecha_pago', '<=', $filtros['hasta']);
        }

        if (!empty($filtros['metodo_pago'])) {
            $query->where('metodo_pago', $filtros['metodo_pago']);
        }

        if (!empty($filtros['estado'])) {
            $query->where('estado', $filtros['estado']);
        }

        /*
        |--------------------------------------------------------------------------
        | Resumen de resultados filtrados
        |--------------------------------------------------------------------------
        */

        $resumen = [
            'total' => (clone $query)->count(),
            'importe_total' => (float) (clone $query)->sum('importe'),
        ];

        /*
        |--------------------------------------------------------------------------
        | Listado paginado
        |--------------------------------------------------------------------------
        */

        $pagos = $query
            ->orderByDesc('fecha_pago')
            ->orderByDesc('id')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Pagos/Index', [
            'pagos' => $pagos,
            'filtros' => [
                'buscar' => $filtros['buscar'] ?? '',
                'desde' => $filtros['desde'] ?? '',
                'hasta' => $filtros['hasta'] ?? '',
                'metodo_pago' => $filtros['metodo_pago'] ?? '',
                'estado' => $filtros['estado'] ?? '',
            ],
            'resumen' => $resumen,
            'canCancel' => $request->user()->can('pagos.cancel'),
        ]);
    }

    /**
     * Registrar un pago para una operación.
     */
    public function store(
        StorePagoRequest $request,
        Operacion $operacion,
        PagoService $pagoService
    ): RedirectResponse {
        $pago = $pagoService->registrar(
            [
                ...$request->validated(),
                'operacion_id' => $operacion->id,
            ],
            (int) $request->user()->id
        );

        return redirect()
            ->route('operaciones.show', $operacion)
            ->with('success', 'El pago se registró correctamente.')
            ->with('pago_registrado_id', $pago->id);
    }

    /**
     * Anular un pago registrado.
     */
    public function anular(
        Request $request,
        Pago $pago,
        PagoService $pagoService
    ): RedirectResponse {
        $datos = $request->validate([
            'motivo_anulacion' => [
                'required',
                'string',
                'min:5',
                'max:1000',
            ],
        ], [
            'motivo_anulacion.required' => 'Debes indicar el motivo de la anulación.',
            'motivo_anulacion.min' => 'El motivo debe tener al menos 5 caracteres.',
            'motivo_anulacion.max' => 'El motivo no puede superar los 1000 caracteres.',
        ]);

        $pagoService->anular(
            $pago->id,
            $datos['motivo_anulacion'],
            (int) $request->user()->id
        );

        return redirect()
            ->route('pagos.index')
            ->with('success', 'El pago fue anulado correctamente.');
    }

    /**
     * Mostrar el recibo de un pago.
     */
    public function recibo(Pago $pago): Response
    {
        $pago->load([
            'aplicacionesPago.operacion.contribuyente',
            'aplicacionesPago.operacion.detalles.tipoServicio',
        ]);

        return Inertia::render('Pagos/Recibo', [
            'pago' => $pago,
        ]);
    }
}
