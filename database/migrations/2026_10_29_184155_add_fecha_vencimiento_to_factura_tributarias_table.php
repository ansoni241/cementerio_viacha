<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('factura_tributarias', function (Blueprint $table) {
            $table->date('fecha_vencimiento')
                ->nullable()
                ->after('fecha_emision')
                ->index();
        });
    }

    public function down(): void
    {
        Schema::table('factura_tributarias', function (Blueprint $table) {
            $table->dropIndex(['fecha_vencimiento']);
            $table->dropColumn('fecha_vencimiento');
        });
    }
};
