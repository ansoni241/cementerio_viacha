<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FormularioInstitucional extends Model
{
    protected $table = 'formulario_institucionals';

    protected $fillable = [
        'operacion_id',
        'codigo_formulario',
        'numero',
        'gestion',
        'fecha_emision',
        'importe_total',
        'estado',
        'emitido_por',
    ];

    protected function casts(): array
    {
        return [
            'numero' => 'integer',
            'gestion' => 'integer',
            'fecha_emision' => 'date',
            'importe_total' => 'decimal:2',
        ];
    }

    public function operacion(): BelongsTo
    {
        return $this->belongsTo(Operacion::class);
    }

    public function emisor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'emitido_por');
    }
}
