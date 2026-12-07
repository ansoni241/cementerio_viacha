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
        Schema::create('espacios', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sector_id')
                ->constrained('sectors')
                ->restrictOnDelete();

            $table->string('codigo', 50);
            $table->string('tipo_espacio', 50);

            $table->string('fila', 30)->nullable();
            $table->string('numero', 30)->nullable();

            $table->string('estado', 30)->default('en_revision');

            $table->text('observaciones')->nullable();

            $table->timestamps();
            $table->softDeletes();

            $table->unique(['sector_id', 'codigo']);
            $table->index(['estado', 'tipo_espacio']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('espacios');
    }
};
