
import { Head } from '@inertiajs/react';
import { Pencil, ShieldCheck, UserRound } from 'lucide-react';

import AppLayout from '@/layouts/app-layout';
import { index } from '@/routes/difuntos';

import Form from './Form';
import type { BreadcrumbItem } from '@/types';

type Difunto = {
    id: number;
    nombres: string;
    apellidos: string | null;
    fecha_nacimiento: string | null;
    fecha_fallecimiento: string | null;
    observaciones: string | null;
};

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Difuntos',
        href: index().url,
    },
    {
        title: 'Editar registro',
        href: '#',
    },
];

export default function Edit({ difunto }: { difunto: Difunto }) {
    return (
        <>
            <Head title="Editar difunto" />

            <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-4 sm:p-6">
                {/* Encabezado */}
                <div className="flex items-start gap-3">
                    <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-950 text-white shadow-sm dark:bg-emerald-900">
                        <Pencil className="size-6" />
                    </div>

                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                            <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                                Editar difunto
                            </h1>

                            <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-800 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300">
                                Edición
                            </span>
                        </div>

                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            Modificación de la información registrada del
                            difunto.
                        </p>
                    </div>
                </div>

                {/* Identificación del registro */}
                <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        <UserRound className="size-5" />
                    </div>

                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-slate-800 dark:text-slate-100">
                            {difunto.nombres} {difunto.apellidos}
                        </p>

                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            Registro #{difunto.id}
                        </p>
                    </div>
                </div>

                {/* Formulario */}
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:p-7">
                    <div className="mb-6 border-b border-slate-100 pb-5 dark:border-slate-800">
                        <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">
                            Información del registro
                        </h2>

                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            Actualice los datos que correspondan y guarde los
                            cambios.
                        </p>
                    </div>

                    <Form difunto={difunto} editando />
                </div>

                {/* Pie institucional */}
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <ShieldCheck className="size-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
                    <span>
                        La modificación de registros está sujeta a los
                        permisos asignados al usuario · GAMV
                    </span>
                </div>
            </div>
        </>
    );
}
