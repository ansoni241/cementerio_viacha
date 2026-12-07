import { Head, Link } from "@inertiajs/react";
import {
    ArrowLeft,
    BadgeCheck,
    Coins,
    Pencil,
    XCircle,
} from "lucide-react";

import Form from "./Form";
import { index } from "@/routes/tarifas";

type Servicio = {
    id: number;
    codigo: string;
    nombre: string;
};

type Tarifa = {
    id: number;
    tipo_servicio_id: number;
    importe: string | number;
    moneda: string;
    vigente_desde: string;
    vigente_hasta: string | null;
    activo: boolean;
    observaciones: string | null;
};

type Props = {
    tarifa: Tarifa;
    servicios: Servicio[];
};

const currency = new Intl.NumberFormat("es-BO", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
});

export default function Edit({ tarifa, servicios }: Props) {
    return (
        <>
            <Head title="Editar tarifa" />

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
                                    Editar tarifa
                                </h1>

                                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                                    Configuración
                                </span>
                            </div>

                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                Modificación de importes y períodos de vigencia
                                de los servicios del Cementerio General de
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

                {/* Identificación de la tarifa */}
                <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
                        <div className="flex items-center gap-3">
                            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                                <Pencil className="size-4" />
                            </div>

                            <div>
                                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                    Identificador de tarifa
                                </p>

                                <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                                    TAR-{String(tarifa.id).padStart(5, "0")}
                                </p>
                            </div>
                        </div>

                        {tarifa.activo ? (
                            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                                <BadgeCheck className="size-3.5" />
                                Activa
                            </span>
                        ) : (
                            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                <XCircle className="size-3.5" />
                                Inactiva
                            </span>
                        )}
                    </div>

                    <div className="border-t border-slate-200 px-4 py-3 dark:border-slate-800">
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Importe registrado
                        </p>

                        <p className="mt-1 text-lg font-bold tabular-nums text-slate-900 dark:text-white">
                            Bs. {currency.format(Number(tarifa.importe))}
                        </p>
                    </div>
                </section>

                {/* Formulario */}
                <Form
                    tarifa={tarifa}
                    servicios={servicios}
                />
            </div>
        </>
    );
}
