<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class FacturaTributaria extends Model
{
    use SoftDeletes;

    protected $table = 'factura_tributarias';

    protected $fillable = [
        'operacion_id',
        'modalidad',
        'numero_factura',
        'codigo_autorizacion',
        'fecha_emision',
        'fecha_vencimiento',
        'importe',
        'estado',
        'referencia_externa',
        'registrado_por',
    ];

    protected function casts(): array
    {
        return [
            'fecha_emision' => 'date',
            'fecha_vencimiento' => 'date',
            'importe' => 'decimal:2',
        ];
    }

    public function operacion(): BelongsTo
    {
        return $this->belongsTo(Operacion::class);
    }

    public function usuarioRegistro(): BelongsTo
    {
        return $this->belongsTo(User::class, 'registrado_por');
    }
}
