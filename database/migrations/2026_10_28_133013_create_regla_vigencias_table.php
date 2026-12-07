<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('regla_vigencias', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tipo_servicio_id')
                ->unique()
                ->constrained('tipo_servicios')
                ->restrictOnDelete();

            $table->unsignedSmallInteger('duracion_valor')->nullable();
            $table->string('duracion_unidad', 20)->nullable();

            $table->boolean('requiere_renovacion')->default(false);
            $table->text('observaciones')->nullable();
            $table->boolean('activo')->default(true);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('regla_vigencias');
    }
};
