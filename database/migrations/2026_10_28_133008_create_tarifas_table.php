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
        Schema::create('tarifas', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tipo_servicio_id')
                ->constrained('tipo_servicios')
                ->restrictOnDelete();

            $table->decimal('importe', 12, 2);
            $table->string('moneda', 3)->default('BOB');

            $table->date('vigente_desde');
            $table->date('vigente_hasta')->nullable();

            $table->boolean('activo')->default(true);
            $table->text('observaciones')->nullable();

            $table->timestamps();

            $table->index([
                'tipo_servicio_id',
                'vigente_desde',
                'vigente_hasta',
            ]);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tarifas');
    }
};
