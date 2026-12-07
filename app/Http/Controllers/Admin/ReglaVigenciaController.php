<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ReglaVigencia;
use App\Models\TipoServicio;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ReglaVigenciaController extends Controller
{
    /**
     * Unidades admitidas por el cálculo actual de vigencias.
     */
    private const UNIDADES = [
        'dias' => 'Días',
        'meses' => 'Meses',
        'años' => 'Años',
    ];

    /**
     * Listado de reglas de vigencia.
     */
    public function index(Request $request): Response
    {
        $this->authorizePermission('reglas-vigencia.view');

        $filtros = $request->validate([
            'buscar' => ['nullable', 'string', 'max:100'],
            'estado' => ['nullable', Rule::in(['activo', 'inactivo'])],
        ]);

        $buscar = trim($filtros['buscar'] ?? '');
        $estado = $filtros['estado'] ?? '';

        $consulta = ReglaVigencia::query()
            ->with([
                'tipoServicio:id,codigo,nombre,categoria,activo,genera_vigencia',
            ]);

        if ($buscar !== '') {
            $consulta->whereHas('tipoServicio', function ($query) use ($buscar) {
                $query->where('codigo', 'like', "%{$buscar}%")
                    ->orWhere('nombre', 'like', "%{$buscar}%");
            });
        }

        if ($estado === 'activo') {
            $consulta->where('activo', true);
        } elseif ($estado === 'inactivo') {
            $consulta->where('activo', false);
        }

        $reglas = $consulta
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->paginate(10)
            ->withQueryString();

        /*
        |--------------------------------------------------------------------------
        | Estadísticas globales
        |--------------------------------------------------------------------------
        |
        | Se consideran servicios activos que generan vigencia.
        |
        | Un servicio puede:
        | - No tener ninguna regla registrada.
        | - Tener una regla activa.
        | - Tener una regla registrada, pero inactiva.
        |
        */

        $serviciosElegibles = TipoServicio::query()
            ->where('activo', true)
            ->where('genera_vigencia', true);

        $estadisticas = [
            'total' => ReglaVigencia::query()->count(),

            'activas' => ReglaVigencia::query()
                ->where('activo', true)
                ->count(),

            'inactivas' => ReglaVigencia::query()
                ->where('activo', false)
                ->count(),

            'servicios_sin_regla' => (clone $serviciosElegibles)
                ->whereDoesntHave('reglaVigencia')
                ->count(),

            'servicios_con_regla_inactiva' => (clone $serviciosElegibles)
                ->whereHas('reglaVigencia', function ($query) {
                    $query->where('activo', false);
                })
                ->count(),
        ];

        return Inertia::render('ReglasVigencia/Index', [
            'reglas' => $reglas,
            'estadisticas' => $estadisticas,
            'filtros' => [
                'buscar' => $buscar,
                'estado' => $estado,
            ],
            'unidades' => self::UNIDADES,
        ]);
    }

    /**
     * Formulario de creación.
     */
    public function create(): Response
    {
        $this->authorizePermission('reglas-vigencia.create');

        $servicios = TipoServicio::query()
            ->where('activo', true)
            ->where('genera_vigencia', true)
            ->whereDoesntHave('reglaVigencia')
            ->orderBy('nombre')
            ->get([
                'id',
                'codigo',
                'nombre',
                'categoria',
            ]);

        return Inertia::render('ReglasVigencia/Create', [
            'servicios' => $servicios,
            'unidades' => self::UNIDADES,
        ]);
    }

    /**
     * Registrar una regla de vigencia.
     */
    public function store(Request $request): RedirectResponse
    {
        $this->authorizePermission('reglas-vigencia.create');

        $validated = $request->validate([
            'tipo_servicio_id' => [
                'required',
                'integer',
                Rule::exists('tipo_servicios', 'id')
                    ->where('activo', true)
                    ->where('genera_vigencia', true),
                Rule::unique('regla_vigencias', 'tipo_servicio_id'),
            ],

            'duracion_valor' => [
                'required',
                'integer',
                'min:1',
                'max:65535',
            ],

            'duracion_unidad' => [
                'required',
                'string',
                Rule::in(array_keys(self::UNIDADES)),
            ],

            'requiere_renovacion' => [
                'required',
                'boolean',
            ],

            'observaciones' => [
                'nullable',
                'string',
                'max:5000',
            ],

            'activo' => [
                'required',
                'boolean',
            ],
        ], [
            'tipo_servicio_id.required' =>
            'Debes seleccionar un tipo de servicio.',

            'tipo_servicio_id.exists' =>
            'El servicio seleccionado no existe, está inactivo o no genera vigencia.',

            'tipo_servicio_id.unique' =>
            'Este tipo de servicio ya tiene una regla de vigencia registrada.',

            'duracion_valor.required' =>
            'Debes indicar la duración de la vigencia.',

            'duracion_valor.min' =>
            'La duración debe ser como mínimo 1.',

            'duracion_unidad.required' =>
            'Debes seleccionar la unidad de duración.',

            'duracion_unidad.in' =>
            'La unidad de duración seleccionada no es válida.',
        ]);

        ReglaVigencia::create($validated);

        return redirect()
            ->route('reglas-vigencia.index')
            ->with(
                'success',
                'Regla de vigencia registrada correctamente.'
            );
    }

    /**
     * Formulario de edición.
     */
    public function edit(ReglaVigencia $reglaVigencia): Response
    {
        $this->authorizePermission('reglas-vigencia.edit');

        $reglaVigencia->load('tipoServicio');

        $servicios = TipoServicio::query()
            ->where('genera_vigencia', true)
            ->where(function ($query) use ($reglaVigencia) {
                $query->where('activo', true)
                    ->orWhere('id', $reglaVigencia->tipo_servicio_id);
            })
            ->orderBy('nombre')
            ->get([
                'id',
                'codigo',
                'nombre',
                'categoria',
            ]);

        return Inertia::render('ReglasVigencia/Edit', [
            'regla' => $reglaVigencia,
            'servicios' => $servicios,
            'unidades' => self::UNIDADES,
        ]);
    }

    /**
     * Actualizar una regla de vigencia.
     */
    public function update(
        Request $request,
        ReglaVigencia $reglaVigencia
    ): RedirectResponse {
        $this->authorizePermission('reglas-vigencia.edit');

        $validated = $request->validate([
            'tipo_servicio_id' => [
                'required',
                'integer',
                Rule::exists('tipo_servicios', 'id')
                    ->where('genera_vigencia', true),
                Rule::unique('regla_vigencias', 'tipo_servicio_id')
                    ->ignore($reglaVigencia->id),
            ],

            'duracion_valor' => [
                'required',
                'integer',
                'min:1',
                'max:65535',
            ],

            'duracion_unidad' => [
                'required',
                'string',
                Rule::in(array_keys(self::UNIDADES)),
            ],

            'requiere_renovacion' => [
                'required',
                'boolean',
            ],

            'observaciones' => [
                'nullable',
                'string',
                'max:5000',
            ],
        ], [
            'tipo_servicio_id.required' =>
            'Debes seleccionar un tipo de servicio.',

            'tipo_servicio_id.exists' =>
            'El servicio seleccionado no existe o no genera vigencia.',

            'tipo_servicio_id.unique' =>
            'Este tipo de servicio ya tiene otra regla de vigencia registrada.',

            'duracion_valor.required' =>
            'Debes indicar la duración de la vigencia.',

            'duracion_valor.min' =>
            'La duración debe ser como mínimo 1.',

            'duracion_unidad.required' =>
            'Debes seleccionar la unidad de duración.',

            'duracion_unidad.in' =>
            'La unidad de duración seleccionada no es válida.',
        ]);

        // El estado no se modifica desde la edición.
        $reglaVigencia->update($validated);

        return redirect()
            ->route('reglas-vigencia.index')
            ->with(
                'success',
                'Regla de vigencia actualizada correctamente.'
            );
    }

    /**
     * Activar o desactivar una regla de vigencia.
     */
    public function cambiarEstado(
        ReglaVigencia $reglaVigencia
    ): RedirectResponse {
        $this->authorizePermission('reglas-vigencia.status');

        if (! $reglaVigencia->activo) {
            $servicio = $reglaVigencia->tipoServicio;

            if (
                ! $servicio ||
                ! $servicio->activo ||
                ! $servicio->genera_vigencia
            ) {
                return redirect()
                    ->route('reglas-vigencia.index')
                    ->with(
                        'error',
                        'No se puede activar la regla porque el tipo de servicio está inactivo o ya no genera vigencia.'
                    );
            }
        }

        $nuevoEstado = ! $reglaVigencia->activo;

        $reglaVigencia->update([
            'activo' => $nuevoEstado,
        ]);

        return redirect()
            ->route('reglas-vigencia.index')
            ->with(
                'success',
                $nuevoEstado
                    ? 'Regla de vigencia activada correctamente.'
                    : 'Regla de vigencia desactivada correctamente.'
            );
    }

    /**
     * Verificar permisos.
     */
    private function authorizePermission(string $permission): void
    {
        $user = auth()->user();

        abort_unless(
            $user && (
                $user->hasRole('Developer') ||
                $user->can($permission)
            ),
            403
        );
    }
}
