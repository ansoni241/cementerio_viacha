
import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { Pencil } from 'lucide-react';

import Form, {
    type RoleOption,
    type UsuarioForm,
} from './Form';

interface Props {
    usuario: UsuarioForm;
    roles: RoleOption[];
    permisos: {
        es_developer: boolean;
        puede_cambiar_rol: boolean;
    };
}

export default function Edit({
    usuario,
    roles,
    permisos,
}: Props) {
    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: 'Administración',
            href: '#',
        },
        {
            title: 'Usuarios',
            href: '/usuarios',
        },
        {
            title: 'Editar usuario',
            href: `/usuarios/${usuario.id}/edit`,
        },
    ];

    return (
        < >
            <Head title={`Editar usuario ${usuario.name}`} />

            <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-4 md:p-6">
                {/* Encabezado */}
                <section className="overflow-hidden rounded-2xl border border-emerald-900/20 bg-white shadow-sm dark:border-emerald-900/50 dark:bg-slate-900">
                    <div className="flex items-center gap-4 bg-emerald-950 p-5 text-white sm:p-6">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10">
                            <Pencil className="h-5 w-5 text-emerald-100" />
                        </div>

                        <div className="min-w-0">
                            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-200">
                                Administración del sistema
                            </p>

                            <h1 className="mt-1 text-xl font-bold tracking-tight sm:text-2xl">
                                Editar usuario
                            </h1>

                            <p className="mt-1 text-sm text-emerald-100/80">
                                Actualice los datos y la asignación de rol de la cuenta.
                            </p>
                        </div>
                    </div>

                    <div className="grid gap-3 border-t border-slate-200 bg-slate-50 px-5 py-4 dark:border-slate-800 dark:bg-slate-950/60 sm:grid-cols-2">
                        <div>
                            <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                Usuario
                            </p>

                            <p className="mt-1 break-words text-sm font-semibold text-slate-900 dark:text-slate-100">
                                {usuario.name} {usuario.apellido ?? ''}
                            </p>
                        </div>

                        <div>
                            <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                Estado de la cuenta
                            </p>

                            <p className="mt-1 text-sm font-semibold capitalize text-slate-900 dark:text-slate-100">
                                {usuario.estado}
                            </p>
                        </div>
                    </div>
                </section>

                <Form
                    mode="edit"
                    usuario={usuario}
                    roles={roles}
                    puedeCambiarRol={permisos.puede_cambiar_rol}
                />
            </div>
        </>
    );
}
