<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\FormularioInstitucional;
use App\Models\Operacion;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class FormularioInstitucionalController extends Controller
{
    public function index(Request $request)
    {
        $buscar = trim((string) $request->query('buscar', ''));

        // Operaciones que todavía no tienen formulario institucional.
        $operacionesConFormulario = FormularioInstitucional::query()
            ->select('operacion_id');

        $operaciones = Operacion::query()
            ->with([
                'contribuyente:id,nombres,apellidos,numero_documento',
            ])
            ->whereIn('estado', ['pendiente', 'pagado'])
            ->whereNotIn('id', $operacionesConFormulario)
            ->when($buscar !== '', function ($query) use ($buscar) {
                $termino = "%{$buscar}%";

                $query->where(function ($q) use ($termino) {
                    $q->where('numero_operacion', 'like', $termino)
                        ->orWhereHas('contribuyente', function ($contribuyente) use ($termino) {
                            $contribuyente->where(function ($c) use ($termino) {
                                $c->where('nombres', 'like', $termino)
                                    ->orWhere('apellidos', 'like', $termino)
                                    ->orWhere('numero_documento', 'like', $termino)
                                    ->orWhereRaw(
                                        "CONCAT(nombres, ' ', apellidos) LIKE ?",
                                        [$termino]
                                    );
                            });
                        });
                });
            })
            ->orderByDesc('fecha_operacion')
            ->paginate(15, ['*'], 'operaciones_page')
            ->withQueryString();

        // Formularios institucionales ya emitidos.
        $formularios = FormularioInstitucional::query()
            ->with([
                'operacion.contribuyente',
            ])
            ->when($buscar !== '', function ($query) use ($buscar) {
                $termino = "%{$buscar}%";

                $query->where(function ($q) use ($termino) {
                    $q->where('codigo_formulario', 'like', $termino)
                        ->orWhere('gestion', 'like', $termino)
                        ->orWhere('numero', 'like', $termino)
                        ->orWhereHas('operacion', function ($operacion) use ($termino) {
                            $operacion->where('numero_operacion', 'like', $termino)
                                ->orWhereHas('contribuyente', function ($contribuyente) use ($termino) {
                                    $contribuyente->where(function ($c) use ($termino) {
                                        $c->where('nombres', 'like', $termino)
                                            ->orWhere('apellidos', 'like', $termino)
                                            ->orWhere('numero_documento', 'like', $termino)
                                            ->orWhereRaw(
                                                "CONCAT(nombres, ' ', apellidos) LIKE ?",
                                                [$termino]
                                            );
                                    });
                                });
                        });
                });
            })
            ->orderByDesc('fecha_emision')
            ->paginate(10, ['*'], 'formularios_page')
            ->withQueryString();

        return Inertia::render('FormulariosInstitucionales/Index', [
            'operaciones' => $operaciones,
            'formularios' => $formularios,
            'filtros' => [
                'buscar' => $buscar,
            ],
        ]);
    }

    public function store(Operacion $operacion): RedirectResponse
    {
        $formulario = DB::transaction(function () use ($operacion) {
            $operacionBloqueada = Operacion::query()
                ->whereKey($operacion->id)
                ->lockForUpdate()
                ->firstOrFail();

            // Solo operaciones confirmadas pueden tener formulario.
            if (! in_array($operacionBloqueada->estado, [
                'pendiente',
                'pagado',
            ], true)) {
                abort(422, 'Solo se pueden emitir formularios de operaciones confirmadas.');
            }

            // Evitar emitir más de un formulario por operación.
            $existente = FormularioInstitucional::query()
                ->where('operacion_id', $operacionBloqueada->id)
                ->first();

            if ($existente) {
                return $existente;
            }

            $gestion = (int) now()->format('Y');
            $codigo = 'HR-ACG-001';

            $ultimoNumero = FormularioInstitucional::query()
                ->where('codigo_formulario', $codigo)
                ->where('gestion', $gestion)
                ->lockForUpdate()
                ->max('numero');

            return FormularioInstitucional::create([
                'operacion_id' => $operacionBloqueada->id,
                'codigo_formulario' => $codigo,
                'numero' => ((int) $ultimoNumero) + 1,
                'gestion' => $gestion,
                'fecha_emision' => now()->toDateString(),
                'importe_total' => $operacionBloqueada->importe_total,
                'estado' => 'emitido',
                'emitido_por' => auth()->id(),
            ]);
        }, 3);

        return redirect()
            ->route('formularios-institucionales.show', $formulario)
            ->with('success', 'El formulario institucional está disponible para imprimir.');
    }

    public function show(FormularioInstitucional $formularioInstitucional): Response
    {
        $formularioInstitucional->load([
            'operacion.contribuyente',
            'operacion.detalles.tipoServicio',
            'operacion.detalles.espacio.sector',
            'emisor',
        ]);

        return Inertia::render('FormulariosInstitucionales/Show', [
            'formulario' => $formularioInstitucional,
        ]);
    }
}
