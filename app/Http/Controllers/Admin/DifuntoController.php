<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Difunto;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class DifuntoController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->input('search', ''));

        $difuntos = Difunto::query()
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($q) use ($search) {
                    $q->where('nombres', 'like', "%{$search}%")
                        ->orWhere('apellidos', 'like', "%{$search}%");
                });
            })
            ->orderBy('nombres')
            ->orderBy('apellidos')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Difuntos/Index', [
            'difuntos' => $difuntos,
            'filters' => [
                'search' => $search,
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Difuntos/Create');
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'nombres' => ['required', 'string', 'max:150'],
            'apellidos' => ['nullable', 'string', 'max:150'],
            'fecha_nacimiento' => ['nullable', 'date'],
            'fecha_fallecimiento' => [
                'nullable',
                'date',
                'after_or_equal:fecha_nacimiento',
            ],
            'observaciones' => ['nullable', 'string'],
        ]);

        Difunto::create($validated);

        return redirect()
            ->route('difuntos.index')
            ->with('success', 'Difunto registrado correctamente.');
    }

    public function edit(Difunto $difunto): Response
    {
        return Inertia::render('Difuntos/Edit', [
            'difunto' => $difunto,
        ]);
    }

    public function update(
        Request $request,
        Difunto $difunto
    ): RedirectResponse {
        $validated = $request->validate([
            'nombres' => ['required', 'string', 'max:150'],
            'apellidos' => ['nullable', 'string', 'max:150'],
            'fecha_nacimiento' => ['nullable', 'date'],
            'fecha_fallecimiento' => [
                'nullable',
                'date',
                'after_or_equal:fecha_nacimiento',
            ],
            'observaciones' => ['nullable', 'string'],
        ]);

        $difunto->update($validated);

        return redirect()
            ->route('difuntos.index')
            ->with('success', 'Datos del difunto actualizados correctamente.');
    }
}
