<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class OperacionDetalle extends Model
{
    use SoftDeletes;

    protected $table = 'operacion_detalles';

    protected $fillable = [
        'operacion_id',
        'tipo_servicio_id',
        'espacio_id',
        'descripcion',
        'cantidad',
        'precio_unitario',
        'subtotal',
        'fecha_inicio_vigencia',
        'fecha_fin_vigencia',
    ];

    protected function casts(): array
    {
        return [
            'cantidad' => 'integer',
            'precio_unitario' => 'decimal:2',
            'subtotal' => 'decimal:2',
            'fecha_inicio_vigencia' => 'date',
            'fecha_fin_vigencia' => 'date',
        ];
    }

    public function operacion(): BelongsTo
    {
        return $this->belongsTo(Operacion::class, 'operacion_id')
            ->withTrashed();
    }

    public function tipoServicio(): BelongsTo
    {
        return $this->belongsTo(TipoServicio::class, 'tipo_servicio_id')
            ->withTrashed();
    }

    public function espacio(): BelongsTo
    {
        return $this->belongsTo(Espacio::class, 'espacio_id')
            ->withTrashed();
    }
}
