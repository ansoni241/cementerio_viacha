
import { Head } from '@inertiajs/react';
import {
    CalendarDays,
    CheckCircle2,
    Layers3,
    MapPin,
    Pencil,
    ShieldCheck,
    Tag,
    XCircle,
} from 'lucide-react';

import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

import TipoServicioForm, { type TipoServicio } from './Form';

type Props = {
    servicio: TipoServicio;
    categorias: Record<string, string>;
};

export default function Edit({ servicio, categorias }: Props) {
    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: 'Tipos de servicios',
            href: '/tipo-servicios',
        },
        {
            title: 'Editar servicio',
            href: `/tipo-servicios/${servicio.id}/edit`,
        },
    ];

    const nombreCategoria =
        categorias[servicio.categoria] ?? servicio.categoria;

    return (
        <>
            <Head title={`Editar servicio ${servicio.codigo}`} />

            <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-4 sm:p-6">
                {/* Encabezado */}
                <div className="flex items-start gap-3">
                    <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-950 text-white shadow-sm dark:bg-emerald-900">
                        <Pencil className="size-6" />
                    </div>

                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                            <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                                Editar tipo de servicio
                            </h1>

                            <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-800 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300">
                                Edición
                            </span>
                        </div>

                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            Modificación de la configuración del servicio
                            del Cementerio General de Viacha.
                        </p>
                    </div>
                </div>

                {/* Identificación actual */}
                <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between md:p-5">
                        <div className="flex min-w-0 items-center gap-3">
                            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                                <Layers3 className="size-5" />
                            </div>

                            <div className="min-w-0">
                                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                    Código del servicio
                                </p>

                                <p className="mt-0.5 truncate font-mono text-lg font-bold text-slate-900 dark:text-white">
                                    {servicio.codigo}
                                </p>

                                <p className="mt-0.5 truncate text-sm font-semibold text-slate-700 dark:text-slate-300">
                                    {servicio.nombre}
                                </p>

                                <p className="mt-0.5 text-xs text-slate-400">
                                    Registro #{servicio.id}
                                </p>
                            </div>
                        </div>

                        <div className="sm:ml-auto">
                            {servicio.activo ? (
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                                    <CheckCircle2 className="size-3.5" />
                                    Activo
                                </span>
                            ) : (
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                    <XCircle className="size-3.5" />
                                    Inactivo
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Características actuales */}
                    <div className="grid gap-4 border-t border-slate-200 bg-slate-50/70 px-4 py-4 dark:border-slate-800 dark:bg-slate-950/40 sm:grid-cols-3 md:px-5">
                        <div>
                            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                Categoría
                            </p>

                            <div className="mt-1.5 flex items-center gap-2">
                                <Tag className="size-3.5 shrink-0 text-emerald-700 dark:text-emerald-400" />

                                <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                                    {nombreCategoria}
                                </span>
                            </div>
                        </div>

                        <div>
                            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                Requisito de espacio
                            </p>

                            <div className="mt-1.5 flex items-center gap-2">
                                <MapPin
                                    className={`size-3.5 shrink-0 ${
                                        servicio.requiere_espacio
                                            ? 'text-emerald-700 dark:text-emerald-400'
                                            : 'text-slate-400'
                                    }`}
                                />

                                <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                                    {servicio.requiere_espacio
                                        ? 'Requiere espacio'
                                        : 'No requiere espacio'}
                                </span>
                            </div>
                        </div>

                        <div>
                            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                Generación de vigencia
                            </p>

                            <div className="mt-1.5 flex items-center gap-2">
                                <CalendarDays
                                    className={`size-3.5 shrink-0 ${
                                        servicio.genera_vigencia
                                            ? 'text-emerald-700 dark:text-emerald-400'
                                            : 'text-slate-400'
                                    }`}
                                />

                                <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                                    {servicio.genera_vigencia
                                        ? 'Genera vigencia'
                                        : 'Sin vigencia'}
                                </span>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Advertencia de configuración */}
                {servicio.genera_vigencia && (
                    <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50/70 p-4 dark:border-blue-900/60 dark:bg-blue-950/30">
                        <CalendarDays className="mt-0.5 size-5 shrink-0 text-blue-700 dark:text-blue-400" />

                        <div>
                            <p className="text-sm font-semibold text-blue-900 dark:text-blue-200">
                                Servicio con generación de vigencia
                            </p>

                            <p className="mt-1 text-xs leading-relaxed text-blue-900/80 dark:text-blue-300/80">
                                Verifica que este servicio tenga una regla de
                                vigencia activa en la configuración
                                correspondiente para poder utilizarlo en
                                operaciones que calculen períodos de vigencia.
                            </p>
                        </div>
                    </div>
                )}

                {/* Formulario */}
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:p-7">
                    <div className="mb-6 border-b border-slate-100 pb-5 dark:border-slate-800">
                        <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">
                            Información del servicio
                        </h2>

                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            Actualice la identificación, categoría y
                            características operativas del servicio.
                        </p>
                    </div>

                    <TipoServicioForm
                        mode="edit"
                        servicio={servicio}
                        categorias={categorias}
                    />
                </div>

                {/* Pie institucional */}
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <ShieldCheck className="size-4 shrink-0 text-emerald-700 dark:text-emerald-400" />

                    <span>
                        La modificación de la configuración está sujeta a
                        los permisos asignados al usuario · GAMV
                    </span>
                </div>
            </div>
        </>
    );
}
