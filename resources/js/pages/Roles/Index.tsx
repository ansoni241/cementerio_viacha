import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    KeyRound,
    Pencil,
    Plus,
    Shield,
    ShieldCheck,
    Trash2,
    UsersRound,
    UserRoundCog,
    LockKeyhole,
} from 'lucide-react';

import {
    BadgeCheck,
    FileText,
} from 'lucide-react';

interface Permission {
    id: number;
    name: string;
}

interface Role {
    id: number;
    name: string;
    guard_name: string;
    permissions_count: number;
    permissions: Permission[];
}

interface AuthProps {
    permissions?: string[];
    roles?: string[];
}

interface Props {
    roles: Role[];
    isDeveloper: boolean;
}

function esRolProtegido(nombre: string): boolean {
    return ['Developer', 'Administrador'].includes(nombre);
}

function TipoRolBadge({ nombre }: { nombre: string }) {
    if (nombre === 'Developer') {
        return (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                <ShieldCheck className="size-3.5" />
                Developer protegido
            </span>
        );
    }

    if (nombre === 'Administrador') {
        return (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 dark:border-amber-900 dark:bg-amber-950/60 dark:text-amber-300">
                <LockKeyhole className="size-3.5" />
                Administrador protegido
            </span>
        );
    }

    return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
            <Shield className="size-3.5" />
            Personalizado
        </span>
    );
}

