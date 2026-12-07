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

class EspacioController extends Controller
{
    private const ESTADOS = [
        'disponible',
        'reservado',
        'ocupado',
        'en_revision',
    ];

    public function index(Request $request): Response
    {
        $this->authorizePermission('espacios.view');

        $filtros = $request->validate([
            'buscar' => ['nullable', 'string', 'max:100'],
            'sector_id' => ['nullable', 'integer', 'exists:sectors,id'],
            'estado' => ['nullable', Rule::in(self::ESTADOS)],
            'tipo_espacio' => ['nullable', 'string', 'max:100'],
        ]);

        $buscar = trim($filtros['buscar'] ?? '');

        $consulta = Espacio::query();

        $consulta
            ->when($buscar !== '', function ($query) use ($buscar) {
                $query->where(function ($subquery) use ($buscar) {
                    $subquery
                        ->where('codigo', 'like', "%{$buscar}%")
                        ->orWhere('fila', 'like', "%{$buscar}%")
                        ->orWhere('numero', 'like', "%{$buscar}%");
                });
            })
            ->when(
                $filtros['sector_id'] ?? null,
                fn ($query, $sectorId) => $query->where('sector_id', $sectorId)
            )
            ->when(
                $filtros['estado'] ?? null,
                fn ($query, $estado) => $query->where('estado', $estado)
            )
            ->when(
                $filtros['tipo_espacio'] ?? null,
                fn ($query, $tipo) => $query->where('tipo_espacio', $tipo)
            );

        $espacios = (clone $consulta)
            ->with('sector:id,codigo,nombre')
            ->latest('id')
            ->paginate(15)
            ->withQueryString();

        // Estadísticas globales: no dependen de los filtros ni de la página.
        $estadisticas = [
            'total' => Espacio::query()->count(),
            'disponibles' => Espacio::query()
                ->where('estado', 'disponible')
                ->count(),
            'ocupados' => Espacio::query()
                ->where('estado', 'ocupado')
                ->count(),
            'en_revision' => Espacio::query()
                ->where('estado', 'en_revision')
                ->count(),
        ];

        return Inertia::render('Espacios/Index', [
            'espacios' => $espacios,

            'sectores' => Sector::query()
                ->where('activo', true)
                ->orderBy('nombre')
                ->get(['id', 'codigo', 'nombre']),

            'tipos' => Espacio::query()
                ->whereNotNull('tipo_espacio')
                ->where('tipo_espacio', '<>', '')
                ->distinct()
                ->orderBy('tipo_espacio')
                ->pluck('tipo_espacio'),

            'estados' => self::ESTADOS,

            'filtros' => [
                'buscar' => $buscar,
                'sector_id' => $filtros['sector_id'] ?? '',
                'estado' => $filtros['estado'] ?? '',
                'tipo_espacio' => $filtros['tipo_espacio'] ?? '',
            ],

            'estadisticas' => $estadisticas,
        ]);
    }

    public function create(): Response
    {
        $this->authorizePermission('espacios.create');

        return Inertia::render('Espacios/Create', [
            'sectores' => Sector::query()
                ->where('activo', true)
                ->orderBy('nombre')
                ->get(['id', 'codigo', 'nombre']),

            'estados' => self::ESTADOS,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $this->authorizePermission('espacios.create');

        $datos = $this->validar($request);

        $sector = Sector::query()
            ->whereKey($datos['sector_id'])
            ->where('activo', true)
            ->first();

        if (! $sector) {
            return back()
                ->withErrors([
                    'sector_id' => 'Selecciona un sector activo.',
                ])
                ->withInput();
        }

        Espacio::create($datos);

        return redirect()
            ->route('espacios.index')
            ->with('success', 'El espacio se registró correctamente.');
    }

    public function edit(Espacio $espacio): Response
    {
        $this->authorizePermission('espacios.edit');

        return Inertia::render('Espacios/Edit', [
            'espacio' => $espacio->load('sector:id,codigo,nombre'),

            'sectores' => Sector::query()
                ->where(function ($query) use ($espacio) {
                    $query->where('activo', true)
                        ->orWhereKey($espacio->sector_id);
                })
                ->orderBy('nombre')
                ->get(['id', 'codigo', 'nombre', 'activo']),

            'estados' => self::ESTADOS,
        ]);
    }

    public function update(
        Request $request,
        Espacio $espacio
    ): RedirectResponse {
        $this->authorizePermission('espacios.edit');

        $datos = $this->validar($request, $espacio);

        $sector = Sector::query()
            ->whereKey($datos['sector_id'])
            ->where(function ($query) use ($espacio) {
                $query->where('activo', true)
                    ->orWhereKey($espacio->sector_id);
            })
            ->first();

        if (! $sector) {
            return back()
                ->withErrors([
                    'sector_id' => 'Selecciona un sector activo.',
                ])
                ->withInput();
        }

        // Mantener las restricciones actuales de los estados.
        if (
            $espacio->estado === 'ocupado'
            && $datos['estado'] !== 'ocupado'
        ) {
            return back()
                ->withErrors([
                    'estado' => 'Un espacio ocupado no puede liberarse desde este formulario.',
                ])
                ->withInput();
        }

        if (
            $espacio->estado === 'reservado'
            && $datos['estado'] !== 'reservado'
        ) {
            return back()
                ->withErrors([
                    'estado' => 'Un espacio reservado debe resolverse desde su operación.',
                ])
                ->withInput();
        }

        $espacio->update($datos);

        return redirect()
            ->route('espacios.index')
            ->with('success', 'El espacio se actualizó correctamente.');
    }

    private function validar(
        Request $request,
        ?Espacio $espacio = null
    ): array {
        return $request->validate([
            'sector_id' => [
                'required',
                'integer',
                'exists:sectors,id',
            ],

            'codigo' => [
                'required',
                'string',
                'max:50',
                Rule::unique('espacios', 'codigo')
                    ->where('sector_id', $request->input('sector_id'))
                    ->ignore($espacio?->id),
            ],

            'tipo_espacio' => [
                'required',
                'string',
                'max:100',
            ],

            'fila' => [
                'nullable',
                'string',
                'max:50',
            ],

            'numero' => [
                'nullable',
                'string',
                'max:50',
            ],

            'estado' => [
                'required',
                Rule::in(self::ESTADOS),
            ],

            'observaciones' => [
                'nullable',
                'string',
                'max:1000',
            ],
        ]);
    }

    private function authorizePermission(string $permission): void
    {
        $user = request()->user();

        abort_unless(
            $user && (
                $user->hasRole('Developer')
                || $user->can($permission)
            ),
            403,
            'No tienes autorización para realizar esta acción.'
        );
    }
}
