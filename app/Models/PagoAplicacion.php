<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PagoAplicacion extends Model
{
    protected $table = 'pago_aplicacions';

    protected $fillable = [
        'pago_id',
        'operacion_id',
        'importe_aplicado',
    ];

    protected function casts(): array
    {
        return [
            'importe_aplicado' => 'decimal:2',
        ];
    }

    public function pago(): BelongsTo
    {
        return $this->belongsTo(Pago::class);
    }

    public function operacion(): BelongsTo
    {
        return $this->belongsTo(Operacion::class, 'operacion_id')
            ->withTrashed();
    }
}
