<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\VigenciaService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class VigenciaController extends Controller
{
    public function index(
        Request $request,
        VigenciaService $vigenciaService
    ): Response {
        $filtros = $request->validate([
            'buscar' => ['nullable', 'string', 'max:150'],
            'estado' => ['nullable', 'in:vencida,proxima,vigente'],
            'dias' => ['nullable', 'integer', 'min:1', 'max:365'],
        ]);

        // Normalizar búsqueda y período de aviso.
        if (isset($filtros['buscar'])) {
            $filtros['buscar'] = trim($filtros['buscar']);
        }

        $dias = (int) ($filtros['dias'] ?? 30);

        // Consultar los registros mediante el servicio existente.
        $vencimientos = $vigenciaService->listar($filtros);

        // Fecha actual del servidor, normalizada al inicio del día.
        $hoy = Carbon::today();

        $vencimientos->getCollection()->transform(
            function ($detalle) use ($vigenciaService, $dias, $hoy) {
                // Determinar el estado de la vigencia.
                $estado = $vigenciaService->estado(
                    $detalle,
                    diasAviso: $dias
                );

                $detalle->setAttribute(
                    'estado_vigencia',
                    $estado
                );

                // Calcular los días restantes respecto al vencimiento.
                $fechaFin = $detalle->fecha_fin_vigencia;

                $diasRestantes = null;

                if ($fechaFin !== null) {
                    $fechaVencimiento = Carbon::parse($fechaFin)
                        ->startOfDay();

                    $diasRestantes = (int) $hoy->diffInDays(
                        $fechaVencimiento,
                        false
                    );
                }

                $detalle->setAttribute(
                    'dias_restantes',
                    $diasRestantes
                );

                return $detalle;
            }
        );

        return Inertia::render('Vencimientos/Index', [
            'vencimientos' => $vencimientos,
            'filtros' => [
                'buscar' => $filtros['buscar'] ?? '',
                'estado' => $filtros['estado'] ?? '',
                'dias' => $dias,
            ],
        ]);
    }
}
