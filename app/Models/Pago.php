<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Pago extends Model
{
    use SoftDeletes;

    protected $table = 'pagos';

    protected $fillable = [
        'numero_recibo',
        'fecha_pago',
        'importe',
        'metodo_pago',
        'referencia',
        'estado',
        'observaciones',
        'registrado_por',
        'motivo_anulacion',
        'anulado_at',
        'anulado_por',
    ];

    protected function casts(): array
    {
        return [
            'fecha_pago' => 'datetime',
            'importe' => 'decimal:2',
            'anulado_at' => 'datetime',
        ];
    }

    public function aplicacionesPago(): HasMany
    {
        return $this->hasMany(PagoAplicacion::class, 'pago_id');
    }

    public function usuarioRegistro(): BelongsTo
    {
        return $this->belongsTo(User::class, 'registrado_por');
    }
    public function usuarioAnulacion(): BelongsTo
    {
        return $this->belongsTo(User::class, 'anulado_por');
    }
}
