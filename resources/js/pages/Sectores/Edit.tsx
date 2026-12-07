
import { Head } from '@inertiajs/react';
import {
    Building2,
    Pencil,
    ShieldCheck,
} from 'lucide-react';

import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

import SectorForm from './Form';

interface Sector {
    id: number;
    codigo: string;
    nombre: string;
    descripcion: string | null;
    activo: boolean;
}

interface EditProps {
    sector: Sector;
}

export default function Edit({ sector }: EditProps) {
    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: 'Sectores',
            href: '/sectores',
        },
        {
            title: 'Editar sector',
            href: `/sectores/${sector.id}/edit`,
        },
    ];

    return (
        <>
            <Head title={`Editar sector ${sector.codigo}`} />

            <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-4 sm:p-6">
                {/* Encabezado */}
                <div className="flex items-start gap-3">
                    <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-950 text-white shadow-sm dark:bg-emerald-900">
                        <Pencil className="size-6" />
                    </div>

                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                            <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                                Editar sector
                            </h1>

                            <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-800 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300">
                                Edición
                            </span>
                        </div>

                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            Modificación de la información del sector del
                            Cementerio General de Viacha.
                        </p>
                    </div>
                </div>

                {/* Identificación del sector */}
                <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center">
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        <Building2 className="size-5" />
                    </div>

                    <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                            Sector seleccionado
                        </p>

                        <p className="mt-0.5 truncate text-sm font-bold text-slate-800 dark:text-slate-100">
                            {sector.nombre}
                        </p>

                        <p className="mt-0.5 font-mono text-xs text-slate-500 dark:text-slate-400">
                            Código: {sector.codigo} · Registro #{sector.id}
                        </p>
                    </div>

                    <div className="sm:ml-auto">
                        {sector.activo ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                                <span className="size-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                                Activo
                            </span>
                        ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                <span className="size-1.5 rounded-full bg-slate-500" />
                                Inactivo
                            </span>
                        )}
                    </div>
                </div>

                {/* Formulario */}
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:p-7">
                    <div className="mb-6 border-b border-slate-100 pb-5 dark:border-slate-800">
                        <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">
                            Información del sector
                        </h2>

                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            Actualice los datos que correspondan y guarde los
                            cambios.
                        </p>
                    </div>

                    <SectorForm mode="edit" sector={sector} />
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
