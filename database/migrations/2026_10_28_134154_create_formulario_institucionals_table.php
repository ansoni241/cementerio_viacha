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
        Schema::create('formulario_institucionals', function (Blueprint $table) {
            $table->id();
            $table->foreignId('operacion_id')
                ->unique()
                ->constrained('operacions')
                ->restrictOnDelete();

            $table->string('codigo_formulario', 30)->default('HR-ACG-001');
            $table->unsignedBigInteger('numero');
            $table->unsignedSmallInteger('gestion');

            $table->date('fecha_emision');
            $table->decimal('importe_total', 12, 2);

            $table->string('estado', 30)->default('emitido');

            $table->foreignId('emitido_por')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            $table->timestamps();

            $table->unique(['gestion', 'numero']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('formulario_institucionals');
    }
};
