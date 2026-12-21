<?php

namespace App\Services;

use App\Models\Operacion;
use App\Models\Pago;
use App\Models\PagoAplicacion;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PagoService
{
    /**
     * Registrar un pago total o parcial para una operación.
     */
    public function registrar(array $datos, int $usuarioId): Pago
    {
        return DB::transaction(function () use ($datos, $usuarioId) {
            $operacion = Operacion::query()
                ->whereKey($datos['operacion_id'])
                ->lockForUpdate()
                ->first();

            if (! $operacion) {
                throw ValidationException::withMessages([
                    'operacion_id' => 'La operación seleccionada no existe.',
                ]);
            }

            if ($operacion->estado !== 'pendiente') {
                throw ValidationException::withMessages([
                    'operacion_id' => 'Solo se pueden registrar pagos en operaciones confirmadas y pendientes de pago.',
                ]);
            }

            $importeTotal = (int) round(
                (float) $operacion->importe_total * 100
            );

            $importePagado = (int) round(
                (float) PagoAplicacion::query()
                    ->where('operacion_id', $operacion->id)
                    ->whereHas('pago', function ($query) {
                        $query->where('estado', 'registrado');
                    })
                    ->sum('importe_aplicado') * 100
            );

            $saldoPendiente = $importeTotal - $importePagado;

            if ($saldoPendiente <= 0) {
                throw ValidationException::withMessages([
                    'importe' => 'Esta operación no tiene saldo pendiente.',
                ]);
            }

            $importeNuevo = (int) round(
                (float) $datos['importe'] * 100
            );

            if ($importeNuevo <= 0) {
                throw ValidationException::withMessages([
                    'importe' => 'El importe debe ser mayor que cero.',
                ]);
            }

            if ($importeNuevo > $saldoPendiente) {
                throw ValidationException::withMessages([
                    'importe' => sprintf(
                        'El pago supera el saldo pendiente de Bs %s.',
                        number_format($saldoPendiente / 100, 2, '.', ',')
                    ),
                ]);
            }

            $pago = Pago::create([
                'numero_recibo' => $this->generarNumeroRecibo(),
                'fecha_pago' => $datos['fecha_pago'],
                'importe' => number_format(
                    $importeNuevo / 100,
                    2,
                    '.',
                    ''
                ),
                'metodo_pago' => $datos['metodo_pago'],
                'referencia' => $datos['referencia'] ?? null,
                'estado' => 'registrado',
                'observaciones' => $datos['observaciones'] ?? null,
                'registrado_por' => $usuarioId,
            ]);

            PagoAplicacion::create([
                'pago_id' => $pago->id,
                'operacion_id' => $operacion->id,
                'importe_aplicado' => number_format(
                    $importeNuevo / 100,
                    2,
                    '.',
                    ''
                ),
            ]);

            $importePagado += $importeNuevo;

            $operacion->update([
                'estado' => $importePagado >= $importeTotal
                    ? 'pagado'
                    : 'pendiente',
            ]);

            return $pago->load([
                'aplicacionesPago.operacion.contribuyente',
            ]);
        }, 3);
    }

    /**
     * Anular un pago conservando su historial.
     */
    public function anular(
        int $pagoId,
        string $motivo,
        int $usuarioId
    ): Pago {
        $motivo = trim($motivo);

        if ($motivo === '') {
            throw ValidationException::withMessages([
                'motivo_anulacion' => 'Debes indicar el motivo de la anulación.',
            ]);
        }

        if (mb_strlen($motivo) > 1000) {
            throw ValidationException::withMessages([
                'motivo_anulacion' => 'El motivo no puede superar los 1000 caracteres.',
            ]);
        }

        return DB::transaction(function () use (
            $pagoId,
            $motivo,
            $usuarioId
        ) {
            /*
             * Bloquear el pago para impedir anulaciones simultáneas.
             */
            $pago = Pago::query()
                ->whereKey($pagoId)
                ->lockForUpdate()
                ->first();

            if (! $pago) {
                throw ValidationException::withMessages([
                    'pago' => 'El pago seleccionado no existe.',
                ]);
            }

            if ($pago->estado !== 'registrado') {
                throw ValidationException::withMessages([
                    'pago' => 'Solo se pueden anular pagos que estén registrados.',
                ]);
            }

            /*
             * Obtener las operaciones relacionadas con el pago.
             */
            $aplicaciones = PagoAplicacion::query()
                ->where('pago_id', $pago->id)
                ->orderBy('operacion_id')
                ->get();

            if ($aplicaciones->isEmpty()) {
                throw ValidationException::withMessages([
                    'pago' => 'No se encontraron operaciones relacionadas con este pago.',
                ]);
            }

            $operacionIds = $aplicaciones
                ->pluck('operacion_id')
                ->unique()
                ->sort()
                ->values();

            /*
             * Bloquear las operaciones en orden para evitar
             * inconsistencias con otros registros de pagos.
             */
            $operaciones = Operacion::withTrashed()
                ->whereIn('id', $operacionIds)
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            /*
             * Registrar la anulación sin eliminar el pago.
             */
            $pago->update([
                'estado' => 'anulado',
                'motivo_anulacion' => $motivo,
                'anulado_at' => now(),
                'anulado_por' => $usuarioId,
            ]);

            /*
             * Recalcular el importe pagado y el saldo
             * de cada operación relacionada.
             */
            foreach ($operacionIds as $operacionId) {
                $operacion = $operaciones->get($operacionId);

                if (! $operacion || $operacion->trashed()) {
                    continue;
                }

                // No modificar operaciones anuladas.
                if ($operacion->estado === 'anulado') {
                    continue;
                }

                $importeTotal = (int) round(
                    (float) $operacion->importe_total * 100
                );

                $importePagado = (int) round(
                    (float) PagoAplicacion::query()
                        ->where('operacion_id', $operacion->id)
                        ->whereHas('pago', function ($query) {
                            $query->where('estado', 'registrado');
                        })
                        ->sum('importe_aplicado') * 100
                );

                $operacion->update([
                    'estado' => $importePagado >= $importeTotal
                        ? 'pagado'
                        : 'pendiente',
                ]);
            }

            return $pago->fresh()->load([
                'aplicacionesPago.operacion.contribuyente',
                'usuarioRegistro',
                'usuarioAnulacion',
            ]);
        }, 3);
    }

    /**
     * Consultar total, pagado y saldo pendiente de una operación.
     */
    public function consultarSaldo(int $operacionId): array
    {
        $operacion = Operacion::query()
            ->whereKey($operacionId)
            ->firstOrFail();

        $importeTotal = (int) round(
            (float) $operacion->importe_total * 100
        );

        $importePagado = (int) round(
            (float) PagoAplicacion::query()
                ->where('operacion_id', $operacion->id)
                ->whereHas('pago', function ($query) {
                    $query->where('estado', 'registrado');
                })
                ->sum('importe_aplicado') * 100
        );

        $saldoPendiente = max(0, $importeTotal - $importePagado);

        return [
            'operacion_id' => $operacion->id,
            'numero_operacion' => $operacion->numero_operacion,
            'importe_total' => number_format($importeTotal / 100, 2, '.', ''),
            'importe_pagado' => number_format($importePagado / 100, 2, '.', ''),
            'saldo_pendiente' => number_format($saldoPendiente / 100, 2, '.', ''),
            'estado_pago' => $saldoPendiente === 0
                ? 'pagado'
                : ($importePagado > 0 ? 'parcial' : 'pendiente'),
        ];
    }

    private function generarNumeroRecibo(): string
    {
        return 'REC-'
            . now()->format('YmdHis')
            . '-'
            . strtoupper(bin2hex(random_bytes(4)));
    }
}
