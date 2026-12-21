<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Database\QueryException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Role;

class UserController extends Controller
{
    /**
     * Listado de usuarios.
     */
    public function index(Request $request): Response
    {
        $this->authorizePermission($request, 'usuarios.view');

        $buscar = trim((string) $request->query('buscar', ''));
        $estado = (string) $request->query('estado', '');
        $rol = (string) $request->query('rol', '');

        $request->validate([
            'buscar' => ['nullable', 'string', 'max:150'],
            'estado' => ['nullable', Rule::in(['activo', 'inactivo', 'bloqueado'])],
            'rol' => ['nullable', 'string', 'max:100'],
        ]);

        $query = User::query()
            ->with('roles:id,name')
            ->when($buscar !== '', function ($query) use ($buscar) {
                $terminos = preg_split('/\s+/', $buscar);

                $query->where(function ($q) use ($buscar, $terminos) {
                    $q->where('email', 'like', "%{$buscar}%")
                        ->orWhere('telefono', 'like', "%{$buscar}%")
                        ->orWhere('cargo', 'like', "%{$buscar}%")
                        ->orWhere(function ($subquery) use ($terminos) {
                            foreach ($terminos as $termino) {
                                if ($termino === '') {
                                    continue;
                                }

                                $subquery->where(function ($persona) use ($termino) {
                                    $persona
                                        ->where('name', 'like', "%{$termino}%")
                                        ->orWhere('apellido', 'like', "%{$termino}%");
                                });
                            }
                        });
                });
            })
            ->when($estado !== '', function ($query) use ($estado) {
                $query->where('estado', $estado);
            })
            ->when($rol !== '', function ($query) use ($rol) {
                $query->whereHas('roles', function ($roleQuery) use ($rol) {
                    $roleQuery->where('name', $rol);
                });
            })
            ->orderBy('name')
            ->orderBy('apellido');

        $usuarios = $query
            ->paginate(15)
            ->withQueryString()
            ->through(function (User $usuario) {
                return [
                    'id' => $usuario->id,
                    'name' => $usuario->name,
                    'apellido' => $usuario->apellido,
                    'nombre_completo' => trim(
                        $usuario->name . ' ' . ($usuario->apellido ?? '')
                    ),
                    'email' => $usuario->email,
                    'telefono' => $usuario->telefono,
                    'cargo' => $usuario->cargo,
                    'estado' => $usuario->estado,
                    'last_login_at' => $usuario->last_login_at?->format('Y-m-d H:i:s'),
                    'roles' => $usuario->roles->pluck('name')->values(),
                    'es_developer' => $usuario->hasRole('Developer'),
                    'es_administrador' => $usuario->hasRole('Administrador'),
                ];
            });

        $estadisticas = [
            'total' => User::count(),
            'activos' => User::where('estado', 'activo')->count(),
            'inactivos' => User::where('estado', 'inactivo')->count(),
            'bloqueados' => User::where('estado', 'bloqueado')->count(),
        ];

        $roles = Role::query()
            ->where('guard_name', 'web')
            ->orderBy('name')
            ->pluck('name');

        return Inertia::render('Users/Index', [
            'usuarios' => $usuarios,
            'roles' => $roles,
            'estadisticas' => $estadisticas,
            'filtros' => [
                'buscar' => $buscar,
                'estado' => $estado,
                'rol' => $rol,
            ],
            'permisos' => [
                'crear' => $request->user()->can('usuarios.create'),
                'editar' => $request->user()->can('usuarios.edit'),
                'eliminar' => $request->user()->can('usuarios.delete'),
                'cambiar_estado' => $request->user()->can('usuarios.status'),
                'es_developer' => $this->esDeveloper($request),
            ],
        ]);
    }

    /**
     * Formulario de creación.
     */
    public function create(Request $request): Response
    {
        $this->authorizePermission($request, 'usuarios.create');
        $this->authorizePermission($request, 'permisos.assign');

        return Inertia::render('Users/Create', [
            'roles' => $this->obtenerRolesDisponibles($request),
        ]);
    }

    /**
     * Registrar un usuario.
     */
    public function store(Request $request): RedirectResponse
    {
        $this->authorizePermission($request, 'usuarios.create');

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'apellido' => ['nullable', 'string', 'max:100'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
            'telefono' => ['nullable', 'string', 'max:30'],
            'cargo' => ['nullable', 'string', 'max:120'],
            'password' => [
                'required',
                'confirmed',
                Password::defaults(),
            ],
            'role_id' => [
                'required',
                'integer',
                Rule::exists('roles', 'id')->where('guard_name', 'web'),
            ],
        ]);

        $rol = Role::findById($validated['role_id'], 'web');

        $this->validarAsignacionRol($request, $rol->name);

