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
        Schema::create('operacions', function (Blueprint $table) {
            $table->id();
            $table->string('numero_operacion', 40)->unique();

            $table->foreignId('contribuyente_id')
                ->constrained('contribuyentes')
                ->restrictOnDelete();

            $table->foreignId('difunto_id')
                ->nullable()
                ->constrained('difuntos')
                ->restrictOnDelete();

            $table->date('fecha_operacion');
            $table->string('estado', 30)->default('borrador');

            $table->decimal('importe_total', 12, 2)->default(0);
            $table->text('observaciones')->nullable();

            $table->foreignId('registrado_por')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            $table->timestamps();
            $table->softDeletes();

            $table->index(['estado', 'fecha_operacion']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('operacions');
    }
};
