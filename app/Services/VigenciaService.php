<?php

namespace App\Services;

use App\Models\OperacionDetalle;
use Carbon\Carbon;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

class VigenciaService
{
    /**
     * Consulta base de detalles que generan vigencia.
     */
    private function consultaBase(): Builder
    {
        return OperacionDetalle::query()
            ->with([
                'operacion.contribuyente',
                'tipoServicio',
                'espacio.sector',
            ])
            ->whereNotNull('fecha_fin_vigencia')
            ->whereHas('tipoServicio', function ($query) {
                $query->where('genera_vigencia', true);
            });
    }

    /**
     * Listar vigencias con filtros.
     */
    public function listar(array $filtros = []): LengthAwarePaginator
    {
        $hoy = Carbon::today();

        $diasAviso = max(
            1,
            min(365, (int) ($filtros['dias'] ?? 30))
        );

        $consulta = $this->consultaBase();

        /*
        |--------------------------------------------------------------------------
        | Búsqueda
        |--------------------------------------------------------------------------
        */

        if (! empty($filtros['buscar'])) {
            $termino = '%' . trim($filtros['buscar']) . '%';

            $consulta->where(function ($query) use ($termino) {
                $query->where('descripcion', 'like', $termino);

                $query->orWhereHas(
                    'operacion',
                    function ($operacion) use ($termino) {
                        $operacion
                            ->where('numero_operacion', 'like', $termino)
                            ->orWhereHas(
                                'contribuyente',
                                function ($persona) use ($termino) {
                                    $persona
                                        ->where('nombres', 'like', $termino)
                                        ->orWhere('apellidos', 'like', $termino)
                                        ->orWhere('numero_documento', 'like', $termino);
                                }
                            );
                    }
                );

                $query->orWhereHas(
                    'tipoServicio',
                    function ($servicio) use ($termino) {
                        $servicio
                            ->where('nombre', 'like', $termino)
                            ->orWhere('codigo', 'like', $termino)
                            ->orWhere('categoria', 'like', $termino);
                    }
                );
            });
        }

        /*
        |--------------------------------------------------------------------------
        | Filtro por estado
        |--------------------------------------------------------------------------
        */

        $estado = $filtros['estado'] ?? '';

        if ($estado === 'vencida') {
            $consulta->whereDate('fecha_fin_vigencia', '<', $hoy);
        } elseif ($estado === 'proxima') {
            $consulta
                ->whereDate('fecha_fin_vigencia', '>=', $hoy)
                ->whereDate(
                    'fecha_fin_vigencia',
                    '<=',
                    $hoy->copy()->addDays($diasAviso)
                );
        } elseif ($estado === 'vigente') {
            $consulta->whereDate(
                'fecha_fin_vigencia',
                '>',
                $hoy->copy()->addDays($diasAviso)
            );
        }

        return $consulta
            ->orderBy('fecha_fin_vigencia')
            ->orderBy('id')
            ->paginate(15)
            ->withQueryString();
    }

    /**
     * Obtener estadísticas generales de las vigencias.
     *
     * No aplica los filtros de búsqueda ni de estado del listado.
     * El período de aviso sí determina la clasificación.
     */
    public function estadisticas(int $diasAviso = 30): array
    {
        $diasAviso = max(1, min(365, $diasAviso));

        $hoy = Carbon::today();
        $fechaLimite = $hoy->copy()->addDays($diasAviso);

        $consulta = $this->consultaBase();

        $total = (clone $consulta)->count();

        $vencidas = (clone $consulta)
            ->whereDate('fecha_fin_vigencia', '<', $hoy)
            ->count();

        $proximas = (clone $consulta)
            ->whereDate('fecha_fin_vigencia', '>=', $hoy)
            ->whereDate('fecha_fin_vigencia', '<=', $fechaLimite)
            ->count();

        $vigentes = (clone $consulta)
            ->whereDate('fecha_fin_vigencia', '>', $fechaLimite)
            ->count();

        return [
            'total' => $total,
            'vencidas' => $vencidas,
            'proximas' => $proximas,
            'vigentes' => $vigentes,
        ];
    }

    /**
     * Determinar el estado de una vigencia individual.
     */
    public function estado(
        OperacionDetalle $detalle,
        ?Carbon $hoy = null,
        int $diasAviso = 30
    ): string {
        $hoy ??= Carbon::today();

        $diasAviso = max(1, min(365, $diasAviso));

        if (! $detalle->fecha_fin_vigencia) {
            return 'sin_vigencia';
        }

        $vencimiento = Carbon::parse(
            $detalle->fecha_fin_vigencia
        )->startOfDay();

        $hoy = $hoy->copy()->startOfDay();

        if ($vencimiento->lt($hoy)) {
            return 'vencida';
        }

        if ($vencimiento->lte($hoy->copy()->addDays($diasAviso))) {
            return 'proxima';
        }

        return 'vigente';
    }
}
