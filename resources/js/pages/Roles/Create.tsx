import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    Plus,
    UsersRound,
} from 'lucide-react';

import RoleForm from './Form';

interface Permission {
    id: number;
    name: string;
}

interface CreateProps {
    permissions: Permission[];
    isDeveloper: boolean;
}

export default function Create({
    permissions,
    isDeveloper,
}: CreateProps) {
    return (
        <>
            <Head title="Crear rol" />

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
                                    Crear nuevo rol
                                </h1>

                                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                                    Administración
                                </span>
                            </div>

                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                Registra un rol y configura las funciones
                                y permisos que tendrá dentro del sistema.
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

                {/* Formulario */}
                <RoleForm
                    mode="create"
                    permissions={permissions}
                    isDeveloper={isDeveloper}
                />
            </div>
        </>
    );
}
