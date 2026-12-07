
import { Head } from '@inertiajs/react';
import { FilePlus2, Layers3, ShieldCheck } from 'lucide-react';

import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

import TipoServicioForm from './Form';

type Props = {
    categorias: Record<string, string>;
};

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Tipos de servicios',
        href: '/tipo-servicios',
    },
    {
        title: 'Registrar servicio',
        href: '/tipo-servicios/create',
    },
];

export default function Create({ categorias }: Props) {
    return (
        <>
            <Head title="Registrar tipo de servicio" />

            <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-4 sm:p-6">
                {/* Encabezado */}
                <div className="flex items-start gap-3">
                    <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-950 text-white shadow-sm dark:bg-emerald-900">
                        <FilePlus2 className="size-6" />
                    </div>

                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                                Registrar tipo de servicio
                            </h1>

                            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                                Configuración
                            </span>
                        </div>

                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            Registra un nuevo tipo de servicio para el
                            Cementerio General de Viacha.
                        </p>
                    </div>
                </div>

                {/* Información */}
                <div className="flex items-start gap-3 rounded-xl border border-emerald-200/70 bg-emerald-50/50 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/20">
                    <Layers3 className="mt-0.5 size-5 shrink-0 text-emerald-800 dark:text-emerald-400" />

                    <div>
                        <h2 className="text-sm font-semibold text-emerald-950 dark:text-emerald-200">
                            Configuración de un nuevo servicio
                        </h2>

                        <p className="mt-1 text-sm leading-relaxed text-emerald-900/80 dark:text-emerald-300/80">
                            Define la identificación, categoría y
                            características operativas del servicio. Estos
                            datos determinarán cómo se utilizará en las
                            operaciones del cementerio.
                        </p>
                    </div>
                </div>

                {/* Formulario */}
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:p-7">
                    <div className="mb-6 border-b border-slate-100 pb-5 dark:border-slate-800">
                        <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">
                            Información del nuevo servicio
                        </h2>

                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            Complete los campos correspondientes. Los
                            identificados con asterisco son obligatorios.
                        </p>
                    </div>

                    <TipoServicioForm
                        mode="create"
                        categorias={categorias}
                    />
                </div>

                {/* Pie institucional */}
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <ShieldCheck className="size-4 shrink-0 text-emerald-700 dark:text-emerald-400" />

                    <span>
                        Configuración administrativa institucional · GAMV
                    </span>
                </div>
            </div>
        </>
    );
}
