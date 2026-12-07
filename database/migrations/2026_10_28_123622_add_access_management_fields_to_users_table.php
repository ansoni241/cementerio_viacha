<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('apellido', 100)->nullable()->after('name');

            $table->string('telefono', 30)->nullable()->after('email');

            $table->string('cargo', 120)->nullable()->after('telefono');

            $table->string('estado', 20)
                ->default('activo')
                ->index()
                ->after('password');

            $table->timestamp('last_login_at')->nullable();

            $table->string('last_login_ip', 45)->nullable();

            $table->text('last_login_user_agent')->nullable();

            $table->timestamp('bloqueado_at')->nullable();

            $table->foreignId('bloqueado_por')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            $table->text('motivo_bloqueo')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropForeign(['bloqueado_por']);

            $table->dropColumn([
                'apellido',
                'telefono',
                'cargo',
                'estado',
                'last_login_at',
                'last_login_ip',
                'last_login_user_agent',
                'bloqueado_at',
                'bloqueado_por',
                'motivo_bloqueo',
            ]);
        });
    }
};
