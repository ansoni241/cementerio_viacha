<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use RuntimeException;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class DeveloperSeeder extends Seeder
{
    public function run(): void
    {
        $name = trim((string) env('DEVELOPER_NAME'));
        $email = strtolower(trim((string) env('DEVELOPER_EMAIL')));
        $password = (string) env('DEVELOPER_PASSWORD');

        // Datos personales opcionales.
        $apellido = env('DEVELOPER_APELLIDO');
        $telefono = env('DEVELOPER_TELEFONO');
        $cargo = env('DEVELOPER_CARGO');

        if (blank($name) || blank($email) || blank($password)) {
            throw new RuntimeException(
                'Debes configurar DEVELOPER_NAME, DEVELOPER_EMAIL y DEVELOPER_PASSWORD en el archivo .env.'
            );
        }

        if (! filter_var($email, FILTER_VALIDATE_EMAIL)) {
            throw new RuntimeException(
                'DEVELOPER_EMAIL no contiene una dirección de correo válida.'
            );
        }

        if (strlen($password) < 12) {
            throw new RuntimeException(
                'La contraseña del Developer debe tener al menos 12 caracteres.'
            );
        }

        if (filled($apellido) && mb_strlen($apellido) > 100) {
            throw new RuntimeException(
                'DEVELOPER_APELLIDO no puede superar los 100 caracteres.'
            );
        }

        if (filled($telefono) && mb_strlen($telefono) > 30) {
            throw new RuntimeException(
                'DEVELOPER_TELEFONO no puede superar los 30 caracteres.'
            );
        }

        if (filled($cargo) && mb_strlen($cargo) > 120) {
            throw new RuntimeException(
                'DEVELOPER_CARGO no puede superar los 120 caracteres.'
            );
        }

        app(PermissionRegistrar::class)->forgetCachedPermissions();

        DB::transaction(function () use (
            $name,
            $email,
            $password,
            $apellido,
            $telefono,
            $cargo
        ) {

            /*
            |--------------------------------------------------------------------------
            | Roles principales del sistema
            |--------------------------------------------------------------------------
            */

            $developerRole = Role::firstOrCreate([
                'name' => 'Developer',
                'guard_name' => 'web',
            ]);

            $administratorRole = Role::firstOrCreate([
                'name' => 'Administrador',
                'guard_name' => 'web',
            ]);

            /*
            |--------------------------------------------------------------------------
            | Permisos del sistema
            |--------------------------------------------------------------------------
            */

            $permissions = [
                // Dashboard
                'dashboard.view',

                // Operaciones
                'operaciones.view',
                'operaciones.create',
                'operaciones.confirm',
                'operaciones.cancel',

                // Pagos
                'pagos.view',
                'pagos.create',
                'pagos.receipt',
                'pagos.cancel',

                // Reportes
                'reportes.view',

                // Vencimientos
                'vencimientos.view',

                // Contribuyentes
                'contribuyentes.view',
                'contribuyentes.create',
                'contribuyentes.edit',

                // Difuntos
                'difuntos.view',
                'difuntos.create',
                'difuntos.edit',

                // Sectores
                'sectores.view',
                'sectores.create',
                'sectores.edit',

                // Espacios
                'espacios.view',
                'espacios.create',
                'espacios.edit',

                // Tipos de servicios
                'tipo-servicios.view',
                'tipo-servicios.create',
                'tipo-servicios.edit',
                'tipo-servicios.delete',

                // Tarifas
                'tarifas.view',
                'tarifas.create',
                'tarifas.edit',
                'tarifas.delete',

                // Reglas de vigencia
                'reglas-vigencia.view',
                'reglas-vigencia.create',
                'reglas-vigencia.edit',
                'reglas-vigencia.status',

                // Formularios institucionales
                'formularios-institucionales.view',
                'formularios-institucionales.create',

                // Usuarios
                'usuarios.view',
                'usuarios.create',
                'usuarios.edit',
                'usuarios.delete',
                'usuarios.status',

                // Roles y permisos
                'roles.view',
                'roles.create',
                'roles.edit',
                'roles.delete',
                'permisos.view',
                'permisos.assign',
            ];

            foreach ($permissions as $permission) {
                Permission::firstOrCreate([
                    'name' => $permission,
                    'guard_name' => 'web',
                ]);
            }

            /*
            |--------------------------------------------------------------------------
            | Permisos iniciales de Administrador
            |--------------------------------------------------------------------------
            |
            | Se mantienen los permisos existentes y se agregan los iniciales
            | de administración de roles y permisos.
            |
            */

            $administratorRole->givePermissionTo([
                'roles.view',
                'roles.create',
                'roles.edit',
                'roles.delete',
                'permisos.view',
                'permisos.assign',
            ]);

            /*
            |--------------------------------------------------------------------------
            | Datos de la cuenta Developer
            |--------------------------------------------------------------------------
            */

            $datosDeveloper = [
                'name' => $name,
                'email' => $email,
                'estado' => 'activo',

                // La cuenta Developer siempre permanece habilitada.
                'bloqueado_at' => null,
                'bloqueado_por' => null,
                'motivo_bloqueo' => null,
            ];

            // Solo actualizar datos personales cuando estén configurados
            // en el archivo .env. Así se preservan los datos existentes.
            if (filled($apellido)) {
                $datosDeveloper['apellido'] = trim($apellido);
            }

            if (filled($telefono)) {
                $datosDeveloper['telefono'] = trim($telefono);
            }

            if (filled($cargo)) {
                $datosDeveloper['cargo'] = trim($cargo);
            }

            /*
            |--------------------------------------------------------------------------
            | Crear o actualizar la cuenta principal
            |--------------------------------------------------------------------------
            */

            $developer = User::query()
                ->where('email', $email)
                ->lockForUpdate()
                ->first();

            if (! $developer) {
                $developer = new User();

                $developer->forceFill([
                    ...$datosDeveloper,
                    'password' => Hash::make($password),
                    'email_verified_at' => now(),
                ]);

                $developer->save();
            } else {
                $developer->forceFill([
                    ...$datosDeveloper,

                    // Mantener la verificación existente.
                    'email_verified_at' => $developer->email_verified_at ?? now(),
                ]);

                $developer->save();
            }

            /*
            |--------------------------------------------------------------------------
            | Evitar múltiples cuentas Developer
            |--------------------------------------------------------------------------
            */

            $otroDeveloper = User::role('Developer')
                ->where('id', '!=', $developer->id)
                ->exists();

            if ($otroDeveloper) {
                throw new RuntimeException(
                    'Ya existe otro usuario con el rol Developer. Debes resolver esa asignación antes de continuar.'
                );
            }

            /*
            |--------------------------------------------------------------------------
            | Asignación del rol protegido
            |--------------------------------------------------------------------------
            */

            $developer->syncRoles([$developerRole]);

            /*
            |--------------------------------------------------------------------------
            | Todos los permisos para Developer
            |--------------------------------------------------------------------------
            */

            $developerRole->syncPermissions(
                Permission::where('guard_name', 'web')->get()
            );
        }, 3);

        app(PermissionRegistrar::class)->forgetCachedPermissions();
    }
}
