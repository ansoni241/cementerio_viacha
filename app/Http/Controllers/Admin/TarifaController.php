<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Tarifa;
use App\Models\TipoServicio;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class TarifaController extends Controller
{
    /**
     * Verificar permisos del usuario.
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

    /**
     * Listado de tarifas.
     */
    public function index(Request $request): Response
    {
        $this->authorizePermission('tarifas.view');

        $filtros = $request->validate([
            'buscar' => ['nullable', 'string', 'max:100'],
            'estado' => ['nullable', 'in:activo,inactivo'],
        ]);

        $buscar = trim($filtros['buscar'] ?? '');
        $estado = $filtros['estado'] ?? '';

        $consulta = Tarifa::query()
            ->with('tipoServicio:id,codigo,nombre')
            ->when($buscar !== '', function ($query) use ($buscar) {
                $query->where(function ($subquery) use ($buscar) {
                    $subquery
                        ->where('importe', 'like', "%{$buscar}%")
                        ->orWhereHas('tipoServicio', function ($servicio) use ($buscar) {
                            $servicio
                                ->where('nombre', 'like', "%{$buscar}%")
                                ->orWhere('codigo', 'like', "%{$buscar}%");
                        });
                });
            })
            ->when(
                $estado !== '',
                fn ($query) => $query->where(
                    'activo',
                    $estado === 'activo'
                )
            );

        $tarifas = (clone $consulta)
            ->orderByDesc('vigente_desde')
            ->orderByDesc('id')
            ->paginate(10)
            ->withQueryString();

        // Estadísticas globales: independientes de los filtros
        // y de la página que esté consultando el usuario.
        $estadisticas = [
            'total' => Tarifa::query()->count(),

            'activas' => Tarifa::query()
                ->where('activo', true)
                ->count(),

            'inactivas' => Tarifa::query()
                ->where('activo', false)
                ->count(),
        ];

        return Inertia::render('Tarifas/Index', [
            'tarifas' => $tarifas,
            'estadisticas' => $estadisticas,

            'filtros' => [
                'buscar' => $buscar,
                'estado' => $estado,
            ],
        ]);
    }

    /**
     * Formulario de registro.
     */
    public function create(): Response
    {
        $this->authorizePermission('tarifas.create');

        $servicios = TipoServicio::query()
            ->where('activo', true)
            ->orderBy('nombre')
            ->get(['id', 'codigo', 'nombre']);

        return Inertia::render('Tarifas/Create', [
            'servicios' => $servicios,
        ]);
    }

    /**
     * Registrar una nueva tarifa.
     *
     * Si existe una tarifa anterior activa para el mismo servicio,
     * se cierra automáticamente el día anterior al inicio de la nueva.
     */
    public function store(Request $request): RedirectResponse
    {
        $this->authorizePermission('tarifas.create');

        $validated = $request->validate([
            'tipo_servicio_id' => [
                'required',
                'integer',
                'exists:tipo_servicios,id',
            ],
            'importe' => [
                'required',
                'numeric',
                'min:0.01',
                'max:9999999999.99',
            ],
            'vigente_desde' => [
                'required',
                'date',
            ],
            'vigente_hasta' => [
                'nullable',
                'date',
                'after_or_equal:vigente_desde',
            ],
            'activo' => [
                'required',
                'boolean',
            ],
            'observaciones' => [
                'nullable',
                'string',
            ],
        ]);

        DB::transaction(function () use ($validated) {

            // Bloquear el tipo de servicio para evitar
            // registros simultáneos de tarifas para el mismo servicio.
            $servicio = TipoServicio::query()
                ->where('activo', true)
                ->lockForUpdate()
                ->find($validated['tipo_servicio_id']);

            if (! $servicio) {
                throw ValidationException::withMessages([
                    'tipo_servicio_id' =>
                        'No puedes registrar tarifas para un tipo de servicio inactivo.',
                ]);
            }

            $fechaInicio = Carbon::parse(
                $validated['vigente_desde']
            )->toDateString();

            if ($validated['activo']) {

                // Comprobar si existe una tarifa activa que comienza
                // en la misma fecha o después de la nueva tarifa.
                $tarifaFutura = Tarifa::query()
                    ->where('tipo_servicio_id', $servicio->id)
                    ->where('activo', true)
                    ->whereDate('vigente_desde', '>=', $fechaInicio)
                    ->lockForUpdate()
                    ->exists();

                if ($tarifaFutura) {
                    throw ValidationException::withMessages([
                        'vigente_desde' =>
                            'Ya existe una tarifa activa con esa fecha o con una fecha posterior. Revisa las tarifas registradas.',
                    ]);
                }

                // Buscar tarifas anteriores que todavía estén vigentes
                // en la fecha de inicio de la nueva tarifa.
                $tarifasAnteriores = Tarifa::query()
                    ->where('tipo_servicio_id', $servicio->id)
                    ->where('activo', true)
                    ->whereDate('vigente_desde', '<', $fechaInicio)
                    ->where(function ($query) use ($fechaInicio) {
                        $query->whereNull('vigente_hasta')
                            ->orWhereDate(
                                'vigente_hasta',
                                '>=',
                                $fechaInicio
                            );
                    })
                    ->lockForUpdate()
                    ->get();

                // La tarifa anterior termina un día antes
                // del comienzo de la nueva tarifa.
                $fechaFinAnterior = Carbon::parse($fechaInicio)
                    ->subDay()
                    ->toDateString();

                foreach ($tarifasAnteriores as $tarifaAnterior) {
                    $tarifaAnterior->update([
                        'vigente_hasta' => $fechaFinAnterior,
                        'activo' => false,
                    ]);
                }
            }

            // La moneda institucional utilizada es BOB.
            $validated['moneda'] = 'BOB';

            Tarifa::create($validated);
        });

        return redirect()
            ->route('tarifas.index')
            ->with(
                'success',
                'La tarifa se registró correctamente. La tarifa anterior, si correspondía, fue cerrada automáticamente.'
            );
    }

    /**
     * Formulario de edición.
     */
    public function edit(Tarifa $tarifa): Response
    {
        $this->authorizePermission('tarifas.edit');

        $servicios = TipoServicio::query()
            ->where(function ($query) use ($tarifa) {
                $query->where('activo', true)
                    ->orWhere('id', $tarifa->tipo_servicio_id);
            })
            ->orderBy('nombre')
            ->get(['id', 'codigo', 'nombre']);

        return Inertia::render('Tarifas/Edit', [
            'tarifa' => $tarifa->load(
                'tipoServicio:id,codigo,nombre'
            ),
            'servicios' => $servicios,
        ]);
    }

    /**
     * Actualizar una tarifa existente.
     */
    public function update(
        Request $request,
        Tarifa $tarifa
    ): RedirectResponse {
        $this->authorizePermission('tarifas.edit');

        $validated = $request->validate([
            'tipo_servicio_id' => [
                'required',
                'integer',
                'exists:tipo_servicios,id',
            ],
            'importe' => [
                'required',
                'numeric',
                'min:0.01',
                'max:9999999999.99',
            ],
            'vigente_desde' => [
                'required',
                'date',
            ],
            'vigente_hasta' => [
                'nullable',
                'date',
                'after_or_equal:vigente_desde',
            ],
            'activo' => [
                'required',
                'boolean',
            ],
            'observaciones' => [
                'nullable',
                'string',
            ],
        ]);

        DB::transaction(function () use ($validated, $tarifa) {

            // Bloquear el tipo de servicio seleccionado.
            $servicio = TipoServicio::query()
                ->lockForUpdate()
                ->findOrFail($validated['tipo_servicio_id']);

            if (
                ! $servicio->activo &&
                $servicio->id !== $tarifa->tipo_servicio_id
            ) {
                throw ValidationException::withMessages([
                    'tipo_servicio_id' =>
                        'No puedes asignar una tarifa a un tipo de servicio inactivo.',
                ]);
            }

            if ($validated['activo']) {

                $fechaInicio = Carbon::parse(
                    $validated['vigente_desde']
                )->toDateString();

                $fechaFin = $validated['vigente_hasta']
                    ? Carbon::parse($validated['vigente_hasta'])
                        ->toDateString()
                    : '9999-12-31';

                // Comprobar cruces con otras tarifas activas
                // del mismo tipo de servicio.
                $existeCruce = Tarifa::query()
                    ->where('tipo_servicio_id', $servicio->id)
                    ->where('activo', true)
                    ->where('id', '!=', $tarifa->id)
                    ->whereDate('vigente_desde', '<=', $fechaFin)
                    ->where(function ($query) use ($fechaInicio) {
                        $query->whereNull('vigente_hasta')
                            ->orWhereDate(
                                'vigente_hasta',
                                '>=',
                                $fechaInicio
                            );
                    })
                    ->lockForUpdate()
                    ->exists();

                if ($existeCruce) {
                    throw ValidationException::withMessages([
                        'vigente_desde' =>
                            'El período seleccionado se cruza con otra tarifa activa. Registra una nueva tarifa en lugar de modificar este período.',
                    ]);
                }
            }

            $validated['moneda'] = 'BOB';

            $tarifa->update($validated);
        });

        return redirect()
            ->route('tarifas.index')
            ->with(
                'success',
                'La tarifa se actualizó correctamente.'
            );
    }

    /**
     * Desactivar una tarifa sin eliminar su registro.
     */
    public function destroy(Tarifa $tarifa): RedirectResponse
    {
        $this->authorizePermission('tarifas.delete');

        $tarifa->update([
            'activo' => false,
        ]);

        return redirect()
            ->route('tarifas.index')
            ->with(
                'success',
                'La tarifa se desactivó correctamente.'
            );
    }
}
