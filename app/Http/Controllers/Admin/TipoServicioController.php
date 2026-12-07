<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\TipoServicio;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\RedirectResponse;

class TipoServicioController extends Controller
{
    /**
     * Listado de tipos de servicios.
     */
    public function index(Request $request): Response
    {
        $this->authorizePermission('tipo-servicios.view');

        $buscar = trim($request->input('buscar', ''));
        $estado = $request->input('estado', '');
        $categoria = $request->input('categoria', '');

        $consulta = TipoServicio::query()
            ->withCount('tarifas')
            // ->withExists('reglaVigencia');
            ->withExists('reglaVigencia as tiene_regla_vigencia');

        if ($buscar !== '') {
            $consulta->where(function ($query) use ($buscar) {
                $query->where('codigo', 'like', "%{$buscar}%")
                    ->orWhere('nombre', 'like', "%{$buscar}%");
            });
        }

        if ($estado !== '') {
            $consulta->where('activo', $estado === 'activo');
        }

        if (
            $categoria !== ''
            && TipoServicio::categoriaValida($categoria)
        ) {
            $consulta->where('categoria', $categoria);
        }

        $servicios = $consulta
            ->orderBy('nombre')
            ->paginate(10)
            ->withQueryString();

        $estadisticas = [
            'total' => TipoServicio::query()->count(),

            'activos' => TipoServicio::query()
                ->where('activo', true)
                ->count(),

            'inactivos' => TipoServicio::query()
                ->where('activo', false)
                ->count(),

            'con_vigencia' => TipoServicio::query()
                ->where('genera_vigencia', true)
                ->count(),
        ];

        return Inertia::render('TipoServicios/Index', [
            'servicios' => $servicios,
            'estadisticas' => $estadisticas,

            // Categorías oficiales definidas por el sistema.
            'categorias' => TipoServicio::CATEGORIAS,

            'filtros' => [
                'buscar' => $buscar,
                'estado' => $estado,
                'categoria' => $categoria,
            ],
        ]);
    }

    /**
     * Formulario de creación.
     */
    public function create(): Response
    {
        $this->authorizePermission('tipo-servicios.create');

        return Inertia::render('TipoServicios/Create', [
            'categorias' => TipoServicio::CATEGORIAS,
        ]);
    }

    /**
     * Registrar un tipo de servicio.
     */
    public function store(Request $request): RedirectResponse
    {
        $this->authorizePermission('tipo-servicios.create');

        $validated = $request->validate([
            'codigo' => [
                'required',
                'string',
                'max:30',
                Rule::unique('tipo_servicios', 'codigo'),
            ],

            'nombre' => [
                'required',
                'string',
                'max:150',
            ],

            'descripcion' => [
                'nullable',
                'string',
            ],

            'categoria' => [
                'required',
                'string',
                'max:30',
                Rule::in(array_keys(TipoServicio::CATEGORIAS)),
            ],

            'requiere_espacio' => [
                'required',
                'boolean',
            ],

            'genera_vigencia' => [
                'required',
                'boolean',
            ],

            'activo' => [
                'required',
                'boolean',
            ],
        ], [
            'categoria.required' =>
                'Debe seleccionar una categoría.',

            'categoria.in' =>
                'La categoría seleccionada no es válida.',

            'codigo.unique' =>
                'Ya existe un tipo de servicio con ese código.',
        ]);

        TipoServicio::create($validated);

        return redirect()
            ->route('tipo-servicios.index')
            ->with(
                'success',
                'Tipo de servicio registrado correctamente.'
            );
    }

    /**
     * Formulario de edición.
     */
    public function edit(TipoServicio $tipoServicio): Response
    {
        $this->authorizePermission('tipo-servicios.edit');

        return Inertia::render('TipoServicios/Edit', [
            'servicio' => $tipoServicio,
            'categorias' => TipoServicio::CATEGORIAS,
        ]);
    }

    /**
     * Actualizar un tipo de servicio.
     */
    public function update(
        Request $request,
        TipoServicio $tipoServicio
    ): RedirectResponse {
        $this->authorizePermission('tipo-servicios.edit');

        $validated = $request->validate([
            'codigo' => [
                'required',
                'string',
                'max:30',
                Rule::unique('tipo_servicios', 'codigo')
                    ->ignore($tipoServicio->id),
            ],

            'nombre' => [
                'required',
                'string',
                'max:150',
            ],

            'descripcion' => [
                'nullable',
                'string',
            ],

            'categoria' => [
                'required',
                'string',
                'max:30',
                Rule::in(array_keys(TipoServicio::CATEGORIAS)),
            ],

            'requiere_espacio' => [
                'required',
                'boolean',
            ],

            'genera_vigencia' => [
                'required',
                'boolean',
            ],

            'activo' => [
                'required',
                'boolean',
            ],
        ], [
            'categoria.required' =>
                'Debe seleccionar una categoría.',

            'categoria.in' =>
                'La categoría seleccionada no es válida.',

            'codigo.unique' =>
                'Ya existe un tipo de servicio con ese código.',
        ]);

        $tipoServicio->update($validated);

        return redirect()
            ->route('tipo-servicios.index')
            ->with(
                'success',
                'Tipo de servicio actualizado correctamente.'
            );
    }

    /**
     * Eliminar un tipo de servicio.
     */
    public function destroy(
        TipoServicio $tipoServicio
    ): RedirectResponse {
        $this->authorizePermission('tipo-servicios.delete');

        if (
            $tipoServicio->tarifas()->exists()
            || $tipoServicio->reglaVigencia()->exists()
        ) {
            return redirect()
                ->route('tipo-servicios.index')
                ->with(
                    'error',
                    'No se puede eliminar este servicio porque tiene tarifas o reglas de vigencia asociadas.'
                );
        }

        $tipoServicio->delete();

        return redirect()
            ->route('tipo-servicios.index')
            ->with(
                'success',
                'Tipo de servicio eliminado correctamente.'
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
                $user->hasRole('Developer')
                || $user->can($permission)
            ),
            403
        );
    }
}
