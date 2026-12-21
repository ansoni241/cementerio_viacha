<?php

namespace App\Http\Controllers;

use App\Models\Espacio;
use App\Models\FormularioInstitucional;
use App\Models\Operacion;
use App\Models\OperacionDetalle;
use App\Models\Pago;
use App\Models\PagoAplicacion;
use App\Services\VigenciaService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(
        Request $request,
        VigenciaService $vigenciaService
    ): Response {
        $usuario = $request->user();

        $inicioMes = now()->startOfMonth();
        $finMes = now()->endOfMonth();

        /*
        |--------------------------------------------------------------------------
        | Operaciones
        |--------------------------------------------------------------------------
        */

        $operaciones = null;

        if ($usuario->can('operaciones.view')) {
            $operaciones = [
                'total_mes' => Operacion::query()
                    ->whereBetween('fecha_operacion', [
                        $inicioMes->toDateString(),
                        $finMes->toDateString(),
                    ])
                    ->count(),

                'borradores' => Operacion::query()
                    ->where('estado', 'borrador')
                    ->whereBetween('fecha_operacion', [
                        $inicioMes->toDateString(),
                        $finMes->toDateString(),
                    ])
                    ->count(),

                'pendientes' => Operacion::query()
                    ->where('estado', 'pendiente')
                    ->whereBetween('fecha_operacion', [
                        $inicioMes->toDateString(),
                        $finMes->toDateString(),
                    ])
                    ->count(),

                'anuladas' => Operacion::query()
                    ->where('estado', 'anulado')
                    ->whereBetween('fecha_operacion', [
                        $inicioMes->toDateString(),
                        $finMes->toDateString(),
                    ])
                    ->count(),

                'recientes' => Operacion::query()
                    ->with([
                        'contribuyente:id,nombres,apellidos',
                    ])
                    ->orderByDesc('fecha_operacion')
                    ->orderByDesc('id')
                    ->limit(6)
                    ->get([
                        'id',
                        'numero_operacion',
                        'contribuyente_id',
                        'fecha_operacion',
                        'estado',
                        'importe_total',
                    ])
                    ->map(fn (Operacion $operacion) => [
                        'id' => $operacion->id,
                        'numero_operacion' => $operacion->numero_operacion,
                        'contribuyente' => trim(
                            ($operacion->contribuyente?->nombres ?? '') . ' ' .
                            ($operacion->contribuyente?->apellidos ?? '')
                        ),
                        'fecha_operacion' => $operacion->fecha_operacion?->format('d/m/Y'),
                        'estado' => $operacion->estado,
                        'importe_total' => (float) $operacion->importe_total,
                    ]),
            ];
        }

        /*
        |--------------------------------------------------------------------------
        | Pagos y recaudación
        |--------------------------------------------------------------------------
        */

        $pagos = null;

        if ($usuario->can('pagos.view')) {
            $pagos = [
                'total_mes' => Pago::query()
                    ->where('estado', 'registrado')
                    ->whereBetween('fecha_pago', [
                        $inicioMes,
                        $finMes,
                    ])
                    ->count(),

                'importe_mes' => (float) PagoAplicacion::query()
                    ->whereHas('pago', function ($query) use ($inicioMes, $finMes) {
                        $query
                            ->where('estado', 'registrado')
                            ->whereBetween('fecha_pago', [
                                $inicioMes,
                                $finMes,
                            ]);
                    })
                    ->sum('importe_aplicado'),
            ];
        }

        /*
        |--------------------------------------------------------------------------
        | Espacios
        |--------------------------------------------------------------------------
        */

        $espacios = null;

        if ($usuario->can('espacios.view')) {
            $conteoEspacios = Espacio::query()
                ->selectRaw('estado, COUNT(*) as total')
                ->groupBy('estado')
                ->pluck('total', 'estado');

            $espacios = [
                'total' => (int) $conteoEspacios->sum(),
                'disponibles' => (int) ($conteoEspacios['disponible'] ?? 0),
                'reservados' => (int) ($conteoEspacios['reservado'] ?? 0),
                'ocupados' => (int) ($conteoEspacios['ocupado'] ?? 0),
                'en_revision' => (int) ($conteoEspacios['en_revision'] ?? 0),
            ];
        }

        /*
        |--------------------------------------------------------------------------
        | Formularios institucionales
        |--------------------------------------------------------------------------
        */

        $formularios = null;

        if ($usuario->can('formularios-institucionales.view')) {
            $formularios = [
                'total_mes' => FormularioInstitucional::query()
                    ->whereBetween('fecha_emision', [
                        $inicioMes->toDateString(),
                        $finMes->toDateString(),
                    ])
                    ->count(),

                'recientes' => FormularioInstitucional::query()
                    ->with([
                        'operacion:id,contribuyente_id,numero_operacion',
                        'operacion.contribuyente:id,nombres,apellidos',
                    ])
                    ->orderByDesc('fecha_emision')
                    ->orderByDesc('id')
                    ->limit(5)
                    ->get([
                        'id',
                        'operacion_id',
                        'codigo_formulario',
                        'numero',
                        'gestion',
                        'fecha_emision',
                        'importe_total',
                        'estado',
                    ])
                    ->map(fn (FormularioInstitucional $formulario) => [
                        'id' => $formulario->id,
                        'codigo_formulario' => $formulario->codigo_formulario,
                        'numero' => $formulario->numero,
                        'gestion' => $formulario->gestion,
                        'fecha_emision' => $formulario->fecha_emision?->format('d/m/Y'),
                        'importe_total' => (float) $formulario->importe_total,
                        'estado' => $formulario->estado,
                        'numero_operacion' => $formulario->operacion?->numero_operacion,
                        'contribuyente' => trim(
                            ($formulario->operacion?->contribuyente?->nombres ?? '') . ' ' .
                            ($formulario->operacion?->contribuyente?->apellidos ?? '')
                        ),
                    ]),
            ];
        }

        /*
        |--------------------------------------------------------------------------
        | Alertas de vencimientos
        |--------------------------------------------------------------------------
        */

        $vencimientos = null;

        if ($usuario->can('vencimientos.view')) {
            $diasAviso = 30;

            $hoy = Carbon::today();
            $fechaLimite = $hoy->copy()->addDays($diasAviso);

            // Estadísticas generales de vigencias.
            $estadisticasVencimientos = $vigenciaService->estadisticas(
                $diasAviso
            );

            // Cinco servicios próximos a vencer.
            $proximosVencimientos = OperacionDetalle::query()
                ->with([
                    'operacion:id,numero_operacion,contribuyente_id',
                    'operacion.contribuyente:id,nombres,apellidos',
                    'tipoServicio:id,nombre',
                    'espacio:id,codigo,sector_id',
                    'espacio.sector:id,nombre',
                ])
                ->whereNotNull('fecha_fin_vigencia')
                ->whereDate('fecha_fin_vigencia', '>=', $hoy->toDateString())
                ->whereDate('fecha_fin_vigencia', '<=', $fechaLimite->toDateString())
                ->whereHas('tipoServicio', function ($query) {
                    $query->where('genera_vigencia', true);
                })
                ->orderBy('fecha_fin_vigencia')
                ->orderBy('id')
                ->limit(5)
                ->get([
                    'id',
                    'operacion_id',
                    'tipo_servicio_id',
                    'espacio_id',
                    'descripcion',
                    'fecha_fin_vigencia',
                ])
                ->map(function (OperacionDetalle $detalle) use ($hoy) {
                    $fechaVencimiento = Carbon::parse(
                        $detalle->fecha_fin_vigencia
                    )->startOfDay();

                    $contribuyente = $detalle->operacion?->contribuyente;

                    $nombreTitular = $contribuyente
                        ? trim(
                            $contribuyente->nombres . ' ' .
                            ($contribuyente->apellidos ?? '')
                        )
                        : 'Sin titular';

                    $espacio = $detalle->espacio
                        ? (
                            ($detalle->espacio->sector?->nombre ?? 'Sector')
                            . ' / ' .
                            $detalle->espacio->codigo
                        )
                        : 'No aplica';

                    return [
                        'id' => $detalle->id,
                        'numero_operacion' => $detalle->operacion?->numero_operacion
                            ?? 'Sin operación',
                        'titular' => $nombreTitular,
                        'servicio' => $detalle->tipoServicio?->nombre
                            ?? $detalle->descripcion,
                        'espacio' => $espacio,
                        'fecha_vencimiento' => $fechaVencimiento->format('d/m/Y'),
                        'dias_restantes' => (int) $hoy->diffInDays(
                            $fechaVencimiento,
                            false
                        ),
                    ];
                })
                ->values();

            $vencimientos = [
                'estadisticas' => $estadisticasVencimientos,
                'dias_aviso' => $diasAviso,
                'proximos' => $proximosVencimientos,
            ];
        }

        /*
        |--------------------------------------------------------------------------
        | Permisos para visualizar los módulos
        |--------------------------------------------------------------------------
        */

        $permisosModulos = [
            'operaciones' => $usuario->can('operaciones.view'),
            'formularios' => $usuario->can('formularios-institucionales.view'),
            'contribuyentes' => $usuario->can('contribuyentes.view'),
            'difuntos' => $usuario->can('difuntos.view'),
            'espacios' => $usuario->can('espacios.view'),
            'sectores' => $usuario->can('sectores.view'),
            'tipoServicios' => $usuario->can('tipo-servicios.view'),
            'tarifas' => $usuario->can('tarifas.view'),
            'reglasVigencia' => $usuario->can('reglas-vigencia.view'),
            'usuarios' => $usuario->can('usuarios.view'),
            'pagos' => $usuario->can('pagos.view'),
            'reportes' => $usuario->can('reportes.view'),
            'vencimientos' => $usuario->can('vencimientos.view'),
        ];

        /*
        |--------------------------------------------------------------------------
        | Respuesta para Inertia
        |--------------------------------------------------------------------------
        */

        return Inertia::render('dashboard', [
            'periodo' => ucfirst(
                now()->locale('es')->translatedFormat('F Y')
            ),

            'usuario' => [
                'nombre' => $usuario->name,
            ],

            'operaciones' => $operaciones,
            'pagos' => $pagos,
            'espacios' => $espacios,
            'formularios' => $formularios,
            'vencimientos' => $vencimientos,
            'permisosModulos' => $permisosModulos,
        ]);
    }
}
