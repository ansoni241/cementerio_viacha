
import { Head } from '@inertiajs/react';
import {
    Building2,
    MapPin,
    Pencil,
    ShieldCheck,
} from 'lucide-react';

import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

import EspacioForm from './Form';

type Sector = {
    id: number;
    codigo: string;
    nombre: string;
    activo?: boolean;
};

type Espacio = {
    id: number;
    sector_id: number;
    codigo: string;
    tipo_espacio: string;
    fila: string | null;
    numero: string | null;
    estado: string;
    observaciones: string | null;
    sector: Sector | null;
};

interface EditProps {
    espacio: Espacio;
    sectores: Sector[];
    estados: string[];
}

const nombresEstados: Record<string, string> = {
    disponible: 'Disponible',
    reservado: 'Reservado',
    ocupado: 'Ocupado',
    en_revision: 'En revisión',
};

const estilosEstados: Record<string, string> = {
    disponible:
        'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
    reservado:
        'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300',
    ocupado:
        'border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300',
    en_revision:
        'border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
};

export default function Edit({
    espacio,
    sectores,
    estados,
}: EditProps) {
    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: 'Espacios',
            href: '/espacios',
        },
        {
            title: 'Editar espacio',
            href: `/espacios/${espacio.id}/edit`,
        },
    ];

    const nombreEstado =
        nombresEstados[espacio.estado] ?? espacio.estado;

    const estiloEstado =
        estilosEstados[espacio.estado] ??
        'border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300';

    const ubicacion = [
        espacio.fila ? `Fila ${espacio.fila}` : null,
        espacio.numero ? `N.º ${espacio.numero}` : null,
    ]
        .filter(Boolean)
        .join(' · ');

    return (
        <>
            <Head title={`Editar espacio ${espacio.codigo}`} />

            <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-4 sm:p-6">
                {/* Encabezado */}
                <div className="flex items-start gap-3">
                    <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-950 text-white shadow-sm dark:bg-emerald-900">
                        <Pencil className="size-6" />
                    </div>

                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                            <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                                Editar espacio
                            </h1>

                            <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-800 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300">
                                Edición
                            </span>
                        </div>

                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            Modificación de la información del espacio del
                            Cementerio General de Viacha.
                        </p>
                    </div>
                </div>

                {/* Identificación actual */}
                <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between md:p-5">
                        <div className="flex min-w-0 items-center gap-3">
                            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                                <Building2 className="size-5" />
                            </div>

                            <div className="min-w-0">
                                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                    Código del espacio
                                </p>

                                <p className="mt-0.5 truncate font-mono text-lg font-bold text-slate-900 dark:text-white">
                                    {espacio.codigo}
                                </p>

                                <p className="mt-0.5 text-xs text-slate-400">
                                    Registro #{espacio.id}
                                </p>
                            </div>
                        </div>

                        <div className="sm:ml-auto">
                            <span
                                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${estiloEstado}`}
                            >
                                <span className="size-1.5 rounded-full bg-current" />
                                {nombreEstado}
                            </span>
                        </div>
                    </div>

                    <div className="grid gap-4 border-t border-slate-200 bg-slate-50/70 px-4 py-4 dark:border-slate-800 dark:bg-slate-950/40 sm:grid-cols-3 md:px-5">
                        {/* Sector */}
                        <div>
                            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                Sector actual
                            </p>

                            <p className="mt-1 text-sm font-semibold text-slate-800 dark:text-slate-100">
                                {espacio.sector?.nombre ?? 'Sin sector'}
                            </p>

                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                {espacio.sector?.codigo ?? '—'}
                            </p>
                        </div>

                        {/* Tipo */}
                        <div>
                            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                Tipo de espacio
                            </p>

                            <p className="mt-1 text-sm font-semibold text-slate-800 dark:text-slate-100">
                                {espacio.tipo_espacio}
                            </p>
                        </div>

                        {/* Ubicación */}
                        <div>
                            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                Ubicación física
                            </p>

                            <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-slate-800 dark:text-slate-100">
                                <MapPin className="size-3.5 shrink-0 text-emerald-700 dark:text-emerald-400" />
                                {ubicacion || 'Sin ubicación'}
                            </p>
                        </div>
                    </div>
                </section>

                {/* Formulario */}
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:p-7">
                    <div className="mb-6 border-b border-slate-100 pb-5 dark:border-slate-800">
                        <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">
                            Información del espacio
                        </h2>

                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            Actualice los datos que correspondan y guarde
                            los cambios.
                        </p>
                    </div>

                    <EspacioForm
                        mode="edit"
                        espacio={espacio}
                        sectores={sectores}
                        estados={estados}
                    />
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
