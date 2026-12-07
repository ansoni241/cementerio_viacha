<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

use App\Http\Requests\Admin\StorePagoRequest;
use App\Models\Operacion;
use App\Models\Pago;
use App\Services\PagoService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class PagoController extends Controller
{
    public function store(
        StorePagoRequest $request,
        Operacion $operacion,
        PagoService $pagoService
    ): RedirectResponse {
        $pago = $pagoService->registrar(
            [
                ...$request->validated(),
                'operacion_id' => $operacion->id,
            ],
            (int) $request->user()->id
        );

        return redirect()
            ->route('operaciones.show', $operacion)
            ->with('success', 'El pago se registró correctamente.')
            ->with('pago_registrado_id', $pago->id);
    }

    public function recibo(Pago $pago): Response
    {
        $pago->load([
            'aplicacionesPago.operacion.contribuyente',
            'aplicacionesPago.operacion.detalles.tipoServicio',
        ]);

        return Inertia::render('Pagos/Recibo', [
            'pago' => $pago,
        ]);
    }
}
