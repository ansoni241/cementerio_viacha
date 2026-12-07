<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\FacturaTributaria;
use App\Models\Operacion;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class FacturaTributariaController extends Controller
{
    public function index(Request $request): Response
    {
        $filtros = $request->validate([
            'buscar' => ['nullable', 'string', 'max:100'],
        ]);

        $facturas = FacturaTributaria::query()
            ->with('operacion.contribuyente')
            ->when($filtros['buscar'] ?? null, function ($query, $buscar) {
                $query->where(function ($subquery) use ($buscar) {
                    $subquery
                        ->where('numero_factura', 'like', "%{$buscar}%")
                        ->orWhere('codigo_autorizacion', 'like', "%{$buscar}%")
                        ->orWhere('referencia_externa', 'like', "%{$buscar}%")
                        ->orWhereHas('operacion', function ($operacion) use ($buscar) {
                            $operacion->where(
                                'numero_operacion',
                                'like',
                                "%{$buscar}%"
                            );
                        })
                        ->orWhereHas('operacion.contribuyente', function ($persona) use ($buscar) {
                            $persona
                                ->where('nombres', 'like', "%{$buscar}%")
                                ->orWhere('apellidos', 'like', "%{$buscar}%")
                                ->orWhere('numero_documento', 'like', "%{$buscar}%");
                        });
                });
            })
            ->orderByDesc('fecha_emision')
            ->orderByDesc('id')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('FacturasTributarias/Index', [
            'facturas' => $facturas,
            'filtros' => [
                'buscar' => $filtros['buscar'] ?? '',
            ],
        ]);
    }

    public function create(): Response
    {
        $operaciones = Operacion::query()
            ->with('contribuyente:id,nombres,apellidos,numero_documento')
            ->orderByDesc('fecha_operacion')
            ->get([
                'id',
                'numero_operacion',
                'contribuyente_id',
                'fecha_operacion',
                'importe_total',
            ]);

        return Inertia::render('FacturasTributarias/Create', [
            'operaciones' => $operaciones,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $datos = $request->validate([
            'operacion_id' => [
                'required',
                'integer',
                'exists:operacions,id',
            ],
            'modalidad' => ['nullable', 'string', 'max:40'],
            'numero_factura' => ['nullable', 'string', 'max:80'],
            'codigo_autorizacion' => ['nullable', 'string', 'max:150'],
            'fecha_emision' => ['nullable', 'date'],
            'fecha_vencimiento' => [
                'nullable',
                'date',
                'after_or_equal:fecha_emision',
            ],
            'importe' => ['required', 'numeric', 'gt:0', 'max:9999999999.99'],
            'referencia_externa' => ['nullable', 'string', 'max:255'],
        ]);

        $datos['estado'] = 'pendiente';
        $datos['registrado_por'] = $request->user()->id;

        $factura = FacturaTributaria::create($datos);

        return redirect()
            ->route('facturas-tributarias.show', $factura)
            ->with('success', 'Factura tributaria registrada correctamente.');
    }

    public function show(FacturaTributaria $facturaTributaria): Response
    {
        $facturaTributaria->load([
            'operacion.contribuyente',
            'usuarioRegistro',
        ]);

        return Inertia::render('FacturasTributarias/Show', [
            'factura' => $facturaTributaria,
        ]);
    }
}
