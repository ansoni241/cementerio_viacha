<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ReglaVigencia extends Model
{
    protected $table = 'regla_vigencias';

    protected $fillable = [
        'tipo_servicio_id',
        'duracion_valor',
        'duracion_unidad',
        'requiere_renovacion',
        'observaciones',
        'activo',
    ];

    protected function casts(): array
    {
        return [
            'duracion_valor' => 'integer',
            'requiere_renovacion' => 'boolean',
            'activo' => 'boolean',
        ];
    }

    public function tipoServicio(): BelongsTo
    {
        return $this->belongsTo(TipoServicio::class, 'tipo_servicio_id');
    }
}
