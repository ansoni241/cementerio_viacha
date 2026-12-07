import { Head, Link } from "@inertiajs/react";
import {
    ArrowLeft,
    Coins,
    CirclePlus,
} from "lucide-react";

import Form from "./Form";
import { index } from "@/routes/tarifas";

type Servicio = {
    id: number;
    codigo: string;
    nombre: string;
};

type Props = {
    servicios: Servicio[];
};

export default function Create({ servicios }: Props) {
    return (
        <>
            <Head title="Registrar tarifa" />

            <div className="flex flex-col gap-6 p-4 sm:p-6">
                {/* Encabezado */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex items-start gap-3">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-950 text-white shadow-sm dark:bg-emerald-900">
                            <Coins className="size-6" />
                        </div>

                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                                    Nueva tarifa
                                </h1>

                                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                                    Configuración
                                </span>
                            </div>

                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                Registro de importes y períodos de vigencia
                                para los servicios del Cementerio General de
                                Viacha.
                            </p>
                        </div>
                    </div>

                    <Link
                        href={index().url}
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                        <ArrowLeft className="size-4" />
                        Volver a tarifas
                    </Link>
                </div>

                {/* Contenido */}
                {servicios.length === 0 ? (
                    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        <div className="flex items-center gap-3 border-b border-slate-200 p-4 dark:border-slate-800">
                            <div className="flex size-9 items-center justify-center rounded-lg bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
                                <CirclePlus className="size-4" />
                            </div>

                            <div>
                                <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                                    No hay servicios disponibles
                                </h2>

                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    No es posible registrar una tarifa todavía.
                                </p>
                            </div>
                        </div>

                        <div className="p-5">
                            <p className="text-sm text-slate-600 dark:text-slate-300">
                                Debes registrar y activar al menos un tipo de
                                servicio antes de crear una tarifa.
                            </p>
                        </div>
                    </section>
                ) : (
                    <Form servicios={servicios} />
                )}
            </div>
        </>
    );
}
