<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\FacturaTributaria;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ConsultaVencimientoController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Publico/ConsultaVencimiento/Index', [
            'resultado' => null,
            'busqueda' => [
                'numero_factura' => '',
                'codigo_autorizacion' => '',
            ],
        ]);
    }

    public function buscar(Request $request): Response
    {
        $datos = $request->validate([
            'numero_factura' => ['required', 'string', 'max:100'],
            'codigo_autorizacion' => ['required', 'string', 'max:255'],
        ]);

        $factura = FacturaTributaria::query()
            ->where('numero_factura', trim($datos['numero_factura']))
            ->where('codigo_autorizacion', trim($datos['codigo_autorizacion']))
            ->first();

        $resultado = null;

        if ($factura) {
            $fechaVencimiento = $factura->fecha_vencimiento;

            if (!$fechaVencimiento) {
                $estado = 'sin_fecha';
                $fechaFormateada = null;
            } else {
                $fecha = Carbon::parse($fechaVencimiento)->startOfDay();

                $estado = $fecha->lt(Carbon::today())
                    ? 'vencida'
                    : 'vigente';

                $fechaFormateada = $fecha->format('d/m/Y');
            }

            $resultado = [
                'numero_factura' => $factura->numero_factura,
                'fecha_vencimiento' => $fechaFormateada,
                'estado' => $estado,
            ];
        }

        return Inertia::render('Publico/ConsultaVencimiento/Index', [
            'resultado' => $resultado,
            'busqueda' => [
                'numero_factura' => $datos['numero_factura'],
                'codigo_autorizacion' => $datos['codigo_autorizacion'],
            ],
        ]);
    }
}
