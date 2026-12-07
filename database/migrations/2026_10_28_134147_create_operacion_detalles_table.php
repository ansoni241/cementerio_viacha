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
        Schema::create('operacion_detalles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('operacion_id')
                ->constrained('operacions')
                ->restrictOnDelete();

            $table->foreignId('tipo_servicio_id')
                ->constrained('tipo_servicios')
                ->restrictOnDelete();

            $table->foreignId('espacio_id')
                ->nullable()
                ->constrained('espacios')
                ->restrictOnDelete();

            $table->string('descripcion', 255);
            $table->unsignedInteger('cantidad')->default(1);

            $table->decimal('precio_unitario', 12, 2);
            $table->decimal('subtotal', 12, 2);

            $table->date('fecha_inicio_vigencia')->nullable();
            $table->date('fecha_fin_vigencia')->nullable();

            $table->timestamps();
            $table->softDeletes();

            $table->index(['operacion_id', 'tipo_servicio_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('operacion_detalles');
    }
};
