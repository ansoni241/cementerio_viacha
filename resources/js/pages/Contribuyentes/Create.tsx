
import { Head } from '@inertiajs/react';
import {
    FilePlus2,
    ShieldCheck,
} from 'lucide-react';

import AppLayout from '@/layouts/app-layout';
import Form from './Form';

import { index, create } from '@/routes/contribuyentes';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Contribuyentes',
        href: index().url,
    },
    {
        title: 'Nuevo registro',
        href: create().url,
    },
];

export default function Create() {
    return (
        <>
            <Head title="Registrar contribuyente" />

            <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-4 sm:p-6">
                <div className="flex items-start gap-3">
                    <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-950 text-white shadow-sm dark:bg-emerald-900">
                        <FilePlus2 className="size-6" />
                    </div>

                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                                Registrar contribuyente
                            </h1>

                            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                                Nuevo registro
                            </span>
                        </div>

                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            Registra la información personal y de contacto
                            del titular del Cementerio General de Viacha.
                        </p>
                    </div>
                </div>

                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-50 px-5 py-3.5 dark:border-slate-800 dark:bg-slate-950/60">
                        <ShieldCheck className="size-4 text-emerald-800 dark:text-emerald-400" />
                        <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                            Formulario de registro institucional
                        </p>
                    </div>

                    <div className="p-4 sm:p-6">
                        <Form />
                    </div>
                </div>

                <p className="text-center text-[11px] text-slate-400 dark:text-slate-500">
                    Gobierno Autónomo Municipal de Viacha · Cementerio General
                </p>
            </div>
        </>
    );
}
