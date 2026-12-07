import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    CalendarDays,
    Clock3,
    Pencil,
} from 'lucide-react';

import ReglaVigenciaForm from './Form';

interface Servicio {
    id: number;
    codigo: string;
    nombre: string;
    categoria: string;
}

interface Regla {
    id: number;
    tipo_servicio_id: number;
    duracion_valor: number;
    duracion_unidad: string;
    requiere_renovacion: boolean;
    observaciones: string | null;
    activo: boolean;
    tipo_servicio?: Servicio | null;
}

interface Props {
    regla: Regla;
    servicios: Servicio[];
    unidades: Record<string, string>;
}

export default function Edit({ regla, servicios, unidades }: Props) {
    const unidad =
        unidades[regla.duracion_unidad] ?? regla.duracion_unidad;

    return (
        <>
            <Head title="Editar regla de vigencia" />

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
                                    Editar regla de vigencia
                                </h1>

                                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                                    Configuración
                                </span>
                            </div>

                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                Modifica la duración y las condiciones de
                                renovación de la regla registrada.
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

                {/* Identificación de la regla */}
                <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
                        <div className="flex items-center gap-3">
                            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                                <Pencil className="size-4" />
                            </div>

                            <div>
                                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                    Identificador de regla
                                </p>

                                <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                                    REG-{String(regla.id).padStart(5, '0')}
                                </p>
                            </div>
                        </div>

                        <span
                            className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${
                                regla.activo
                                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                    : 'border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                            }`}
                        >
                            <Clock3 className="size-3.5" />
                            {regla.activo ? 'Activa' : 'Inactiva'}
                        </span>
                    </div>

                    <div className="grid gap-4 border-t border-slate-200 px-4 py-3 sm:grid-cols-2 dark:border-slate-800">
                        <div>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Servicio asociado
                            </p>

                            <p className="mt-1 text-sm font-semibold text-slate-800 dark:text-slate-100">
                                {regla.tipo_servicio?.nombre ??
                                    `Servicio #${regla.tipo_servicio_id}`}
                            </p>

                            {regla.tipo_servicio?.codigo && (
                                <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">
                                    Código: {regla.tipo_servicio.codigo}
                                </p>
                            )}
                        </div>

                        <div>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Duración configurada
                            </p>

                            <p className="mt-1 text-sm font-semibold text-slate-800 dark:text-slate-100">
                                {regla.duracion_valor} {unidad.toLowerCase()}
                            </p>
                        </div>
                    </div>
                </section>

                {/* Formulario */}
                <ReglaVigenciaForm
                    regla={regla}
                    servicios={servicios}
                    unidades={unidades}
                />
            </div>
        </>
    );
}
