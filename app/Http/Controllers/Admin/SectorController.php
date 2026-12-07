<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Espacio;
use App\Models\Sector;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class SectorController extends Controller
{
    public function index(Request $request): Response
    {
        $this->authorizePermission('sectores.view');

        $filtros = $request->validate([
            'buscar' => ['nullable', 'string', 'max:100'],
            'estado' => ['nullable', 'in:activo,inactivo'],
        ]);

        $buscar = trim($filtros['buscar'] ?? '');

        $sectores = Sector::query()
            ->withCount('espacios')
            ->when($buscar !== '', function ($query) use ($buscar) {
                $query->where(function ($subquery) use ($buscar) {
                    $subquery
                        ->where('codigo', 'like', "%{$buscar}%")
                        ->orWhere('nombre', 'like', "%{$buscar}%")
                        ->orWhere('descripcion', 'like', "%{$buscar}%");
                });
            })
            ->when(
                $filtros['estado'] ?? null,
                function ($query, $estado) {
                    $query->where('activo', $estado === 'activo');
                }
            )
            ->orderBy('nombre')
            ->paginate(10)
            ->withQueryString();

        // Estadísticas globales: no dependen de los filtros ni de la página.
        $estadisticas = [
            'total' => Sector::query()->count(),
            'activos' => Sector::query()
                ->where('activo', true)
                ->count(),
            'inactivos' => Sector::query()
                ->where('activo', false)
                ->count(),
            'espacios' => Espacio::query()->count(),
        ];

        return Inertia::render('Sectores/Index', [
            'sectores' => $sectores,
            'filtros' => [
                'buscar' => $buscar,
                'estado' => $filtros['estado'] ?? '',
            ],
            'estadisticas' => $estadisticas,
        ]);
    }

    public function create(): Response
    {
        $this->authorizePermission('sectores.create');

        return Inertia::render('Sectores/Create');
    }

    public function store(Request $request): RedirectResponse
    {
        $this->authorizePermission('sectores.create');

        $datos = $request->validate([
            'codigo' => [
                'required',
                'string',
                'max:30',
                Rule::unique('sectors', 'codigo'),
            ],
            'nombre' => ['required', 'string', 'max:150'],
            'descripcion' => ['nullable', 'string', 'max:1000'],
            'activo' => ['required', 'boolean'],
        ]);

        Sector::create($datos);

        return redirect()
            ->route('sectores.index')
            ->with('success', 'El sector se registró correctamente.');
    }

    public function edit(Sector $sector): Response
    {
        $this->authorizePermission('sectores.edit');

        return Inertia::render('Sectores/Edit', [
            'sector' => $sector,
        ]);
    }

    public function update(
        Request $request,
        Sector $sector
    ): RedirectResponse {
        $this->authorizePermission('sectores.edit');

        $datos = $request->validate([
            'codigo' => [
                'required',
                'string',
                'max:30',
                Rule::unique('sectors', 'codigo')
                    ->ignore($sector->id),
            ],
            'nombre' => ['required', 'string', 'max:150'],
            'descripcion' => ['nullable', 'string', 'max:1000'],
            'activo' => ['required', 'boolean'],
        ]);

        $sector->update($datos);

        return redirect()
            ->route('sectores.index')
            ->with('success', 'El sector se actualizó correctamente.');
    }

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
