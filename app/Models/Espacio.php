<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class Espacio extends Model
{
    use SoftDeletes;

    protected $table = 'espacios';

    protected $fillable = [
        'sector_id',
        'codigo',
        'tipo_espacio',
        'fila',
        'numero',
        'estado',
        'observaciones',
    ];

    public function sector(): BelongsTo
    {
        return $this->belongsTo(Sector::class, 'sector_id');
    }
}
