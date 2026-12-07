<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreOperacionRequest;
use App\Models\Contribuyente;
use App\Models\Difunto;
use App\Models\Espacio;
use App\Models\Operacion;
use App\Models\TipoServicio;
use App\Services\OperacionService;
use App\Services\PagoService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class OperacionController extends Controller
{
    /**
     * Listado de operaciones.
     */
    public function index(Request $request): Response
    {
        $this->authorizePermission('operaciones.view');

        $filtros = $request->validate([
            'buscar' => ['nullable', 'string', 'max:150'],
            'estado' => [
                'nullable',
                Rule::in([
                    'borrador',
                    'pendiente',
                    'pagado',
                    'anulado',
                ]),
            ],
            'desde' => ['nullable', 'date'],
            'hasta' => [
                'nullable',
                'date',
                'after_or_equal:desde',
            ],
        ]);

        $buscar = trim($filtros['buscar'] ?? '');
        $estado = $filtros['estado'] ?? '';
        $desde = $filtros['desde'] ?? '';
        $hasta = $filtros['hasta'] ?? '';

        /*
        |--------------------------------------------------------------------------
        | Consulta principal
        |--------------------------------------------------------------------------
        */

        $consulta = Operacion::query()
            ->with([
                'contribuyente:id,nombres,apellidos,numero_documento',
                'detalles:id,operacion_id,descripcion,subtotal',
            ]);

        /*
        |--------------------------------------------------------------------------
        | Búsqueda general
        |--------------------------------------------------------------------------
        |
        | Permite buscar por:
        | - Número de operación.
        | - Identificador numérico.
        | - Nombre y apellido del contribuyente.
        | - Número de documento.
        | - Descripción del detalle.
        | - Nombre o código del tipo de servicio.
        |
        */

        if ($buscar !== '') {
            $terminos = preg_split('/\s+/', $buscar) ?: [];

            $consulta->where(function ($query) use ($buscar, $terminos) {
                $query->where(
                    'numero_operacion',
                    'like',
                    "%{$buscar}%"
                );

                if (ctype_digit($buscar)) {
                    $query->orWhere('id', (int) $buscar);
                }

                $query->orWhereHas(
                    'contribuyente',
                    function ($contribuyente) use ($terminos) {
                        foreach ($terminos as $termino) {
                            $contribuyente->where(function ($persona) use ($termino) {
                                $persona
                                    ->where(
                                        'nombres',
                                        'like',
                                        "%{$termino}%"
                                    )
                                    ->orWhere(
                                        'apellidos',
                                        'like',
                                        "%{$termino}%"
                                    )
                                    ->orWhere(
                                        'numero_documento',
                                        'like',
                                        "%{$termino}%"
                                    );
                            });
                        }
                    }
                );

                $query->orWhereHas(
                    'detalles',
                    function ($detalle) use ($buscar) {
                        $detalle
                            ->where(
                                'descripcion',
                                'like',
                                "%{$buscar}%"
                            )
                            ->orWhereHas(
                                'tipoServicio',
                                function ($servicio) use ($buscar) {
                                    $servicio
                                        ->where(
                                            'nombre',
                                            'like',
                                            "%{$buscar}%"
                                        )
                                        ->orWhere(
                                            'codigo',
                                            'like',
                                            "%{$buscar}%"
                                        );
                                }
                            );
                    }
                );
            });
        }

        /*
        |--------------------------------------------------------------------------
        | Filtro por estado
        |--------------------------------------------------------------------------
        */

        if ($estado !== '') {
            $consulta->where('estado', $estado);
        }

        /*
        |--------------------------------------------------------------------------
        | Filtros por fecha
        |--------------------------------------------------------------------------
        */

        if ($desde !== '') {
            $consulta->whereDate('fecha_operacion', '>=', $desde);
        }

        if ($hasta !== '') {
            $consulta->whereDate('fecha_operacion', '<=', $hasta);
        }

        /*
        |--------------------------------------------------------------------------
        | Resultados paginados
        |--------------------------------------------------------------------------
        */

        $operaciones = $consulta
            ->latest('id')
            ->paginate(15)
            ->withQueryString();

        /*
        |--------------------------------------------------------------------------
        | Estadísticas globales
        |--------------------------------------------------------------------------
        |
        | Estos valores muestran el total de operaciones por estado en todo
        | el sistema, independientemente de los filtros seleccionados.
        |
        */

        $estadisticas = [
            'total' => Operacion::query()->count(),

            'borrador' => Operacion::query()
                ->where('estado', 'borrador')
                ->count(),

            'pendiente' => Operacion::query()
                ->where('estado', 'pendiente')
                ->count(),

            'pagado' => Operacion::query()
                ->where('estado', 'pagado')
                ->count(),

            'anulado' => Operacion::query()
                ->where('estado', 'anulado')
                ->count(),
        ];

        return Inertia::render('Operaciones/Index', [
            'operaciones' => $operaciones,

            'estadisticas' => $estadisticas,

            'filtros' => [
                'buscar' => $buscar,
                'estado' => $estado,
                'desde' => $desde,
                'hasta' => $hasta,
            ],
        ]);
    }

    /**
     * Formulario de creación.
     */
    public function create(): Response
    {
        $this->authorizePermission('operaciones.create');

        return Inertia::render('Operaciones/Create', [
            'contribuyentes' => Contribuyente::query()
                ->where('activo', true)
                ->orderBy('nombres')
                ->get([
                    'id',
                    'tipo_documento',
                    'numero_documento',
                    'nombres',
                    'apellidos',
                ]),

            'difuntos' => Difunto::query()
                ->orderBy('nombres')
                ->get([
                    'id',
                    'nombres',
                    'apellidos',
                    'fecha_fallecimiento',
                ]),

            'servicios' => TipoServicio::query()
                ->where('activo', true)
                ->withExists([
                    'reglaVigencia as regla_vigencia_activa' => function ($query) {
                        $query->where('activo', true);
                    },
                ])
                ->orderBy('nombre')
                ->get([
                    'id',
                    'codigo',
                    'nombre',
                    'descripcion',
                    'categoria',
                    'requiere_espacio',
                    'genera_vigencia',
                ]),

            'espacios' => Espacio::query()
                ->whereIn('estado', ['disponible', 'ocupado'])
                ->with('sector:id,nombre')
                ->orderBy('codigo')
                ->get([
                    'id',
                    'sector_id',
                    'codigo',
                    'tipo_espacio',
                    'estado',
                ]),
        ]);
    }

    /**
     * Registrar una operación.
     */
    public function store(
        StoreOperacionRequest $request,
        OperacionService $operacionService
    ): RedirectResponse {
        $this->authorizePermission('operaciones.create');

        $operacion = $operacionService->crear(
            $request->validated(),
            (int) $request->user()->id
        );

        return redirect()
            ->route('operaciones.show', $operacion)
            ->with(
                'success',
                'La operación se registró correctamente.'
            );
    }

    /**
     * Mostrar el detalle de una operación.
     */
    public function show(Operacion $operacion): Response
    {
        $this->authorizePermission('operaciones.view');

        $operacion->load([
            'contribuyente',
            'difunto',
            'detalles.tipoServicio',
            'detalles.espacio.sector',
            'formularioInstitucional',
            'facturasTributarias',
            'aplicacionesPago.pago',
        ]);

        $saldo = app(PagoService::class)->consultarSaldo(
            $operacion->id
        );

        return Inertia::render('Operaciones/Show', [
            'operacion' => $operacion,
            'saldo' => $saldo,
        ]);
    }

    /**
     * Confirmar una operación.
     */
    public function confirmar(
        Operacion $operacion,
        OperacionService $operacionService
    ): RedirectResponse {
        $this->authorizePermission('operaciones.confirm');

        $operacionService->confirmar($operacion->id);

        return redirect()
            ->route('operaciones.show', $operacion)
            ->with(
                'success',
                'La operación fue confirmada correctamente.'
            );
    }

    /**
     * Anular una operación.
     */
    public function anular(
        Operacion $operacion,
        OperacionService $operacionService
    ): RedirectResponse {
        $this->authorizePermission('operaciones.cancel');

        $operacionService->anular($operacion->id);

        return redirect()
            ->route('operaciones.show', $operacion)
            ->with(
                'success',
                'La operación fue anulada correctamente.'
            );
    }

    /**
     * Verificar permisos del usuario autenticado.
     */
    private function authorizePermission(string $permission): void
    {
        $user = request()->user();

        abort_unless(
            $user && (
                $user->hasRole('Developer') ||
                $user->can($permission)
            ),
            403,
            'No tienes autorización para realizar esta acción.'
        );
    }
}
