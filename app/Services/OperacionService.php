<?php

namespace App\Services;

use App\Models\Espacio;
use App\Models\Operacion;
use App\Models\OperacionDetalle;
use App\Models\Tarifa;
use App\Models\TipoServicio;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class OperacionService
{
    public function crear(array $datos, int $usuarioId): Operacion
    {
        return DB::transaction(function () use ($datos, $usuarioId) {
            $fechaOperacion = Carbon::parse($datos['fecha_operacion'])->startOfDay();

            $operacion = Operacion::create([
                'numero_operacion' => 'OP-'
                    . now()->format('YmdHis')
                    . '-'
                    . strtoupper(bin2hex(random_bytes(3))),
                'contribuyente_id' => $datos['contribuyente_id'],
                'difunto_id' => $datos['difunto_id'] ?? null,
                'fecha_operacion' => $fechaOperacion->toDateString(),
                'estado' => 'borrador',
                'importe_total' => 0,
                'observaciones' => $datos['observaciones'] ?? null,
                'registrado_por' => $usuarioId,
            ]);

            $importeTotal = 0;
            $espaciosProcesados = [];

            foreach ($datos['detalles'] as $indice => $detalle) {
                $servicio = TipoServicio::query()
                    ->whereKey($detalle['tipo_servicio_id'])
                    ->where('activo', true)
                    ->first();

                if (! $servicio) {
                    throw ValidationException::withMessages([
                        "detalles.{$indice}.tipo_servicio_id" =>
                        'El servicio seleccionado no existe o está inactivo.',
                    ]);
                }

                $cantidad = (int) $detalle['cantidad'];

                if ($cantidad < 1) {
                    throw ValidationException::withMessages([
                        "detalles.{$indice}.cantidad" =>
                        'La cantidad debe ser mayor que cero.',
                    ]);
                }

                $categoria = $servicio->categoria;

                $categoriasConEspacio = [
                    TipoServicio::CATEGORIA_ASIGNACION,
                    TipoServicio::CATEGORIA_RENOVACION,
                    TipoServicio::CATEGORIA_MANTENIMIENTO,
                ];

                $esAdministrativoConEspacio =
                    $categoria === TipoServicio::CATEGORIA_ADMINISTRATIVO
                    && (bool) $servicio->requiere_espacio;

                $requiereEspacio =
                    in_array($categoria, $categoriasConEspacio, true)
                    || $esAdministrativoConEspacio;

                if ($requiereEspacio && ! $servicio->requiere_espacio) {
                    throw ValidationException::withMessages([
                        "detalles.{$indice}.tipo_servicio_id" =>
                        "El servicio {$servicio->nombre} pertenece a una categoría que requiere un espacio, pero su configuración no lo permite.",
                    ]);
                }

                if (! $requiereEspacio && $servicio->requiere_espacio) {
                    throw ValidationException::withMessages([
                        "detalles.{$indice}.tipo_servicio_id" =>
                        "El servicio {$servicio->nombre} tiene configurado un espacio, pero su categoría no tiene definida una regla de ocupación.",
                    ]);
                }

                $espacio = null;
                $espacioId = $detalle['espacio_id'] ?? null;

                if ($requiereEspacio) {
                    if (! $espacioId) {
                        throw ValidationException::withMessages([
                            "detalles.{$indice}.espacio_id" =>
                            'Debes seleccionar un espacio para este servicio.',
                        ]);
                    }

                    if (isset($espaciosProcesados[$espacioId])) {
                        throw ValidationException::withMessages([
                            "detalles.{$indice}.espacio_id" =>
                            'No puedes registrar el mismo espacio dos veces en una operación.',
                        ]);
                    }

                    if ($cantidad !== 1) {
                        throw ValidationException::withMessages([
                            "detalles.{$indice}.cantidad" =>
                            'Para servicios asociados a un espacio, la cantidad debe ser 1.',
                        ]);
                    }

                    $espacio = Espacio::query()
                        ->whereKey($espacioId)
                        ->lockForUpdate()
                        ->first();

                    if (! $espacio) {
                        throw ValidationException::withMessages([
                            "detalles.{$indice}.espacio_id" =>
                            'El espacio seleccionado no existe.',
                        ]);
                    }

                    if ($categoria === TipoServicio::CATEGORIA_ASIGNACION) {
                        if ($espacio->estado !== 'disponible') {
                            throw ValidationException::withMessages([
                                "detalles.{$indice}.espacio_id" =>
                                'Para una nueva asignación debes seleccionar un espacio disponible.',
                            ]);
                        }
                    }

                    if (
                        in_array($categoria, [
                            TipoServicio::CATEGORIA_RENOVACION,
                            TipoServicio::CATEGORIA_MANTENIMIENTO,
                        ], true)
                        || $esAdministrativoConEspacio
                    ) {
                        if ($espacio->estado !== 'ocupado') {
                            throw ValidationException::withMessages([
                                "detalles.{$indice}.espacio_id" =>
                                'Solo puedes registrar este servicio sobre un espacio ocupado.',
                            ]);
                        }

                        $titularId = $this->obtenerTitularEspacio(
                            (int) $espacio->id
                        );

                        if (! $titularId) {
                            throw ValidationException::withMessages([
                                "detalles.{$indice}.espacio_id" =>
                                'No se pudo identificar al contribuyente responsable de este espacio.',
                            ]);
                        }

                        if ((int) $titularId !== (int) $operacion->contribuyente_id) {
                            throw ValidationException::withMessages([
                                "detalles.{$indice}.espacio_id" =>
                                'El espacio seleccionado no pertenece al contribuyente de esta operación.',
                            ]);
                        }
                    }

                    $espaciosProcesados[$espacioId] = true;
                } elseif ($espacioId) {
                    throw ValidationException::withMessages([
                        "detalles.{$indice}.espacio_id" =>
                        'Este servicio no requiere un espacio. Elimina la selección.',
                    ]);
                }

                $tarifa = Tarifa::query()
                    ->where('tipo_servicio_id', $servicio->id)
                    ->where('activo', true)
                    ->whereDate('vigente_desde', '<=', $fechaOperacion)
                    ->where(function ($query) use ($fechaOperacion) {
                        $query->whereNull('vigente_hasta')
                            ->orWhereDate('vigente_hasta', '>=', $fechaOperacion);
                    })
                    ->orderByDesc('vigente_desde')
                    ->first();

                if (! $tarifa) {
                    throw ValidationException::withMessages([
                        "detalles.{$indice}.tipo_servicio_id" =>
                        "El servicio {$servicio->nombre} no tiene una tarifa vigente para la fecha seleccionada.",
                    ]);
                }

                $precioUnitario = (float) $tarifa->importe;
                $subtotal = round($precioUnitario * $cantidad, 2);

                $vigencia = $this->calcularVigencia(
                    $servicio,
                    $fechaOperacion,
                    $espacio,
                    (int) $operacion->contribuyente_id
                );

                if (
                    $categoria === TipoServicio::CATEGORIA_RENOVACION
                    && $espacio
                    && $vigencia['inicio']
                    && $vigencia['fin']
                ) {
                    $this->validarRenovacionDuplicada(
                        (int) $espacio->id,
                        $vigencia['inicio'],
                        $vigencia['fin'],
                        $indice
                    );
                }

                OperacionDetalle::create([
                    'operacion_id' => $operacion->id,
                    'tipo_servicio_id' => $servicio->id,
                    'espacio_id' => $espacio?->id,
                    'descripcion' => $detalle['descripcion']
                        ?? $servicio->nombre,
                    'cantidad' => $cantidad,
                    'precio_unitario' => $precioUnitario,
                    'subtotal' => $subtotal,
                    'fecha_inicio_vigencia' => $vigencia['inicio'],
                    'fecha_fin_vigencia' => $vigencia['fin'],
                ]);

                // Solo las asignaciones nuevas reservan el espacio.
                if (
                    $espacio
                    && $categoria === TipoServicio::CATEGORIA_ASIGNACION
                ) {
                    $espacio->update([
                        'estado' => 'reservado',
                    ]);
                }

                $importeTotal += $subtotal;
            }

            $operacion->update([
                'importe_total' => round($importeTotal, 2),
            ]);

            return $operacion->load([
                'contribuyente',
                'difunto',
                'detalles.tipoServicio',
                'detalles.espacio',
            ]);
        }, 3);
    }

    /**
     * Identifica al contribuyente de la última asignación válida
     * registrada para un espacio.
     */
    private function obtenerTitularEspacio(int $espacioId): ?int
    {
        $detalleAsignacion = OperacionDetalle::query()
            ->where('espacio_id', $espacioId)
            ->whereHas('tipoServicio', function ($query) {
                $query->where(
                    'categoria',
                    TipoServicio::CATEGORIA_ASIGNACION
                );
            })
            ->whereHas('operacion', function ($query) {
                $query
                    ->whereNull('operacions.deleted_at')
                    ->whereIn('estado', [
                        'pendiente',
                        'pagado',
                    ]);
            })
            ->with('operacion:id,contribuyente_id,estado,fecha_operacion')
            ->orderByDesc('id')
            ->first();

        return $detalleAsignacion?->operacion?->contribuyente_id
            ? (int) $detalleAsignacion->operacion->contribuyente_id
            : null;
    }


    /**
     * Obtiene el último vencimiento válido de un espacio
     * para un contribuyente determinado.
     */
    private function obtenerUltimoVencimiento(
        int $espacioId,
        int $contribuyenteId
    ): ?Carbon {
        $detalle = OperacionDetalle::query()
            ->where('espacio_id', $espacioId)
            ->whereNotNull('fecha_fin_vigencia')
            ->whereHas('tipoServicio', function ($query) {
                $query->whereIn('categoria', [
                    TipoServicio::CATEGORIA_ASIGNACION,
                    TipoServicio::CATEGORIA_RENOVACION,
                ]);
            })
            ->whereHas('operacion', function ($query) use ($contribuyenteId) {
                $query
                    ->whereNull('operacions.deleted_at')
                    ->where('contribuyente_id', $contribuyenteId)
                    ->whereIn('estado', [
                        'pendiente',
                        'pagado',
                    ]);
            })
            ->orderByDesc('fecha_fin_vigencia')
            ->orderByDesc('id')
            ->first();

        if (! $detalle) {
            return null;
        }

        return Carbon::parse($detalle->fecha_fin_vigencia)->startOfDay();
    }

    /**
     * Comprueba si ya existe una renovación que se superponga
     * con el periodo que se intenta registrar.
     */
    private function validarRenovacionDuplicada(
        int $espacioId,
        string $fechaInicio,
        string $fechaFin,
        int $indice
    ): void {
        $renovacionExistente = OperacionDetalle::query()
            ->where('espacio_id', $espacioId)
            ->whereNotNull('fecha_inicio_vigencia')
            ->whereNotNull('fecha_fin_vigencia')
            ->whereDate('fecha_inicio_vigencia', '<=', $fechaFin)
            ->whereDate('fecha_fin_vigencia', '>=', $fechaInicio)
            ->whereHas('tipoServicio', function ($query) {
                $query->where(
                    'categoria',
                    TipoServicio::CATEGORIA_RENOVACION
                );
            })
            ->whereHas('operacion', function ($query) {
                $query
                    ->whereNull('operacions.deleted_at')
                    ->whereIn('operacions.estado', [
                        'borrador',
                        'pendiente',
                        'pagado',
                    ]);
            })
            ->exists();

        if ($renovacionExistente) {
            throw ValidationException::withMessages([
                "detalles.{$indice}.espacio_id" =>
                'Ya existe una renovación registrada para este espacio que se superpone con el periodo solicitado. Revisa las renovaciones anteriores.',
            ]);
        }
    }



    /**
     * Comprueba si existe otra asignación válida para un espacio,
     * excluyendo la operación que se está anulando.
     */
    private function existeOtraAsignacionValida(
        int $espacioId,
        int $operacionId
    ): bool {
        return OperacionDetalle::query()
            ->where('espacio_id', $espacioId)
            ->whereHas('tipoServicio', function ($query) {
                $query->where(
                    'categoria',
                    TipoServicio::CATEGORIA_ASIGNACION
                );
            })
            ->whereHas('operacion', function ($query) use ($operacionId) {
                $query
                    ->where('operacions.id', '!=', $operacionId)
                    ->whereNull('operacions.deleted_at')
                    ->whereIn('operacions.estado', [
                        'borrador',
                        'pendiente',
                        'pagado',
                    ]);
            })
            ->exists();
    }


    private function calcularVigencia(
        TipoServicio $servicio,
        Carbon $fecha,
        ?Espacio $espacio = null,
        ?int $contribuyenteId = null
    ): array {
        if (! $servicio->genera_vigencia) {
            return [
                'inicio' => null,
                'fin' => null,
            ];
        }

        // Obtener exclusivamente una regla activa y bloquearla
        // durante la transacción de registro de la operación.
        $regla = $servicio->reglaVigencia()
            ->where('activo', true)
            ->lockForUpdate()
            ->first();

        if (! $regla) {
            throw ValidationException::withMessages([
                'detalles' =>
                "El servicio {$servicio->nombre} genera vigencia, pero no tiene una regla de vigencia activa configurada.",
            ]);
        }

        $duracion = (int) $regla->duracion_valor;

        if (
            $duracion < 1
            || ! in_array($regla->duracion_unidad, [
                'dias',
                'meses',
                'años',
            ], true)
        ) {
            throw ValidationException::withMessages([
                'detalles' =>
                "La regla de vigencia del servicio {$servicio->nombre} está incompleta o tiene una unidad no válida.",
            ]);
        }

        $inicio = $fecha->copy()->startOfDay();

        /*
        * Renovaciones:
        * - Si la fecha de operación es anterior o igual al vencimiento,
        *   la nueva vigencia comienza al día siguiente.
        * - Si la fecha de operación es posterior al vencimiento,
        *   comienza en la fecha de operación.
        */
        if (
            $servicio->categoria === TipoServicio::CATEGORIA_RENOVACION
        ) {
            if (! $espacio || ! $contribuyenteId) {
                throw ValidationException::withMessages([
                    'detalles' =>
                    'No se pudo determinar el espacio y contribuyente para calcular la renovación.',
                ]);
            }

            $ultimoVencimiento = $this->obtenerUltimoVencimiento(
                (int) $espacio->id,
                $contribuyenteId
            );

            if (! $ultimoVencimiento) {
                throw ValidationException::withMessages([
                    'detalles' =>
                    'No se encontró una vigencia anterior válida para renovar este espacio.',
                ]);
            }

            if ($inicio->greaterThan($ultimoVencimiento)) {
                $inicio = $fecha->copy()->startOfDay();
            } else {
                $inicio = $ultimoVencimiento->copy()->addDay()->startOfDay();
            }
        }

        $fin = $inicio->copy();

        switch ($regla->duracion_unidad) {
            case 'dias':
                $fin->addDays($duracion);
                break;

            case 'meses':
                $fin->addMonthsNoOverflow($duracion);
                break;

            case 'años':
                $fin->addYearsNoOverflow($duracion);
                break;
        }

        return [
            'inicio' => $inicio->toDateString(),
            'fin' => $fin->toDateString(),
        ];
    }


    public function confirmar(int $operacionId): Operacion
    {
        return DB::transaction(function () use ($operacionId) {
            $operacion = Operacion::query()
                ->whereKey($operacionId)
                ->lockForUpdate()
                ->firstOrFail();

            if ($operacion->estado !== 'borrador') {
                throw ValidationException::withMessages([
                    'operacion' =>
                    'Solo se pueden confirmar operaciones en borrador.',
                ]);
            }

            $detalles = $operacion->detalles()
                ->with('tipoServicio')
                ->get();

            foreach ($detalles as $detalle) {
                if (! $detalle->espacio_id) {
                    continue;
                }

                $espacio = Espacio::query()
                    ->whereKey($detalle->espacio_id)
                    ->lockForUpdate()
                    ->first();

                if (! $espacio) {
                    throw ValidationException::withMessages([
                        'operacion' =>
                        'Uno de los espacios de la operación ya no existe.',
                    ]);
                }

                $categoria = $detalle->tipoServicio->categoria;

                if ($categoria === TipoServicio::CATEGORIA_ASIGNACION) {
                    if ($espacio->estado !== 'reservado') {
                        throw ValidationException::withMessages([
                            'operacion' =>
                            'Uno de los espacios ya no está reservado para esta asignación.',
                        ]);
                    }

                    $espacio->update([
                        'estado' => 'ocupado',
                    ]);

                    continue;
                }

                $esAdministrativoConEspacio =
                    $categoria === TipoServicio::CATEGORIA_ADMINISTRATIVO
                    && (bool) $detalle->tipoServicio->requiere_espacio;

                if (
                    in_array($categoria, [
                        TipoServicio::CATEGORIA_RENOVACION,
                        TipoServicio::CATEGORIA_MANTENIMIENTO,
                    ], true)
                    || $esAdministrativoConEspacio
                ) {
                    if ($espacio->estado !== 'ocupado') {
                        throw ValidationException::withMessages([
                            'operacion' =>
                            'El espacio de una renovación o mantenimiento debe continuar ocupado.',
                        ]);
                    }

                    $titularId = $this->obtenerTitularEspacio(
                        (int) $espacio->id
                    );

                    if (
                        ! $titularId
                        || (int) $titularId !== (int) $operacion->contribuyente_id
                    ) {
                        throw ValidationException::withMessages([
                            'operacion' =>
                            'No se puede confirmar: el contribuyente ya no es el responsable del espacio seleccionado.',
                        ]);
                    }
                }
            }

            $operacion->update([
                'estado' => 'pendiente',
            ]);

            return $operacion->load([
                'contribuyente',
                'difunto',
                'detalles.tipoServicio',
                'detalles.espacio',
            ]);
        }, 3);
    }


    public function anular(int $operacionId): Operacion
    {
        return DB::transaction(function () use ($operacionId) {
            $operacion = Operacion::query()
                ->whereKey($operacionId)
                ->lockForUpdate()
                ->firstOrFail();

            if (! in_array($operacion->estado, [
                'borrador',
                'pendiente',
            ], true)) {
                throw ValidationException::withMessages([
                    'operacion' =>
                    'Esta operación no puede anularse porque su estado actual no lo permite.',
                ]);
            }

            $tienePagos = $operacion->aplicacionesPago()
                ->whereHas('pago')
                ->exists();

            if ($tienePagos) {
                throw ValidationException::withMessages([
                    'operacion' =>
                    'No se puede anular una operación que tiene pagos registrados. Primero debe resolverse su situación financiera.',
                ]);
            }

            $detalles = $operacion->detalles()
                ->with('tipoServicio')
                ->get();

            foreach ($detalles as $detalle) {
                if (
                    ! $detalle->espacio_id
                    || ! $detalle->tipoServicio
                    || $detalle->tipoServicio->categoria
                    !== TipoServicio::CATEGORIA_ASIGNACION
                ) {
                    continue;
                }

                $espacio = Espacio::query()
                    ->whereKey($detalle->espacio_id)
                    ->lockForUpdate()
                    ->first();

                // Si el espacio fue eliminado lógicamente,
                // no intentamos modificarlo.
                if (! $espacio) {
                    continue;
                }

                if (
                    $operacion->estado === 'borrador'
                    && $espacio->estado === 'reservado'
                ) {
                    $existeOtraAsignacion = $this->existeOtraAsignacionValida(
                        (int) $espacio->id,
                        (int) $operacion->id
                    );

                    if (! $existeOtraAsignacion) {
                        $espacio->update([
                            'estado' => 'disponible',
                        ]);
                    }

                    continue;
                }

                if (
                    $operacion->estado === 'pendiente'
                    && $espacio->estado === 'ocupado'
                ) {
                    $existeOtraAsignacion = $this->existeOtraAsignacionValida(
                        (int) $espacio->id,
                        (int) $operacion->id
                    );

                    if (! $existeOtraAsignacion) {
                        $espacio->update([
                            'estado' => 'disponible',
                        ]);
                    }
                }
            }

            $operacion->update([
                'estado' => 'anulado',
            ]);

            return $operacion->load([
                'contribuyente',
                'difunto',
                'detalles.tipoServicio',
                'detalles.espacio',
            ]);
        }, 3);
    }
}
