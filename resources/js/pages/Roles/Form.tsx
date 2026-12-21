import { Link, useForm, usePage } from '@inertiajs/react';
import {
    CheckCircle2,
    KeyRound,
    LoaderCircle,
    Save,
    ShieldCheck,
    LockKeyhole,
    UserRound,
} from 'lucide-react';
import type { FormEvent } from 'react';

interface Permission {
    id: number;
    name: string;
}

interface Role {
    id: number;
    name: string;
    permissions: Permission[];
}

interface FormProps {
    permissions: Permission[];
    role?: Role;
    isDeveloper: boolean;
    mode: 'create' | 'edit';
}

interface SharedProps {
    auth?: {
        permissions?: string[];
    };
    [key: string]: unknown;
}

interface FormData {
    name: string;
    permissions: string[];
}

const permissionGroups: Record<string, string> = {
    dashboard: 'Panel principal',
    operaciones: 'Operaciones',
    pagos: 'Pagos',
    vencimientos: 'Vencimientos',
    contribuyentes: 'Contribuyentes',
    difuntos: 'Difuntos',
    sectores: 'Sectores',
    espacios: 'Espacios',
    'tipo-servicios': 'Tipos de servicios',
    tarifas: 'Tarifas',
    'reglas-vigencia': 'Reglas de vigencia',
    'formularios-institucionales': 'Formularios institucionales',
    usuarios: 'Usuarios',
    roles: 'Gestión de roles',
    permisos: 'Gestión de permisos',
};

const groupOrder = [
    'dashboard',
    'contribuyentes',
    'difuntos',
    'sectores',
    'espacios',
    'operaciones',
    'pagos',
    'vencimientos',
    'tipo-servicios',
    'tarifas',
    'reglas-vigencia',
    'formularios-institucionales',
    'usuarios',
    'roles',
    'permisos',
];

const actionLabels: Record<string, string> = {
    view: 'Consultar',
    create: 'Crear',
    edit: 'Editar',
    delete: 'Eliminar',
    confirm: 'Confirmar',
    cancel: 'Anular',
    receipt: 'Ver recibo',
    status: 'Cambiar estado',
    assign: 'Asignar permisos',
};

const inputClassName =
    'h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500 dark:disabled:bg-slate-900';

const sectionClassName =
    'overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900';

const labelClassName =
    'mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300';

const errorClassName =
    'mt-1.5 text-xs font-medium text-red-600 dark:text-red-400';

function getGroupName(permission: string): string {
    const module = permission.split('.')[0];

    return permissionGroups[module] ?? module;
}

function getActionName(permission: string): string {
    const action = permission.split('.')[1];

    return actionLabels[action] ?? action ?? permission;
}

