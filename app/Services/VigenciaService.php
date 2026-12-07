<?php

namespace App\Services;

use App\Models\OperacionDetalle;
use Carbon\Carbon;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class VigenciaService
{
    public function listar(array $filtros = []): LengthAwarePaginator
    {
        $hoy = Carbon::today();
        $diasAviso = max(1, min(365, (int) ($filtros['dias'] ?? 30)));

        $consulta = OperacionDetalle::query()
            ->with([
                'operacion.contribuyente',
                'tipoServicio',
                'espacio.sector',
            ])
            ->whereNotNull('fecha_fin_vigencia')
            ->whereHas('tipoServicio', function ($query) {
                $query->where('genera_vigencia', true);
            });

        if (! empty($filtros['buscar'])) {
            $buscar = trim($filtros['buscar']);

            $consulta->where(function ($query) use ($buscar) {
                $query->where('descripcion', 'like', "%{$buscar}%")
                    ->orWhereHas('operacion', function ($operacion) use ($buscar) {
                        $operacion->where(
                            'numero_operacion',
                            'like',
                            "%{$buscar}%"
                        )->orWhereHas('contribuyente', function ($persona) use ($buscar) {
                            $persona->where('nombres', 'like', "%{$buscar}%")
                                ->orWhere('apellidos', 'like', "%{$buscar}%")
                                ->orWhere('numero_documento', 'like', "%{$buscar}%");
                        });
                    });
            });
        }

        if (($filtros['estado'] ?? '') === 'vencida') {
            $consulta->whereDate('fecha_fin_vigencia', '<', $hoy);
        } elseif (($filtros['estado'] ?? '') === 'proxima') {
            $consulta->whereDate('fecha_fin_vigencia', '>=', $hoy)
                ->whereDate(
                    'fecha_fin_vigencia',
                    '<=',
                    $hoy->copy()->addDays($diasAviso)
                );
        } elseif (($filtros['estado'] ?? '') === 'vigente') {
            $consulta->whereDate(
                'fecha_fin_vigencia',
                '>',
                $hoy->copy()->addDays($diasAviso)
            );
        }

        return $consulta
            ->orderBy('fecha_fin_vigencia')
            ->paginate(15)
            ->withQueryString();
    }

    public function estado(OperacionDetalle $detalle, ?Carbon $hoy = null, int $diasAviso = 30): string
    {
        $hoy ??= Carbon::today();

        if (! $detalle->fecha_fin_vigencia) {
            return 'sin_vigencia';
        }

        $vencimiento = Carbon::parse($detalle->fecha_fin_vigencia)->startOfDay();

        if ($vencimiento->lt($hoy->copy()->startOfDay())) {
            return 'vencida';
        }

        if ($vencimiento->lte($hoy->copy()->addDays($diasAviso))) {
            return 'proxima';
        }

        return 'vigente';
    }
}
