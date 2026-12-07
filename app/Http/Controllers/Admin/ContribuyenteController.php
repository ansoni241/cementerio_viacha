<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Contribuyente;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ContribuyenteController extends Controller
{
    public function index(Request $request): Response
    {
        $buscar = trim($request->input('buscar', ''));
        $estado = $request->input('estado');

        $contribuyentes = Contribuyente::query()
            ->when($buscar !== '', function ($query) use ($buscar) {
                $query->where(function ($q) use ($buscar) {
                    $q->where('nombres', 'like', "%{$buscar}%")
                        ->orWhere('apellidos', 'like', "%{$buscar}%")
                        ->orWhere('numero_documento', 'like', "%{$buscar}%")
                        ->orWhere('tipo_documento', 'like', "%{$buscar}%");
                });
            })
            ->when(
                in_array($estado, ['activo', 'inactivo'], true),
                function ($query) use ($estado) {
                    $query->where('activo', $estado === 'activo');
                }
            )
            ->orderBy('nombres')
            ->orderBy('apellidos')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Contribuyentes/Index', [
            'contribuyentes' => $contribuyentes,
            'filtros' => [
                'buscar' => $buscar,
                'estado' => in_array($estado, ['activo', 'inactivo'], true)
                    ? $estado
                    : '',
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Contribuyentes/Create');
    }

    public function store(Request $request): RedirectResponse
    {
        $datos = $request->validate([
            'tipo_documento' => [
                'required',
                'string',
                'max:30',
            ],
            'numero_documento' => [
                'required',
                'string',
                'max:50',
                Rule::unique('contribuyentes', 'numero_documento')
                    ->whereNull('deleted_at'),
            ],
            'nombres' => [
                'required',
                'string',
                'max:150',
            ],
            'apellidos' => [
                'required',
                'string',
                'max:150',
            ],
            'telefono' => [
                'nullable',
                'string',
                'max:30',
            ],
            'direccion' => [
                'nullable',
                'string',
                'max:255',
            ],
            'email' => [
                'nullable',
                'email',
                'max:150',
            ],
            'activo' => [
                'required',
                'boolean',
            ],
        ]);

        Contribuyente::create($datos);

        return redirect()
            ->route('contribuyentes.index')
            ->with('success', 'Contribuyente registrado correctamente.');
    }

    public function edit(Contribuyente $contribuyente): Response
    {
        return Inertia::render('Contribuyentes/Edit', [
            'contribuyente' => $contribuyente,
        ]);
    }

    public function update(
        Request $request,
        Contribuyente $contribuyente
    ): RedirectResponse {
        $datos = $request->validate([
            'tipo_documento' => [
                'required',
                'string',
                'max:30',
            ],
            'numero_documento' => [
                'required',
                'string',
                'max:50',
                Rule::unique('contribuyentes', 'numero_documento')
                    ->ignore($contribuyente->id)
                    ->whereNull('deleted_at'),
            ],
            'nombres' => [
                'required',
                'string',
                'max:150',
            ],
            'apellidos' => [
                'required',
                'string',
                'max:150',
            ],
            'telefono' => [
                'nullable',
                'string',
                'max:30',
            ],
            'direccion' => [
                'nullable',
                'string',
                'max:255',
            ],
            'email' => [
                'nullable',
                'email',
                'max:150',
            ],
            'activo' => [
                'required',
                'boolean',
            ],
        ]);

        $contribuyente->update($datos);

        return redirect()
            ->route('contribuyentes.index')
            ->with('success', 'Contribuyente actualizado correctamente.');
    }
}
