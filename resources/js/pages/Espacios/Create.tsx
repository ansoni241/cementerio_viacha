
import { Head, Link } from '@inertiajs/react';
import {
    FilePlus2,
    MapPin,
    ShieldCheck,
} from 'lucide-react';

import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

import EspacioForm from './Form';

type Sector = {
    id: number;
    codigo: string;
    nombre: string;
};

interface CreateProps {
    sectores: Sector[];
    estados: string[];
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Espacios',
        href: '/espacios',
    },
    {
        title: 'Registrar espacio',
        href: '/espacios/create',
    },
];

export default function Create({ sectores, estados }: CreateProps) {
    return (
        <>
            <Head title="Registrar espacio" />

            <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-4 sm:p-6">
                {/* Encabezado */}
                <div className="flex items-start gap-3">
                    <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-950 text-white shadow-sm dark:bg-emerald-900">
                        <FilePlus2 className="size-6" />
                    </div>

                    <div>
                        <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                            Registrar espacio
                        </h1>

                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            Registra un nuevo espacio y asígnalo a un sector
                            del Cementerio General de Viacha.
                        </p>
                    </div>
                </div>

                {/* Información */}
                <div className="flex items-start gap-3 rounded-xl border border-emerald-200/70 bg-emerald-50/50 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/20">
                    <MapPin className="mt-0.5 size-5 shrink-0 text-emerald-800 dark:text-emerald-400" />

                    <div>
                        <p className="text-sm font-semibold text-emerald-950 dark:text-emerald-200">
                            Registro de un nuevo espacio
                        </p>

                        <p className="mt-1 text-sm leading-relaxed text-emerald-900/80 dark:text-emerald-300/80">
                            Selecciona el sector al que pertenece el espacio
                            y completa sus datos de identificación, ubicación
                            física y estado.
                        </p>
                    </div>
                </div>

                {/* Formulario o aviso */}
                {sectores.length > 0 ? (
                    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:p-7">
                        <div className="mb-6 border-b border-slate-100 pb-5 dark:border-slate-800">
                            <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">
                                Información del nuevo espacio
                            </h2>

                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                Complete los datos correspondientes para
                                registrar el espacio.
                            </p>
                        </div>

                        <EspacioForm
                            mode="create"
                            sectores={sectores}
                            estados={estados}
                        />
                    </div>
                ) : (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 dark:border-amber-900/60 dark:bg-amber-950/30">
                        <h2 className="text-sm font-bold text-amber-900 dark:text-amber-300">
                            No hay sectores disponibles
                        </h2>

                        <p className="mt-1 text-sm leading-relaxed text-amber-800 dark:text-amber-400">
                            Para registrar un espacio primero debes contar
                            con al menos un sector activo en el cementerio.
                        </p>

                        <Link
                            href="/sectores/create"
                            className="mt-4 inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-emerald-900 px-4 text-xs font-semibold text-white transition hover:bg-emerald-800 dark:bg-emerald-700 dark:hover:bg-emerald-600"
                        >
                            <FilePlus2 className="size-4" />
                            Registrar sector
                        </Link>
                    </div>
                )}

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
