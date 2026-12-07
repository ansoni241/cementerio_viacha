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
        Schema::create('pago_aplicacions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('pago_id')
                ->constrained('pagos')
                ->restrictOnDelete();

            $table->foreignId('operacion_id')
                ->constrained('operacions')
                ->restrictOnDelete();

            $table->decimal('importe_aplicado', 12, 2);

            $table->timestamps();

            $table->unique(['pago_id', 'operacion_id']);
            $table->index('operacion_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('pago_aplicacions');
    }
};
