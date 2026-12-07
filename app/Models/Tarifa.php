<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Tarifa extends Model
{
    protected $table = 'tarifas';

    protected $fillable = [
        'tipo_servicio_id',
        'importe',
        'moneda',
        'vigente_desde',
        'vigente_hasta',
        'activo',
        'observaciones',
    ];

    protected function casts(): array
    {
        return [
            'importe' => 'decimal:2',
            'vigente_desde' => 'date',
            'vigente_hasta' => 'date',
            'activo' => 'boolean',
        ];
    }

    public function tipoServicio(): BelongsTo
    {
        return $this->belongsTo(TipoServicio::class, 'tipo_servicio_id');
    }
}
