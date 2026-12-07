<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

use App\Models\FacturaTributaria;
use Inertia\Inertia;
use Inertia\Response;

class ConsultaVencimientoController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('ConsultaVencimiento/Index', [
            'resultado' => null,
            'consultado' => false,
        ]);
    }

    public function buscar(Request $request): Response
    {
        $datos = $request->validate([
            'numero_factura' => [
                'required',
                'string',
                'max:80',
            ],
            'codigo_autorizacion' => [
                'required',
                'string',
                'max:150',
            ],
        ]);

        $factura = FacturaTributaria::query()
            ->where('numero_factura', trim($datos['numero_factura']))
            ->where(
                'codigo_autorizacion',
                trim($datos['codigo_autorizacion'])
            )
            ->first();

        $resultado = null;

        if ($factura) {
            $fechaVencimiento = $factura->fecha_vencimiento;

            if ($fechaVencimiento === null) {
                $estado = 'sin_fecha';
            } elseif ($fechaVencimiento->isBefore(today())) {
                $estado = 'vencida';
            } else {
                $estado = 'vigente';
            }

            $resultado = [
                'numero_factura' => $factura->numero_factura,
                'fecha_vencimiento' => $fechaVencimiento?->format('d/m/Y'),
                'estado' => $estado,
            ];
        }

        return Inertia::render('ConsultaVencimiento/Index', [
            'resultado' => $resultado,
            'consultado' => true,
        ]);
    }
}