        $usuario = DB::transaction(function () use ($validated, $rol) {
            $usuario = User::create([
                'name' => $validated['name'],
                'apellido' => $validated['apellido'] ?? null,
                'email' => strtolower($validated['email']),
                'telefono' => $validated['telefono'] ?? null,
                'cargo' => $validated['cargo'] ?? null,
                'password' => $validated['password'],
            ]);

            $usuario->forceFill([
                'estado' => 'activo',
            ])->save();

            $usuario->syncRoles([$rol]);

            return $usuario;
        });

        // Enviar automáticamente el correo de verificación.
        event(new Registered($usuario));

        return redirect()
            ->route('usuarios.index')
            ->with('success', "El usuario {$usuario->name} fue creado correctamente.");
    }

    /**
     * Formulario de edición.
     */
    public function edit(Request $request, User $usuario): Response
    {
        $this->authorizePermission($request, 'usuarios.edit');

        $this->protegerDeveloper($usuario);
        $this->protegerCuentaAdministrador($request, $usuario);

        $rolActual = $usuario->roles()->first();

        return Inertia::render('Users/Edit', [
            'usuario' => [
                'id' => $usuario->id,
                'name' => $usuario->name,
                'apellido' => $usuario->apellido,
                'email' => $usuario->email,
                'telefono' => $usuario->telefono,
                'cargo' => $usuario->cargo,
                'estado' => $usuario->estado,
                'role_id' => $rolActual?->id,
                'role' => $rolActual?->name,
                'last_login_at' => $usuario->last_login_at?->format('Y-m-d H:i:s'),
            ],
            'roles' => $this->obtenerRolesDisponibles(
                $request,
                $rolActual?->id
            ),
            'permisos' => [
                'es_developer' => $this->esDeveloper($request),
                'puede_cambiar_rol' => $this->esDeveloper($request)
                    || ! in_array($rolActual?->name, ['Developer', 'Administrador'], true),
            ],
        ]);
    }

    /**
     * Actualizar un usuario.
     */
    public function update(Request $request, User $usuario): RedirectResponse
    {
        $this->authorizePermission($request, 'usuarios.edit');

        $this->protegerDeveloper($usuario);
        $this->protegerCuentaAdministrador($request, $usuario);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'apellido' => ['nullable', 'string', 'max:100'],
            'email' => [
                'required',
                'string',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($usuario->id),
            ],
            'telefono' => ['nullable', 'string', 'max:30'],
            'cargo' => ['nullable', 'string', 'max:120'],
            'password' => [
                'nullable',
                'confirmed',
                Password::defaults(),
            ],
            'role_id' => [
                'required',
                'integer',
                Rule::exists('roles', 'id')->where('guard_name', 'web'),
            ],
        ]);

        $rol = Role::findById($validated['role_id'], 'web');
        $rolActual = $usuario->roles()->first();

        if ($rolActual?->name !== $rol->name) {
            $this->validarAsignacionRol($request, $rol->name);

            if (
                ! $this->esDeveloper($request)
                && in_array($rolActual?->name, ['Administrador', 'Developer'], true)
            ) {
                abort(
                    403,
                    'No tienes autorización para modificar esta asignación de rol.'
                );
            }
        }

        DB::transaction(function () use ($validated, $usuario, $rol) {
            $datos = [
                'name' => $validated['name'],
                'apellido' => $validated['apellido'] ?? null,
                'email' => strtolower($validated['email']),
                'telefono' => $validated['telefono'] ?? null,
                'cargo' => $validated['cargo'] ?? null,
            ];

            if (! empty($validated['password'])) {
                $datos['password'] = $validated['password'];
            }

            $usuario->update($datos);

            $usuario->syncRoles([$rol]);
        });

        return redirect()
            ->route('usuarios.index')
            ->with('success', 'Los datos del usuario fueron actualizados correctamente.');
    }

    /**
     * Cambiar el estado de acceso.
     */
    public function cambiarEstado(Request $request, User $usuario): RedirectResponse
    {
        $this->authorizePermission($request, 'usuarios.status');

        $this->protegerDeveloper($usuario);
        $this->protegerCuentaAdministrador($request, $usuario);

        if ($usuario->id === $request->user()->id) {
            return back()->withErrors([
                'estado' => 'No puedes modificar el estado de tu propia cuenta.',
            ]);
        }

        $validated = $request->validate([
            'estado' => ['required', Rule::in(['activo', 'inactivo', 'bloqueado'])],
            'motivo_bloqueo' => [
                'nullable',
                'string',
                'max:2000',
                'required_if:estado,bloqueado',
            ],
        ]);

        DB::transaction(function () use ($validated, $usuario, $request) {
            $datos = [
                'estado' => $validated['estado'],
            ];

            if ($validated['estado'] === 'bloqueado') {
                $datos['bloqueado_at'] = now();
                $datos['bloqueado_por'] = $request->user()->id;
                $datos['motivo_bloqueo'] = $validated['motivo_bloqueo'];
            } else {
                $datos['bloqueado_at'] = null;
                $datos['bloqueado_por'] = null;
                $datos['motivo_bloqueo'] = null;
            }

            $usuario->forceFill($datos)->save();

            if ($validated['estado'] !== 'activo') {
                $this->invalidarSesiones($usuario->id);
            }
        });

        $mensaje = match ($validated['estado']) {
            'activo' => 'La cuenta fue habilitada correctamente.',
            'inactivo' => 'La cuenta fue desactivada correctamente.',
            'bloqueado' => 'La cuenta fue bloqueada correctamente.',
        };

        return back()->with('success', $mensaje);
    }

    /**
     * Eliminar un usuario.
     */
    public function destroy(Request $request, User $usuario): RedirectResponse
    {
        $this->authorizePermission($request, 'usuarios.delete');

        $this->protegerDeveloper($usuario);
        $this->protegerCuentaAdministrador($request, $usuario);

        if ($usuario->id === $request->user()->id) {
            return back()->withErrors([
                'usuario' => 'No puedes eliminar tu propia cuenta.',
            ]);
        }

        try {
            DB::transaction(function () use ($usuario) {
                $this->invalidarSesiones($usuario->id);

                $usuario->delete();
            });
        } catch (QueryException $exception) {
            return back()->withErrors([
                'usuario' => 'No se puede eliminar este usuario porque tiene registros asociados. Desactiva su cuenta para conservar el historial institucional.',
            ]);
        }

        return redirect()
            ->route('usuarios.index')
            ->with('success', 'El usuario fue eliminado correctamente.');
    }

    /**
     * Obtener los roles que el usuario actual puede asignar.
     */
    private function obtenerRolesDisponibles(
        Request $request,
        ?int $rolActualId = null
    ) {
        $esDeveloper = $this->esDeveloper($request);

        $puedeAsignarRoles = $esDeveloper
            || $request->user()?->can('permisos.assign');

        return Role::query()
            ->where('guard_name', 'web')

            // Developer nunca debe aparecer como opción de asignación.
            ->where('name', '!=', 'Developer')

            // Administrador solamente puede asignarlo Developer.
            ->when(! $esDeveloper, function ($query) use ($rolActualId) {
                $query->where(function ($subquery) use ($rolActualId) {
                    $subquery->where('name', '!=', 'Administrador');

                    if ($rolActualId !== null) {
                        $subquery->orWhere('id', $rolActualId);
                    }
                });
            })

            // Sin permisos de asignación, solamente mostrar el rol actual.
            ->when(! $puedeAsignarRoles, function ($query) use ($rolActualId) {
                if ($rolActualId !== null) {
                    $query->where('id', $rolActualId);
                } else {
                    $query->whereRaw('1 = 0');
                }
            })

            ->orderBy('name')
            ->get(['id', 'name']);
    }

    /**
     * Proteger los roles reservados.
     */
    private function validarAsignacionRol(Request $request, string $rol): void
    {
        $puedeAsignarRoles = $this->esDeveloper($request)
            || $request->user()?->can('permisos.assign');

        abort_unless(
            $puedeAsignarRoles,
            403,
            'No tienes autorización para asignar roles a usuarios.'
        );

        if ($rol === 'Developer') {
            abort(
                403,
                'El rol Developer es exclusivo de la cuenta protegida del sistema.'
            );
        }

        if ($rol === 'Administrador' && ! $this->esDeveloper($request)) {
            abort(
                403,
                'Solamente Developer puede asignar el rol Administrador.'
            );
        }
    }

    /**
     * Evitar modificar la cuenta Developer.
     */
    private function protegerDeveloper(User $usuario): void
    {
        if ($usuario->hasRole('Developer')) {
            abort(
                403,
                'La cuenta Developer está protegida y no puede modificarse.'
            );
        }
    }

    /**
     * Proteger la cuenta que tiene asignado el rol Administrador.
     *
     * Solamente Developer puede modificarla, bloquearla,
     * desactivarla o eliminarla.
     */
    private function protegerCuentaAdministrador(
        Request $request,
        User $usuario
    ): void {
        if (
            $usuario->hasRole('Administrador') &&
            ! $this->esDeveloper($request)
        ) {
            abort(
                403,
                'La cuenta Administrador está protegida. Solamente Developer puede administrarla.'
            );
        }
    }

    /**
     * Verificar si el usuario actual es Developer.
     */
    private function esDeveloper(Request $request): bool
    {
        return $request->user()?->hasRole('Developer') ?? false;
    }

    /**
     * Verificar un permiso.
     */
    private function authorizePermission(
        Request $request,
        string $permission
    ): void {
        abort_unless(
            $request->user()?->can($permission),
            403,
            'No tienes autorización para realizar esta acción.'
        );
    }

    /**
     * Invalidar las sesiones almacenadas de un usuario.
     *
     * Requiere que el controlador de sesiones sea database.
     */
    private function invalidarSesiones(int $userId): void
    {
        if (config('session.driver') !== 'database') {
            return;
        }

        $tabla = config('session.table', 'sessions');

        if (! Schema::hasTable($tabla)) {
            return;
        }

        DB::table($tabla)
            ->where('user_id', $userId)
            ->delete();
    }
}
