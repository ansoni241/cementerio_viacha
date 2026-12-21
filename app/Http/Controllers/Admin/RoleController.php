<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class RoleController extends Controller
{
    /**
     * Listado de roles.
     */
    public function index(): Response
    {
        $this->authorizePermission('roles.view');

        $user = request()->user();

        $roles = Role::query()
            ->where('guard_name', 'web')
            ->with('permissions:id,name')
            ->withCount('permissions')
            ->orderByRaw("
                CASE
                    WHEN name = 'Developer' THEN 1
                    WHEN name = 'Administrador' THEN 2
                    ELSE 3
                END
            ")
            ->orderBy('name')
            ->get();

        return Inertia::render('Roles/Index', [
            'roles' => $roles,
            'isDeveloper' => $user->hasRole('Developer'),
        ]);
    }

    /**
     * Formulario para crear un rol.
     */
    public function create(): Response
    {
        $this->authorizePermission('roles.create');

        return Inertia::render('Roles/Create', [
            'permissions' => $this->availablePermissions(),
            'isDeveloper' => request()->user()->hasRole('Developer'),
        ]);
    }

    /**
     * Registrar un nuevo rol.
     */
    public function store(Request $request): RedirectResponse
    {
        $this->authorizePermission('roles.create');

        // Normalizar antes de ejecutar la validación de unicidad.
        $this->normalizeRoleName($request);

        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:125',
                Rule::unique('roles', 'name')
                    ->where('guard_name', 'web'),
            ],

            'permissions' => [
                'sometimes',
                'array',
            ],

            'permissions.*' => [
                'string',
                'distinct',
                Rule::exists('permissions', 'name')
                    ->where('guard_name', 'web'),
            ],
        ], [
            'name.required' =>
                'Debes ingresar el nombre del rol.',

            'name.unique' =>
                'Ya existe un rol con ese nombre.',

            'permissions.array' =>
                'La lista de permisos enviada no es válida.',

            'permissions.*.distinct' =>
                'No puedes seleccionar permisos duplicados.',

            'permissions.*.exists' =>
                'Uno de los permisos seleccionados no existe.',
        ]);

        $nombre = $validated['name'];

        $this->preventReservedRoleName($nombre);

        /*
        |--------------------------------------------------------------------------
        | Autorización para asignar permisos
        |--------------------------------------------------------------------------
        */

        if (array_key_exists('permissions', $validated)) {
            $this->authorizePermission('permisos.assign');
        }

        /*
        |--------------------------------------------------------------------------
        | Crear rol y asignar permisos
        |--------------------------------------------------------------------------
        */

        DB::transaction(function () use ($nombre, $validated) {
            $role = Role::create([
                'name' => $nombre,
                'guard_name' => 'web',
            ]);

            if (array_key_exists('permissions', $validated)) {
                $role->syncPermissions($validated['permissions']);
            }
        });

        return redirect()
            ->route('roles.index')
            ->with(
                'success',
                'El rol se creó correctamente.'
            );
    }

    /**
     * Formulario para editar un rol.
     */
    public function edit(Role $role): Response
    {
        $this->authorizePermission('roles.edit');

        $this->ensureWebRole($role);

        $this->preventDeveloperModification($role);

        /*
        |--------------------------------------------------------------------------
        | Administrador solo puede ser editado por Developer
        |--------------------------------------------------------------------------
        */

        if ($role->name === 'Administrador') {
            $this->authorizeDeveloper();
        }

        $role->load('permissions:id,name');

        return Inertia::render('Roles/Edit', [
            'role' => $role,
            'permissions' => $this->availablePermissions(),
            'isDeveloper' => request()->user()->hasRole('Developer'),
        ]);
    }

    /**
     * Actualizar un rol y sus permisos.
     */
    public function update(
        Request $request,
        Role $role
    ): RedirectResponse {
        $this->authorizePermission('roles.edit');

        $this->ensureWebRole($role);

        $this->preventDeveloperModification($role);

        // Normalizar antes de validar el nombre y su unicidad.
        $this->normalizeRoleName($request);

        $isAdministrator = $role->name === 'Administrador';

        /*
        |--------------------------------------------------------------------------
        | Protección del rol Administrador
        |--------------------------------------------------------------------------
        */

        if ($isAdministrator) {
            $this->authorizeDeveloper();

            if (
                $request->has('name') &&
                $request->input('name') !== 'Administrador'
            ) {
                abort(
                    403,
                    'No está permitido cambiar el nombre del rol Administrador.'
                );
            }
        }

        /*
        |--------------------------------------------------------------------------
        | Validación
        |--------------------------------------------------------------------------
        */

        $validated = $request->validate([
            'name' => [
                Rule::requiredIf(! $isAdministrator),
                'nullable',
                'string',
                'max:125',
                Rule::unique('roles', 'name')
                    ->where('guard_name', 'web')
                    ->ignore($role->id),
            ],

            'permissions' => [
                'sometimes',
                'array',
            ],

            'permissions.*' => [
                'string',
                'distinct',
                Rule::exists('permissions', 'name')
                    ->where('guard_name', 'web'),
            ],
        ], [
            'name.required' =>
                'Debes ingresar el nombre del rol.',

            'name.unique' =>
                'Ya existe otro rol con ese nombre.',

            'permissions.array' =>
                'La lista de permisos enviada no es válida.',

            'permissions.*.distinct' =>
                'No puedes seleccionar permisos duplicados.',

            'permissions.*.exists' =>
                'Uno de los permisos seleccionados no existe.',
        ]);

        /*
        |--------------------------------------------------------------------------
        | Validar el cambio de nombre de roles personalizados
        |--------------------------------------------------------------------------
        */

        if (
            ! $isAdministrator &&
            array_key_exists('name', $validated)
        ) {
            $nombre = $validated['name'];

            $this->preventReservedRoleName($nombre);

            $validated['name'] = $nombre;
        }

        /*
        |--------------------------------------------------------------------------
        | Autorización para modificar permisos
        |--------------------------------------------------------------------------
        */

        if (array_key_exists('permissions', $validated)) {
            $this->authorizePermission('permisos.assign');

            if ($isAdministrator) {
                $this->authorizeDeveloper();
            }
        }

        /*
        |--------------------------------------------------------------------------
        | Actualizar rol y permisos
        |--------------------------------------------------------------------------
        */

        DB::transaction(function () use (
            $role,
            $validated,
            $isAdministrator
        ) {
            if (
                ! $isAdministrator &&
                array_key_exists('name', $validated)
            ) {
                $role->name = $validated['name'];
                $role->save();
            }

            if (array_key_exists('permissions', $validated)) {
                $role->syncPermissions($validated['permissions']);
            }
        });

        return redirect()
            ->route('roles.index')
            ->with(
                'success',
                'El rol se actualizó correctamente.'
            );
    }

    /**
     * Eliminar un rol personalizado.
     */
    public function destroy(Role $role): RedirectResponse
    {
        $this->authorizePermission('roles.delete');

        $this->ensureWebRole($role);

        if (
            in_array(
                $role->name,
                ['Developer', 'Administrador'],
                true
            )
        ) {
            abort(
                403,
                'Este rol está protegido y no puede eliminarse.'
            );
        }

        $role->delete();

        return redirect()
            ->route('roles.index')
            ->with(
                'success',
                'El rol se eliminó correctamente.'
            );
    }

    /**
     * Obtener el catálogo de permisos disponibles.
     */
    private function availablePermissions()
    {
        return Permission::query()
            ->where('guard_name', 'web')
            ->orderBy('name')
            ->get([
                'id',
                'name',
            ]);
    }

    /**
     * Normalizar el nombre recibido.
     */
    private function normalizeRoleName(Request $request): void
    {
        $name = $request->input('name');

        if (is_string($name)) {
            $request->merge([
                'name' => trim($name),
            ]);
        }
    }

    /**
     * Verificar un permiso del usuario autenticado.
     */
    private function authorizePermission(string $permission): void
    {
        $user = request()->user();

        abort_unless(
            $user && (
                $user->hasRole('Developer') ||
                $user->can($permission)
            ),
            403,
            'No tienes autorización para realizar esta acción.'
        );
    }

    /**
     * Verificar que el usuario sea Developer.
     */
    private function authorizeDeveloper(): void
    {
        abort_unless(
            request()->user()?->hasRole('Developer'),
            403,
            'Solo Developer puede realizar esta acción.'
        );
    }

    /**
     * Impedir modificaciones al rol Developer.
     */
    private function preventDeveloperModification(Role $role): void
    {
        if ($role->name === 'Developer') {
            abort(
                403,
                'El rol Developer está protegido y no puede modificarse.'
            );
        }
    }

    /**
     * Impedir el uso de nombres reservados.
     */
    private function preventReservedRoleName(string $name): void
    {
        if (
            in_array(
                mb_strtolower(trim($name)),
                ['developer', 'administrador'],
                true
            )
        ) {
            abort(
                422,
                'Ese nombre está reservado para un rol del sistema.'
            );
        }
    }

    /**
     * Verificar que el rol pertenezca al guard web.
     */
    private function ensureWebRole(Role $role): void
    {
        abort_unless(
            $role->guard_name === 'web',
            404
        );
    }
}