export default function Index({ roles, isDeveloper: developerProp }: Props) {
    const page = usePage().props as unknown as {
        auth?: AuthProps;
    };

    const permissions = page.auth?.permissions ?? [];
    const authRoles = page.auth?.roles ?? [];

    const isDeveloper =
        developerProp || authRoles.includes('Developer');

    const canCreate =
        isDeveloper || permissions.includes('roles.create');

    const canEdit =
        isDeveloper || permissions.includes('roles.edit');

    const canDelete =
        isDeveloper || permissions.includes('roles.delete');

    const indicadores = [
        {
            titulo: 'Total de roles',
            valor: roles.length,
            descripcion: 'Roles registrados en el sistema',
            icono: UsersRound,
            color: 'text-emerald-800 dark:text-emerald-300',
            fondo: 'bg-emerald-50 dark:bg-emerald-950',
        },
        {
            titulo: 'Roles protegidos',
            valor: roles.filter((role) =>
                esRolProtegido(role.name),
            ).length,
            descripcion: 'Roles principales del sistema',
            icono: ShieldCheck,
            color: 'text-amber-700 dark:text-amber-300',
            fondo: 'bg-amber-50 dark:bg-amber-950',
        },
        {
            titulo: 'Roles personalizados',
            valor: roles.filter(
                (role) => !esRolProtegido(role.name),
            ).length,
            descripcion: 'Roles creados para la institución',
            icono: UserRoundCog,
            color: 'text-blue-700 dark:text-blue-300',
            fondo: 'bg-blue-50 dark:bg-blue-950',
        },
    ];

    function handleDelete(role: Role) {
        if (esRolProtegido(role.name)) {
            return;
        }

        const confirmado = window.confirm(
            `¿Estás seguro de eliminar el rol "${role.name}"?\n\nEsta acción eliminará la asignación del rol a los usuarios correspondientes. El rol no podrá recuperarse.`,
        );

        if (!confirmado) {
            return;
        }

        router.delete(`/roles/${role.id}`, {
            preserveScroll: true,
        });
    }

    return (
        <>
            <Head title="Gestión de roles" />

            <div className="flex flex-col gap-6 p-4 sm:p-6">
                {/* Encabezado */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex items-start gap-3">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-950 text-white shadow-sm dark:bg-emerald-900">
                            <UsersRound className="size-6" />
                        </div>

                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                                    Gestión de roles
                                </h1>

                                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                                    Administración
                                </span>
                            </div>

                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                Administra los roles y sus permisos de acceso
                                dentro del sistema del Cementerio General
                                de Viacha.
                            </p>
                        </div>
                    </div>

                    {canCreate && (
                        <Link
                            href="/roles/create"
                            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-emerald-900 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 dark:bg-emerald-700 dark:hover:bg-emerald-600"
                        >
                            <Plus className="size-4" />
                            Nuevo rol
                        </Link>
                    )}
                </div>

                {/* Indicadores */}
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {indicadores.map((item) => {
                        const Icono = item.icono;

                        return (
                            <div
                                key={item.titulo}
                                className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                            >
                                <div>
                                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                        {item.titulo}
                                    </p>

                                    <p className="mt-2 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                                        {item.valor.toLocaleString('es-BO')}
                                    </p>

                                    <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                                        {item.descripcion}
                                    </p>
                                </div>

                                <div
                                    className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${item.fondo} ${item.color}`}
                                >
                                    <Icono className="size-5" />
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Listado */}
                <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex flex-col justify-between gap-2 border-b border-slate-200 p-4 dark:border-slate-800 sm:flex-row sm:items-center">
                        <div>
                            <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                                Roles registrados
                            </h2>

                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                Consulta los roles, permisos asignados y
                                restricciones de administración.
                            </p>
                        </div>

                        <span className="w-fit rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            {roles.length.toLocaleString('es-BO')} registros
                        </span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1050px] text-left text-sm">
                            <thead className="bg-slate-50 dark:bg-slate-950/70">
                                <tr className="border-b border-slate-200 dark:border-slate-800">
                                    <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Rol
                                    </th>

                                    <th className="px-5 py-3.5 text-center text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Permisos asignados
                                    </th>

                                    <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Clasificación
                                    </th>

                                    <th className="px-5 py-3.5 text-right text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Acciones
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {roles.length > 0 ? (
                                    roles.map((role) => {
                                        const protegido = esRolProtegido(
                                            role.name,
                                        );

                                        const canEditThisRole =
                                            canEdit &&
                                            role.name !== 'Developer' &&
                                            (
                                                role.name !== 'Administrador' ||
                                                isDeveloper
                                            );

                                        const canDeleteThisRole =
                                            canDelete && !protegido;

                                        const permisos =
                                            role.permissions ?? [];

                                        return (
                                            <tr
                                                key={role.id}
                                                className="transition-colors hover:bg-emerald-50/40 dark:hover:bg-emerald-950/20"
                                            >
                                                {/* Rol */}
                                                <td className="px-5 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div
                                                            className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${
                                                                role.name === 'Developer'
                                                                    ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                                                    : role.name === 'Administrador'
                                                                      ? 'bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                                                                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                                                            }`}
                                                        >
                                                            {protegido ? (
                                                                <ShieldCheck className="size-4" />
                                                            ) : (
                                                                <Shield className="size-4" />
                                                            )}
                                                        </div>

                                                        <div className="min-w-0">
                                                            <p className="font-semibold text-slate-800 dark:text-slate-100">
                                                                {role.name}
                                                            </p>

                                                            <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">
                                                                Guard:{' '}
                                                                {role.guard_name}
                                                            </p>

                                                            <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">
                                                                Registro #{role.id}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* Permisos */}
                                                <td className="px-5 py-4 text-center">
                                                    <div className="flex flex-col items-center gap-2">
                                                        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                                                            <KeyRound className="size-3.5" />
                                                            {role.permissions_count}
                                                        </span>

                                                        {permisos.length > 0 ? (
                                                            <p className="max-w-[270px] truncate text-xs text-slate-400 dark:text-slate-500">
                                                                {permisos
                                                                    .slice(0, 3)
                                                                    .map((permission) =>
                                                                        permission.name,
                                                                    )
                                                                    .join(' · ')}
                                                                {permisos.length > 3
                                                                    ? ` · +${permisos.length - 3} más`
                                                                    : ''}
                                                            </p>
                                                        ) : (
                                                            <p className="text-xs text-slate-400 dark:text-slate-500">
                                                                Sin permisos asignados
                                                            </p>
                                                        )}
                                                    </div>
                                                </td>

                                                {/* Clasificación */}
                                                <td className="px-5 py-4">
                                                    <div className="flex flex-col items-start gap-2">
                                                        <TipoRolBadge
                                                            nombre={role.name}
                                                        />

                                                        {role.name === 'Developer' && (
                                                            <span className="text-xs text-slate-400 dark:text-slate-500">
                                                                Usuario único del sistema
                                                            </span>
                                                        )}

                                                        {role.name === 'Administrador' && (
                                                            <span className="text-xs text-slate-400 dark:text-slate-500">
                                                                Gestión restringida a Developer
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>

                                                {/* Acciones */}
                                                <td className="px-5 py-4">
                                                    <div className="flex items-center justify-end gap-2">
                                                        {canEditThisRole && (
                                                            <Link
                                                                href={`/roles/${role.id}/edit`}
                                                                title="Editar rol"
                                                                aria-label={`Editar rol ${role.name}`}
                                                                className="inline-flex size-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-900 dark:border-slate-700 dark:text-slate-300 dark:hover:border-emerald-800 dark:hover:bg-emerald-950/50 dark:hover:text-emerald-300"
                                                            >
                                                                <Pencil className="size-3.5" />
                                                            </Link>
                                                        )}

                                                        {canDeleteThisRole && (
                                                            <button
                                                                type="button"
                                                                title="Eliminar rol"
                                                                aria-label={`Eliminar rol ${role.name}`}
                                                                onClick={() =>
                                                                    handleDelete(
                                                                        role,
                                                                    )
                                                                }
                                                                className="inline-flex size-8 items-center justify-center rounded-lg border border-red-200 text-red-700 transition hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/40"
                                                            >
                                                                <Trash2 className="size-3.5" />
                                                            </button>
                                                        )}

                                                        {protegido && (
                                                            <span className="text-xs text-slate-400 dark:text-slate-500">
                                                                Rol del sistema
                                                            </span>
                                                        )}

                                                        {!protegido &&
                                                            !canEditThisRole &&
                                                            !canDeleteThisRole && (
                                                                <span className="text-xs text-slate-400 dark:text-slate-500">
                                                                    Sin acciones disponibles
                                                                </span>
                                                            )}

                                                        {role.name === 'Administrador' &&
                                                            !isDeveloper &&
                                                            canEdit && (
                                                                <span className="text-xs text-amber-700 dark:text-amber-400">
                                                                    Solo Developer puede editar
                                                                </span>
                                                            )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={4}
                                            className="px-5 py-16 text-center"
                                        >
                                            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                                                <UsersRound className="size-6" />
                                            </div>

                                            <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
                                                No existen roles registrados
                                            </p>

                                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                                Todavía no se han registrado
                                                roles en el sistema.
                                            </p>

                                            {canCreate && (
                                                <Link
                                                    href="/roles/create"
                                                    className="mt-4 inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-emerald-900 px-4 text-xs font-semibold text-white transition hover:bg-emerald-800 dark:bg-emerald-700 dark:hover:bg-emerald-600"
                                                >
                                                    <Plus className="size-4" />
                                                    Registrar primer rol
                                                </Link>
                                            )}
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="border-t border-slate-200 px-4 py-3 dark:border-slate-800">
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Mostrando{' '}
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                                {roles.length}
                            </span>{' '}
                            {roles.length === 1 ? 'rol' : 'roles'} registrados.
                        </p>
                    </div>
                </section>

                {/* Nota institucional */}
                <div className="flex items-start gap-2 rounded-lg border border-emerald-200/70 bg-emerald-50/50 px-4 py-3 dark:border-emerald-900/50 dark:bg-emerald-950/20">
                    <ShieldCheck className="mt-0.5 size-4 shrink-0 text-emerald-800 dark:text-emerald-400" />

                    <p className="text-xs leading-relaxed text-emerald-900/80 dark:text-emerald-300/80">
                        Los roles Developer y Administrador están protegidos
                        por el sistema. Developer es el único rol que no puede
                        modificarse ni eliminarse. Solo Developer puede
                        modificar los permisos del rol Administrador. Los
                        roles personalizados se administran según los
                        permisos asignados al usuario.
                    </p>
                </div>
            </div>
        </>
    );
}
