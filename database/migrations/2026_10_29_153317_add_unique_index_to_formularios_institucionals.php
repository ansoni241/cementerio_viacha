<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('formulario_institucionals', function (Blueprint $table) {
            $table->unique(
                ['codigo_formulario', 'gestion', 'numero'],
                'formulario_institucional_codigo_gestion_numero_unique'
            );
        });
    }

    public function down(): void
    {
        Schema::table('formulario_institucionals', function (Blueprint $table) {
            $table->dropUnique(
                'formulario_institucional_codigo_gestion_numero_unique'
            );
        });
    }
};
