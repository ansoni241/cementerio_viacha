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
        Schema::create('contribuyentes', function (Blueprint $table) {
            $table->id();
            $table->string('tipo_documento', 30)->nullable();
            $table->string('numero_documento', 50)->nullable()->index();

            $table->string('nombres', 150);
            $table->string('apellidos', 150)->nullable();

            $table->string('telefono', 30)->nullable();
            $table->string('direccion', 255)->nullable();
            $table->string('email')->nullable();

            $table->boolean('activo')->default(true);

            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('contribuyentes');
    }
};
