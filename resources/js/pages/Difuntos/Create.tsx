
import { Head } from '@inertiajs/react';
import { FilePlus2, ShieldCheck } from 'lucide-react';

import AppLayout from '@/layouts/app-layout';
import { index, create } from '@/routes/difuntos';

import Form from './Form';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Difuntos',
        href: index().url,
    },
    {
        title: 'Registrar difunto',
        href: create().url,
    },
];

export default function Create() {
    return (
        <>
            <Head title="Registrar difunto" />

            <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-4 sm:p-6">
                {/* Encabezado */}
                <div className="flex items-start gap-3">
                    <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-950 text-white shadow-sm dark:bg-emerald-900">
                        <FilePlus2 className="size-6" />
                    </div>

                    <div>
                        <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                            Registrar difunto
                        </h1>

                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            Registro de los datos personales de una persona
                            fallecida en el Cementerio General de Viacha.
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
                            Complete los campos correspondientes. Los campos
                            marcados con asterisco son obligatorios.
                        </p>
                    </div>

                    <Form />
                </div>

                {/* Pie institucional */}
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <ShieldCheck className="size-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
                    <span>
                        Registro administrativo institucional · GAMV
                    </span>
                </div>
            </div>
        </>
    );
}
