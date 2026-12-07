import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    CalendarDays,
    Plus,
} from 'lucide-react';

import ReglaVigenciaForm from './Form';

interface Servicio {
    id: number;
    codigo: string;
    nombre: string;
    categoria: string;
}

interface Props {
    servicios: Servicio[];
    unidades: Record<string, string>;
}

export default function Create({ servicios, unidades }: Props) {
    return (
        <>
            <Head title="Registrar regla de vigencia" />

            <div className="flex flex-col gap-6 p-4 sm:p-6">
                {/* Encabezado */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex items-start gap-3">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-950 text-white shadow-sm dark:bg-emerald-900">
                            <CalendarDays className="size-6" />
                        </div>

                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                                    Nueva regla de vigencia
                                </h1>

                                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                                    Configuración
                                </span>
                            </div>

                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                Define la duración y las condiciones de
                                renovación de un servicio del Cementerio
                                General de Viacha.
                            </p>
                        </div>
                    </div>

                    <Link
                        href="/reglas-vigencia"
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                        <ArrowLeft className="size-4" />
                        Volver al listado
                    </Link>
                </div>

                {/* Aviso cuando no existen servicios disponibles */}
                {servicios.length === 0 && (
                    <div className="overflow-hidden rounded-xl border border-amber-200 bg-amber-50/70 shadow-sm dark:border-amber-900/60 dark:bg-amber-950/20">
                        <div className="flex items-start gap-3 p-4">
                            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
                                <Plus className="size-4" />
                            </div>

                            <div>
                                <h2 className="text-sm font-semibold text-amber-900 dark:text-amber-300">
                                    No hay servicios disponibles
                                </h2>

                                <p className="mt-1 text-sm text-amber-900/80 dark:text-amber-200/80">
                                    No existen tipos de servicio activos que
                                    generen vigencia y que todavía no tengan
                                    una regla configurada.
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Formulario */}
                <ReglaVigenciaForm
                    servicios={servicios}
                    unidades={unidades}
                />
            </div>
        </>
    );
}
