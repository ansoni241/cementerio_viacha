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
        Schema::create('factura_tributarias', function (Blueprint $table) {
            $table->id();
            $table->foreignId('operacion_id')
                ->constrained('operacions')
                ->restrictOnDelete();

            $table->string('modalidad', 40)->nullable();
            $table->string('numero_factura', 80)->nullable();
            $table->string('codigo_autorizacion', 150)->nullable();

            $table->date('fecha_emision')->nullable();
            $table->decimal('importe', 12, 2);

            $table->string('estado', 30)->default('pendiente');
            $table->string('referencia_externa', 255)->nullable();

            $table->foreignId('registrado_por')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            $table->timestamps();
            $table->softDeletes();

            $table->index(['numero_factura', 'fecha_emision']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('factura_tributarias');
    }
};
