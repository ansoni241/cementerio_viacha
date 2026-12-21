<?php

namespace App\Http\Controllers\Admin;

use App\Exports\Reportes\ReporteExcelExport;
use App\Http\Controllers\Controller;
use App\Models\Espacio;
use App\Models\FormularioInstitucional;
use App\Models\Operacion;
use App\Models\OperacionDetalle;
use App\Models\Pago;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Maatwebsite\Excel\Facades\Excel;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Symfony\Component\HttpFoundation\Response as HttpResponse;

class ReporteController extends Controller
{
    /**
     * Mostrar los reportes institucionales.
     */
    public function index(Request $request): Response
    {
        $filtros = $this->obtenerFiltros($request);

        $datos = $this->construirReporte($filtros);

        $pagos = $this->consultaPagos($filtros)
            ->with([
                'aplicacionesPago.operacion.contribuyente',
            ])
            ->orderByDesc('fecha_pago')
            ->orderByDesc('id')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Reportes/Index', [
            'filtros' => $filtros,
            'resumen' => $datos['resumen'],
            'metodosPago' => $datos['metodosPago'],
            'recaudacionDiaria' => $datos['recaudacionDiaria'],
            'operacionesPorEstado' => $datos['operacionesPorEstado'],
            'servicios' => $datos['servicios'],
            'metodosDisponibles' => $datos['metodosDisponibles'],
            'pagos' => $pagos,
            'puedeVerRecibos' => $request->user()->can('pagos.receipt'),
        ]);
    }

    /**
     * Exportar reporte a Excel.
     */
    public function excel(Request $request): BinaryFileResponse
    {
        $filtros = $this->obtenerFiltros($request);

        $datos = $this->construirReporte($filtros, true);

        $datosExcel = $this->prepararDatosExcel($datos);

        $nombreArchivo = sprintf(
            'reporte-cementerio-%s-al-%s.xlsx',
            str_replace('-', '', $filtros['desde']),
            str_replace('-', '', $filtros['hasta'])
        );

        return Excel::download(
            new ReporteExcelExport($datosExcel),
            $nombreArchivo
        );
    }

    /**
     * Exportar reporte a PDF.
     */
    public function pdf(Request $request): HttpResponse
    {
        $filtros = $this->obtenerFiltros($request);

        $datos = $this->construirReporte($filtros, true);

        $pdf = Pdf::loadView('reportes.pdf', [
            ...$datos,
            'usuario' => $request->user()->name,
            'generadoEn' => now()->format('d/m/Y H:i'),
        ])->setPaper('a4', 'landscape');

        $nombreArchivo = sprintf(
            'reporte-cementerio-%s-al-%s.pdf',
            str_replace('-', '', $filtros['desde']),
            str_replace('-', '', $filtros['hasta'])
        );

        return $pdf->download($nombreArchivo);
    }

    /**
     * Obtener y validar los filtros.
     */
    private function obtenerFiltros(Request $request): array
    {
        $validado = $request->validate([
            'desde' => ['nullable', 'date'],
            'hasta' => ['nullable', 'date'],
            'metodo_pago' => ['nullable', 'string', 'max:50'],
        ]);

        $desde = $validado['desde']
            ?? now()->startOfMonth()->toDateString();

        $hasta = $validado['hasta']
            ?? now()->toDateString();

        $metodoPago = $validado['metodo_pago'] ?? '';

        if ($hasta < $desde) {
            throw ValidationException::withMessages([
                'hasta' => 'La fecha final no puede ser anterior a la fecha inicial.',
            ]);
        }

        return [
            'desde' => $desde,
            'hasta' => $hasta,
            'metodo_pago' => $metodoPago,
        ];
    }

    /**
     * Consulta base de pagos del periodo.
     */
    private function consultaPagos(array $filtros): Builder
    {
        $query = Pago::query()
            ->where('estado', 'registrado')
            ->whereDate('fecha_pago', '>=', $filtros['desde'])
            ->whereDate('fecha_pago', '<=', $filtros['hasta']);

        if ($filtros['metodo_pago'] !== '') {
            $query->where('metodo_pago', $filtros['metodo_pago']);
        }

        return $query;
    }

    /**
     * Construir los datos comunes de los reportes.
     *
     * Cuando $incluirTodosLosPagos es false, se devuelve un
     * conjunto de datos para la pantalla. Cuando es true,
     * se cargan todos los pagos del periodo para exportarlos.
     */
    private function construirReporte(
        array $filtros,
        bool $incluirTodosLosPagos = false
    ): array {
        $pagosQuery = $this->consultaPagos($filtros);

        /*
        |--------------------------------------------------------------------------
        | Resumen general
        |--------------------------------------------------------------------------
        */

        $resumen = [
            'total_pagos' => (int) (clone $pagosQuery)->count(),
            'importe_recaudado' => (float) (clone $pagosQuery)->sum('importe'),

            'total_operaciones' => Operacion::query()
                ->whereBetween('fecha_operacion', [
                    $filtros['desde'],
                    $filtros['hasta'],
                ])
                ->count(),
        ];

        /*
        |--------------------------------------------------------------------------
        | Recaudación por método de pago
        |--------------------------------------------------------------------------
        */

        $metodosPago = (clone $pagosQuery)
            ->selectRaw('
                metodo_pago,
                COUNT(*) as cantidad,
                SUM(importe) as importe_total
            ')
            ->groupBy('metodo_pago')
            ->orderByDesc('importe_total')
            ->get()
            ->map(fn($registro) => [
                'metodo_pago' => $registro->metodo_pago,
                'cantidad' => (int) $registro->cantidad,
                'importe_total' => (float) $registro->importe_total,
            ])
            ->values()
            ->all();

        /*
        |--------------------------------------------------------------------------
        | Recaudación diaria
        |--------------------------------------------------------------------------
        */

        $recaudacionDiaria = (clone $pagosQuery)
            ->selectRaw('
                DATE(fecha_pago) as fecha,
                COUNT(*) as cantidad,
                SUM(importe) as importe_total
            ')
            ->groupByRaw('DATE(fecha_pago)')
            ->orderBy('fecha')
            ->get()
            ->map(fn($registro) => [
                'fecha' => (string) $registro->fecha,
                'cantidad' => (int) $registro->cantidad,
                'importe_total' => (float) $registro->importe_total,
            ])
            ->values()
            ->all();

        /*
        |--------------------------------------------------------------------------
        | Operaciones por estado
        |--------------------------------------------------------------------------
        */

        $operacionesQuery = Operacion::query()
            ->whereBetween('fecha_operacion', [
                $filtros['desde'],
                $filtros['hasta'],
            ]);

        $operacionesPorEstado = (clone $operacionesQuery)
            ->selectRaw('
                estado,
                COUNT(*) as cantidad,
                SUM(importe_total) as importe_total
            ')
            ->groupBy('estado')
            ->orderByDesc('cantidad')
            ->get()
            ->map(fn($registro) => [
                'estado' => $registro->estado,
                'cantidad' => (int) $registro->cantidad,
                'importe_total' => (float) $registro->importe_total,
            ])
            ->values()
            ->all();

        /*
        |--------------------------------------------------------------------------
        | Servicios incluidos en las operaciones
        |--------------------------------------------------------------------------
        */

        $servicios = OperacionDetalle::query()
            ->with([
                'tipoServicio:id,codigo,nombre,categoria',
            ])
            ->whereHas('operacion', function (Builder $query) use ($filtros) {
                $query->whereBetween('fecha_operacion', [
                    $filtros['desde'],
                    $filtros['hasta'],
                ]);
            })
            ->selectRaw('
                tipo_servicio_id,
                COUNT(*) as cantidad,
                SUM(subtotal) as importe_servicios
            ')
            ->groupBy('tipo_servicio_id')
            ->orderByDesc('importe_servicios')
            ->get()
            ->map(fn(OperacionDetalle $detalle) => [
                'tipo_servicio_id' => $detalle->tipo_servicio_id,
                'codigo' => $detalle->tipoServicio?->codigo ?? '',
                'nombre' => $detalle->tipoServicio?->nombre
                    ?? 'Servicio no disponible',
                'categoria' => $detalle->tipoServicio?->nombre_categoria
                    ?? 'No disponible',
                'cantidad' => (int) $detalle->cantidad,
                'importe_servicios' => (float) $detalle->importe_servicios,
            ])
            ->values()
            ->all();

        /*
        |--------------------------------------------------------------------------
        | Métodos de pago disponibles
        |--------------------------------------------------------------------------
        */

        $metodosDisponibles = Pago::query()
            ->whereNotNull('metodo_pago')
            ->where('metodo_pago', '<>', '')
            ->distinct()
            ->orderBy('metodo_pago')
            ->pluck('metodo_pago')
            ->values()
            ->all();

        /*
        |--------------------------------------------------------------------------
        | Detalle de pagos
        |--------------------------------------------------------------------------
        */

        $consultaDetalle = (clone $pagosQuery)
            ->with([
                'aplicacionesPago.operacion.contribuyente',
            ])
            ->orderByDesc('fecha_pago')
            ->orderByDesc('id');

        $pagos = $incluirTodosLosPagos
            ? $consultaDetalle->get()
            : $consultaDetalle->limit(15)->get();

        return [
            'filtros' => $filtros,
            'resumen' => $resumen,
            'metodosPago' => $metodosPago,
            'recaudacionDiaria' => $recaudacionDiaria,
            'operacionesPorEstado' => $operacionesPorEstado,
            'servicios' => $servicios,
            'metodosDisponibles' => $metodosDisponibles,
            'pagos' => $pagos,
        ];
    }

    /**
     * Preparar los datos para el libro Excel.
     */
    private function prepararDatosExcel(array $datos): array
    {
        $filasResumen = [
            [
                'RESUMEN GENERAL',
                'Recaudación registrada',
                $datos['resumen']['total_pagos'],
                $datos['resumen']['importe_recaudado'],
            ],
            [
                'RESUMEN GENERAL',
                'Operaciones del periodo',
                $datos['resumen']['total_operaciones'],
                null,
            ],
        ];

        foreach ($datos['metodosPago'] as $metodo) {
            $filasResumen[] = [
                'RECAUDACIÓN POR MÉTODO',
                $metodo['metodo_pago'],
                $metodo['cantidad'],
                $metodo['importe_total'],
            ];
        }

        foreach ($datos['recaudacionDiaria'] as $dia) {
            $filasResumen[] = [
                'RECAUDACIÓN DIARIA',
                $dia['fecha'],
                $dia['cantidad'],
                $dia['importe_total'],
            ];
        }

        foreach ($datos['operacionesPorEstado'] as $operacion) {
            $filasResumen[] = [
                'OPERACIONES POR ESTADO',
                $operacion['estado'],
                $operacion['cantidad'],
                $operacion['importe_total'],
            ];
        }

        $filasPagos = $datos['pagos']->map(function (Pago $pago) {
            $operaciones = $pago->aplicacionesPago
                ->map(fn($aplicacion) => $aplicacion->operacion?->numero_operacion)
                ->filter()
                ->unique()
                ->implode(', ');

            $contribuyentes = $pago->aplicacionesPago
                ->map(function ($aplicacion) {
                    $contribuyente = $aplicacion->operacion?->contribuyente;

                    return $contribuyente
                        ? trim($contribuyente->nombres . ' ' . $contribuyente->apellidos)
                        : null;
                })
                ->filter()
                ->unique()
                ->implode(', ');

            return [
                $pago->numero_recibo,
                $pago->fecha_pago?->format('d/m/Y H:i'),
                $operaciones,
                $contribuyentes,
                $pago->metodo_pago,
                $pago->referencia,
                $pago->estado,
                (float) $pago->importe,
            ];
        })->all();

        $filasOperaciones = array_map(
            fn(array $operacion) => [
                $operacion['estado'],
                $operacion['cantidad'],
                $operacion['importe_total'],
            ],
            $datos['operacionesPorEstado']
        );

        $filasServicios = array_map(
            fn(array $servicio) => [
                $servicio['codigo'],
                $servicio['nombre'],
                $servicio['categoria'],
                $servicio['cantidad'],
                $servicio['importe_servicios'],
            ],
            $datos['servicios']
        );

        return [
            'resumen' => $filasResumen,
            'pagos' => $filasPagos,
            'operaciones' => $filasOperaciones,
            'servicios' => $filasServicios,
        ];
    }
}
