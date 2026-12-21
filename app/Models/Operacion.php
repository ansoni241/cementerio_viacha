<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;

class Operacion extends Model
{
    use SoftDeletes;

    protected $table = 'operacions';

    protected $fillable = [
        'numero_operacion',
        'contribuyente_id',
        'difunto_id',
        'fecha_operacion',
        'estado',
        'importe_total',
        'observaciones',
        'registrado_por',
    ];

    protected function casts(): array
    {
        return [
            'fecha_operacion' => 'date',
            'importe_total' => 'decimal:2',
        ];
    }

    public function contribuyente(): BelongsTo
    {
        return $this->belongsTo(Contribuyente::class)
            ->withTrashed();
    }

    public function difunto(): BelongsTo
    {
        return $this->belongsTo(Difunto::class)
            ->withTrashed();
    }

    public function detalles(): HasMany
    {
        return $this->hasMany(OperacionDetalle::class, 'operacion_id');
    }

    public function formularioInstitucional(): HasOne
    {
        return $this->hasOne(FormularioInstitucional::class);
    }

    public function facturasTributarias(): HasMany
    {
        return $this->hasMany(FacturaTributaria::class);
    }

    public function aplicacionesPago(): HasMany
    {
        return $this->hasMany(PagoAplicacion::class);
    }

    public function usuarioRegistro(): BelongsTo
    {
        return $this->belongsTo(User::class, 'registrado_por');
    }
}