export default function RoleForm({
    permissions,
    role,
    isDeveloper,
    mode,
}: FormProps) {
    const { auth } = usePage<SharedProps>().props;

    const userPermissions = auth?.permissions ?? [];

    const canAssignPermissions =
        isDeveloper ||
        userPermissions.includes('permisos.assign');

    const isAdministrator = role?.name === 'Administrador';
    const isProtectedDeveloper = role?.name === 'Developer';
    const isProtectedRole = isAdministrator || isProtectedDeveloper;

    const {
        data,
        setData,
        transform,
        post,
        put,
        processing,
        errors,
    } = useForm<FormData>({
        name: role?.name ?? '',
        permissions:
            role?.permissions.map((permission) => permission.name) ?? [],
    });

    /*
    |--------------------------------------------------------------------------
    | Agrupar permisos por módulo
    |--------------------------------------------------------------------------
    */

    const groupedPermissions = permissions.reduce(
        (groups, permission) => {
            const module = permission.name.split('.')[0];

            if (!groups[module]) {
                groups[module] = [];
            }

            groups[module].push(permission);

            return groups;
        },
        {} as Record<string, Permission[]>,
    );

    const orderedGroups = Object.entries(groupedPermissions).sort(
        ([moduleA], [moduleB]) => {
            const indexA = groupOrder.indexOf(moduleA);
            const indexB = groupOrder.indexOf(moduleB);

            return (
                (indexA === -1 ? 999 : indexA) -
                (indexB === -1 ? 999 : indexB)
            );
        },
    );

    /*
    |--------------------------------------------------------------------------
    | Seleccionar o quitar permisos
    |--------------------------------------------------------------------------
    */

    function togglePermission(permissionName: string) {
        if (!canAssignPermissions || isProtectedDeveloper) {
            return;
        }

        setData(
            'permissions',
            data.permissions.includes(permissionName)
                ? data.permissions.filter(
                      (item) => item !== permissionName,
                  )
                : [...data.permissions, permissionName],
        );
    }

    function toggleGroup(groupPermissions: Permission[]) {
        if (!canAssignPermissions || isProtectedDeveloper) {
            return;
        }

        const names = groupPermissions.map(
            (permission) => permission.name,
        );

        const todosSeleccionados = names.every((name) =>
            data.permissions.includes(name),
        );

        setData(
            'permissions',
            todosSeleccionados
                ? data.permissions.filter(
                      (name) => !names.includes(name),
                  )
                : [
                      ...data.permissions,
                      ...names.filter(
                          (name) => !data.permissions.includes(name),
                      ),
                  ],
        );
    }

    /*
    |--------------------------------------------------------------------------
    | Enviar formulario
    |--------------------------------------------------------------------------
    */

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        transform((formData) => {
            // Sin permiso de asignación, no enviar permisos al servidor.
            // Así el backend conserva los permisos existentes.
            if (!canAssignPermissions) {
                return {
                    name: formData.name,
                } as FormData;
            }

            return formData;
        });

        if (mode === 'create') {
            post('/roles', {
                preserveScroll: true,
            });

            return;
        }

        if (role) {
            put(`/roles/${role.id}`, {
                preserveScroll: true,
            });
        }
    }

    const cantidadSeleccionada = data.permissions.length;
    const totalPermisos = permissions.length;

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            {/* Información del rol */}
            <section className={sectionClassName}>
                <div className="flex items-center gap-3 border-b border-slate-200 p-4 dark:border-slate-800">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        <UserRound className="size-4" />
                    </div>

                    <div>
                        <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                            Información del rol
                        </h2>

                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Configura el nombre y las características
                            generales del rol.
                        </p>
                    </div>
                </div>

                <div className="p-4 sm:p-5">
                    <div className="max-w-2xl">
                        <label
                            htmlFor="name"
                            className={labelClassName}
                        >
                            Nombre del rol
                            <span className="ml-1 text-red-600">*</span>
                        </label>

                        <input
                            id="name"
                            type="text"
                            value={data.name}
                            onChange={(event) =>
                                setData('name', event.target.value)
                            }
                            placeholder="Ej. Operador, Supervisor..."
                            maxLength={125}
                            required
                            disabled={processing || isProtectedRole}
                            className={inputClassName}
                        />

                        {errors.name && (
                            <p className={errorClassName}>
                                {errors.name}
                            </p>
                        )}

                        {isAdministrator && (
                            <p className="mt-2 text-xs text-amber-700 dark:text-amber-400">
                                El nombre Administrador está protegido y no
                                puede modificarse.
                            </p>
                        )}

                        {isProtectedDeveloper && (
                            <p className="mt-2 text-xs text-emerald-700 dark:text-emerald-400">
                                El rol Developer está protegido y no puede
                                modificarse.
                            </p>
                        )}

                        {mode === 'create' && (
                            <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">
                                Los nombres Developer y Administrador están
                                reservados para los roles del sistema.
                            </p>
                        )}
                    </div>
                </div>
            </section>

            {/* Permisos */}
            <section className={sectionClassName}>
                <div className="flex flex-col justify-between gap-3 border-b border-slate-200 p-4 dark:border-slate-800 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-3">
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                            <KeyRound className="size-4" />
                        </div>

                        <div>
                            <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                                Permisos del rol
                            </h2>

                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Selecciona las funciones que podrá utilizar.
                            </p>
                        </div>
                    </div>

                    {canAssignPermissions && (
                        <span className="w-fit rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                            {cantidadSeleccionada} de {totalPermisos}{' '}
                            seleccionados
                        </span>
                    )}
                </div>

                {isProtectedDeveloper ? (
                    <div className="flex items-start gap-3 p-5">
                        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-emerald-700 dark:text-emerald-400" />

                        <div>
                            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                                Rol protegido del sistema
                            </p>

                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                El rol Developer tiene todos los permisos
                                del sistema y no puede modificarse.
                            </p>
                        </div>
                    </div>
                ) : !canAssignPermissions ? (
                    <div className="flex items-start gap-3 p-5">
                        <LockKeyhole className="mt-0.5 size-5 shrink-0 text-amber-600 dark:text-amber-400" />

                        <div>
                            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                                Sin autorización para asignar permisos
                            </p>

                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                {mode === 'create'
                                    ? 'El rol se creará sin permisos asignados. Un usuario autorizado deberá configurarlos posteriormente.'
                                    : 'No tienes autorización para modificar los permisos. Los permisos actuales se conservarán sin cambios.'}
                            </p>
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col gap-4 p-4 sm:p-5">
                        {orderedGroups.map(([module, groupPermissions]) => {
                            const groupName =
                                permissionGroups[module] ?? module;

                            const selectedCount =
                                groupPermissions.filter((permission) =>
                                    data.permissions.includes(
                                        permission.name,
                                    ),
                                ).length;

                            const allSelected =
                                selectedCount === groupPermissions.length;

                            return (
                                <div
                                    key={module}
                                    className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700"
                                >
                                    {/* Encabezado del grupo */}
                                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-950">
                                        <div>
                                            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                                                {groupName}
                                            </h3>

                                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                                {selectedCount} de{' '}
                                                {groupPermissions.length}{' '}
                                                permisos seleccionados
                                            </p>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                toggleGroup(groupPermissions)
                                            }
                                            disabled={processing}
                                            className="inline-flex h-8 items-center justify-center rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-900 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-emerald-800 dark:hover:bg-emerald-950/50 dark:hover:text-emerald-300"
                                        >
                                            {allSelected
                                                ? 'Quitar todos'
                                                : 'Seleccionar todos'}
                                        </button>
                                    </div>

                                    {/* Permisos individuales */}
                                    <div className="grid gap-2 p-3 sm:grid-cols-2 lg:grid-cols-3">
                                        {groupPermissions.map((permission) => {
                                            const selected =
                                                data.permissions.includes(
                                                    permission.name,
                                                );

                                            return (
                                                <label
                                                    key={permission.id}
                                                    className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition ${
                                                        selected
                                                            ? 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-900 dark:bg-emerald-950/30'
                                                            : 'border-transparent hover:border-slate-200 hover:bg-slate-50 dark:hover:border-slate-700 dark:hover:bg-slate-800/50'
                                                    }`}
                                                >
                                                    <input
                                                        type="checkbox"
                                                        checked={selected}
                                                        onChange={() =>
                                                            togglePermission(
                                                                permission.name,
                                                            )
                                                        }
                                                        disabled={processing}
                                                        className="size-4 shrink-0 rounded border-slate-300 accent-emerald-900 dark:border-slate-600"
                                                    />

                                                    <span
                                                        className={`text-sm ${
                                                            selected
                                                                ? 'font-semibold text-emerald-900 dark:text-emerald-300'
                                                                : 'text-slate-600 dark:text-slate-300'
                                                        }`}
                                                    >
                                                        {getActionName(
                                                            permission.name,
                                                        )}
                                                    </span>
                                                </label>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })}

                        {permissions.length === 0 && (
                            <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
                                No existen permisos disponibles en el sistema.
                            </p>
                        )}

                        {errors.permissions && (
                            <p className={errorClassName}>
                                {errors.permissions}
                            </p>
                        )}

                        {Object.entries(errors)
                            .filter(([key]) =>
                                key.startsWith('permissions.'),
                            )
                            .map(([key, message]) => (
                                <p key={key} className={errorClassName}>
                                    {message}
                                </p>
                            ))}
                    </div>
                )}
            </section>

            {/* Información de protección */}
            <div className="flex items-start gap-2 rounded-lg border border-emerald-200/70 bg-emerald-50/50 px-4 py-3 dark:border-emerald-900/50 dark:bg-emerald-950/20">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-emerald-800 dark:text-emerald-400" />

                <p className="text-xs leading-relaxed text-emerald-900/80 dark:text-emerald-300/80">
                    Los roles Developer y Administrador están protegidos.
                    Developer conserva todos los permisos del sistema y
                    Administrador solo puede tener sus permisos modificados
                    por Developer. Los roles personalizados se gestionan
                    conforme a los permisos del usuario.
                </p>
            </div>

            {/* Acciones */}
            <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 dark:border-slate-800 sm:flex-row sm:justify-end">
                <Link
                    href="/roles"
                    className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                    Cancelar
                </Link>

                <button
                    type="submit"
                    disabled={
                        processing ||
                        isProtectedDeveloper ||
                        (mode === 'create' && !data.name.trim())
                    }
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-emerald-900 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-700 dark:hover:bg-emerald-600"
                >
                    {processing ? (
                        <LoaderCircle className="size-4 animate-spin" />
                    ) : (
                        <Save className="size-4" />
                    )}

                    {processing
                        ? 'Guardando...'
                        : mode === 'create'
                          ? 'Crear rol'
                          : 'Guardar cambios'}
                </button>
            </div>
        </form>
    );
}
