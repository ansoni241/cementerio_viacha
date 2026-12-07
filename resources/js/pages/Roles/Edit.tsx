import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    KeyRound,
    Pencil,
    ShieldCheck,
} from 'lucide-react';

import RoleForm from './Form';

interface Permission {
    id: number;
    name: string;
}

interface Role {
    id: number;
    name: string;
    permissions: Permission[];
}

interface EditProps {
    role: Role;
    permissions: Permission[];
    isDeveloper: boolean;
}

export default function Edit({
    role,
    permissions,
    isDeveloper,
}: EditProps) {
    const isAdministrator = role.name === 'Administrador';

    return (
        <>
            <Head title={`Editar rol: ${role.name}`} />

            <div className="flex flex-col gap-6 p-4 sm:p-6">
                {/* Encabezado */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex items-start gap-3">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-950 text-white shadow-sm dark:bg-emerald-900">
                            <Pencil className="size-6" />
                        </div>

                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                                    Editar rol
                                </h1>

                                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                                    Administración
                                </span>
                            </div>

                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                Modifica la configuración del rol{' '}
                                <span className="font-semibold text-slate-700 dark:text-slate-200">
                                    {role.name}
                                </span>
                                .
                            </p>
                        </div>
                    </div>

                    <Link
                        href="/roles"
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                        <ArrowLeft className="size-4" />
                        Volver a roles
                    </Link>
                </div>

                {/* Identificación del rol */}
                <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
                        <div className="flex items-center gap-3">
                            <div
                                className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${
                                    isAdministrator
                                        ? 'bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                                        : 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                }`}
                            >
                                {isAdministrator ? (
                                    <ShieldCheck className="size-4" />
                                ) : (
                                    <KeyRound className="size-4" />
                                )}
                            </div>

                            <div>
                                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                    Identificación del rol
                                </p>

                                <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                                    {role.name}
                                </p>
                            </div>
                        </div>

                        {isAdministrator ? (
                            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 dark:border-amber-900 dark:bg-amber-950/60 dark:text-amber-300">
                                <ShieldCheck className="size-3.5" />
                                Rol protegido
                            </span>
                        ) : (
                            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                Rol personalizado
                            </span>
                        )}
                    </div>

                    <div className="grid gap-4 border-t border-slate-200 px-4 py-3 sm:grid-cols-2 dark:border-slate-800">
                        <div>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Identificador
                            </p>

                            <p className="mt-1 text-sm font-semibold text-slate-800 dark:text-slate-100">
                                ROL-{String(role.id).padStart(5, '0')}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Permisos actualmente asignados
                            </p>

                            <p className="mt-1 text-sm font-semibold text-slate-800 dark:text-slate-100">
                                {role.permissions.length}
                            </p>
                        </div>
                    </div>
                </section>

                {/* Formulario */}
                <RoleForm
                    mode="edit"
                    role={role}
                    permissions={permissions}
                    isDeveloper={isDeveloper}
                />
            </div>
        </>
    );
}
