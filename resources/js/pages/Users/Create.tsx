
import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { UserPlus } from 'lucide-react';

import Form, { type RoleOption } from './Form';

interface Props {
    roles: RoleOption[];
}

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
        title: 'Nuevo usuario',
        href: '/usuarios/create',
    },
];

export default function Create({ roles }: Props) {
    return (
        <>
            <Head title="Crear usuario" />

            <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-4 md:p-6">
                {/* Encabezado */}
                <section className="overflow-hidden rounded-2xl border border-emerald-900/20 bg-white shadow-sm dark:border-emerald-900/50 dark:bg-slate-900">
                    <div className="flex items-center gap-4 bg-emerald-950 p-5 text-white sm:p-6">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10">
                            <UserPlus className="h-6 w-6 text-emerald-100" />
                        </div>

                        <div>
                            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-200">
                                Administración del sistema
                            </p>

                            <h1 className="mt-1 text-xl font-bold tracking-tight sm:text-2xl">
                                Crear usuario
                            </h1>

                            <p className="mt-1 text-sm text-emerald-100/80">
                                Registre una nueva cuenta y asigne su rol institucional.
                            </p>
                        </div>
                    </div>

                    <div className="border-t border-slate-200 bg-slate-50 px-5 py-3 dark:border-slate-800 dark:bg-slate-950/60">
                        <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                            Los campos marcados con <span className="font-bold text-red-500">*</span> son obligatorios. El usuario recibirá una cuenta activa con los permisos correspondientes al rol seleccionado.
                        </p>
                    </div>
                </section>

                <Form mode="create" roles={roles} />
            </div>
        </>
    );
}
