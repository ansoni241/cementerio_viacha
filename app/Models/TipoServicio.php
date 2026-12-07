<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;

class TipoServicio extends Model
{
    use SoftDeletes;

    protected $table = 'tipo_servicios';

    /**
     * Categorías oficiales del sistema.
     * No deben ser modificadas por los usuarios.
     */
    public const CATEGORIA_ASIGNACION = 'ASIGNACION';

    public const CATEGORIA_RENOVACION = 'RENOVACION';

    public const CATEGORIA_MANTENIMIENTO = 'MANTENIMIENTO';

    public const CATEGORIA_ADMINISTRATIVO = 'ADMINISTRATIVO';

    public const CATEGORIA_OTROS = 'OTROS';

    /**
     * Categorías disponibles.
     */
    public const CATEGORIAS = [
        self::CATEGORIA_ASIGNACION => 'Asignación de espacio',
        self::CATEGORIA_RENOVACION => 'Renovación',
        self::CATEGORIA_MANTENIMIENTO => 'Mantenimiento y limpieza',
        self::CATEGORIA_ADMINISTRATIVO => 'Servicios administrativos',
        self::CATEGORIA_OTROS => 'Otros servicios',
    ];

    protected $fillable = [
        'codigo',
        'nombre',
        'descripcion',
        'categoria',
        'requiere_espacio',
        'genera_vigencia',
        'activo',
    ];

    protected function casts(): array
    {
        return [
            'requiere_espacio' => 'boolean',
            'genera_vigencia' => 'boolean',
            'activo' => 'boolean',
        ];
    }

    /**
     * Obtener el nombre visible de la categoría.
     */
    public function getNombreCategoriaAttribute(): string
    {
        return self::CATEGORIAS[$this->categoria]
            ?? self::CATEGORIAS[self::CATEGORIA_OTROS];
    }

    /**
     * Validar si una categoría es oficial.
     */
    public static function categoriaValida(string $categoria): bool
    {
        return array_key_exists($categoria, self::CATEGORIAS);
    }

    public function tarifas(): HasMany
    {
        return $this->hasMany(Tarifa::class, 'tipo_servicio_id');
    }

    public function reglaVigencia(): HasOne
    {
        return $this->hasOne(ReglaVigencia::class, 'tipo_servicio_id');
    }
}
