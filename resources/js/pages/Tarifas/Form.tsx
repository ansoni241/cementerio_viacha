import { useForm, Link } from "@inertiajs/react";
import { type FormEvent } from "react";
import {
    CalendarDays,
    FileText,
    LoaderCircle,
    Save,
    Tag,
} from "lucide-react";

import { index, store, update } from "@/routes/tarifas";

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
    servicios: Servicio[];
    tarifa?: Tarifa;
};

const inputClassName =
    "h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500 dark:disabled:bg-slate-900";

const labelClassName =
    "mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300";

const errorClassName =
    "text-xs font-medium text-red-600 dark:text-red-400";

const sectionClassName =
    "overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900";

export default function Form({ servicios, tarifa }: Props) {
    const editando = Boolean(tarifa);

    const {
        data,
        setData,
        post,
        put,
        processing,
        errors,
    } = useForm({
        tipo_servicio_id: tarifa?.tipo_servicio_id
            ? String(tarifa.tipo_servicio_id)
            : "",
        importe: tarifa ? String(tarifa.importe) : "",
        vigente_desde: tarifa?.vigente_desde?.slice(0, 10) ?? "",
        vigente_hasta: tarifa?.vigente_hasta?.slice(0, 10) ?? "",
        activo: tarifa?.activo ?? true,
        observaciones: tarifa?.observaciones ?? "",
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (tarifa) {
            put(update({ tarifa: tarifa.id }).url, {
                preserveScroll: true,
            });

            return;
        }

        post(store().url, {
            preserveScroll: true,
        });
    }

    return (
        <form onSubmit={submit} className="flex flex-col gap-6">
            {/* Información de la tarifa */}
            <section className={sectionClassName}>
                <div className="flex items-center gap-3 border-b border-slate-200 p-4 dark:border-slate-800">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        <Tag className="size-4" />
                    </div>

                    <div>
                        <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                            Información de la tarifa
                        </h2>

                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Configura el tipo de servicio y el importe que
                            corresponde aplicar.
                        </p>
                    </div>
                </div>

                <div className="grid gap-5 p-4 sm:p-5 md:grid-cols-2">
                    {/* Tipo de servicio */}
                    <div className="md:col-span-2">
                        <label
                            htmlFor="tipo_servicio_id"
                            className={labelClassName}
                        >
                            Tipo de servicio
                            <span className="ml-1 text-red-600">*</span>
                        </label>

                        <select
                            id="tipo_servicio_id"
                            value={data.tipo_servicio_id}
                            onChange={(event) =>
                                setData(
                                    "tipo_servicio_id",
                                    event.target.value,
                                )
                            }
                            required
                            disabled={processing || editando}
                            className={inputClassName}
                        >
                            <option value="">
                                Seleccionar servicio
                            </option>

                            {servicios.map((servicio) => (
                                <option
                                    key={servicio.id}
                                    value={servicio.id}
                                >
                                    {servicio.codigo} - {servicio.nombre}
                                </option>
                            ))}
                        </select>

                        {errors.tipo_servicio_id && (
                            <p className={`mt-1.5 ${errorClassName}`}>
                                {errors.tipo_servicio_id}
                            </p>
                        )}

                        {editando && (
                            <p className="mt-1.5 text-xs text-slate-400 dark:text-slate-500">
                                El servicio asociado a una tarifa existente
                                no puede cambiarse.
                            </p>
                        )}
                    </div>

                    {/* Importe */}
                    <div>
                        <label
                            htmlFor="importe"
                            className={labelClassName}
                        >
                            Importe (Bs.)
                            <span className="ml-1 text-red-600">*</span>
                        </label>

                        <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">
                                Bs.
                            </span>

                            <input
                                id="importe"
                                type="number"
                                min="0.01"
                                step="0.01"
                                placeholder="0.00"
                                value={data.importe}
                                onChange={(event) =>
                                    setData("importe", event.target.value)
                                }
                                required
                                disabled={processing}
                                className={`${inputClassName} pl-10`}
                            />
                        </div>

                        {errors.importe && (
                            <p className={`mt-1.5 ${errorClassName}`}>
                                {errors.importe}
                            </p>
                        )}
                    </div>

                    {/* Moneda */}
                    <div>
                        <label
                            htmlFor="moneda"
                            className={labelClassName}
                        >
                            Moneda
                        </label>

                        <input
                            id="moneda"
                            type="text"
                            value="BOB - Bolivianos"
                            disabled
                            readOnly
                            className={inputClassName}
                        />

                        <p className="mt-1.5 text-xs text-slate-400 dark:text-slate-500">
                            La moneda se registra automáticamente como BOB.
                        </p>
                    </div>

                    {/* Estado */}
                    {editando && (
                        <div className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 md:col-span-2 dark:border-slate-700 dark:bg-slate-950">
                            <input
                                id="activo"
                                type="checkbox"
                                checked={data.activo}
                                onChange={(event) =>
                                    setData("activo", event.target.checked)
                                }
                                disabled={processing}
                                className="mt-0.5 size-4 shrink-0 rounded border-slate-300 accent-emerald-900 dark:border-slate-600"
                            />

                            <div>
                                <label
                                    htmlFor="activo"
                                    className="cursor-pointer text-sm font-semibold text-slate-700 dark:text-slate-200"
                                >
                                    Tarifa activa
                                </label>

                                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                    Una tarifa inactiva no se utilizará en
                                    nuevas operaciones. Su registro histórico
                                    se conservará en el sistema.
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </section>

            {/* Período de vigencia */}
            <section className={sectionClassName}>
                <div className="flex items-center gap-3 border-b border-slate-200 p-4 dark:border-slate-800">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        <CalendarDays className="size-4" />
                    </div>

                    <div>
                        <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                            Período de vigencia
                        </h2>

                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Establece las fechas durante las cuales se aplicará
                            esta tarifa.
                        </p>
                    </div>
                </div>

                <div className="grid gap-5 p-4 sm:p-5 md:grid-cols-2">
                    {/* Vigente desde */}
                    <div>
                        <label
                            htmlFor="vigente_desde"
                            className={labelClassName}
                        >
                            Vigente desde
                            <span className="ml-1 text-red-600">*</span>
                        </label>

                        <input
                            id="vigente_desde"
                            type="date"
                            value={data.vigente_desde}
                            onChange={(event) =>
                                setData("vigente_desde", event.target.value)
                            }
                            required
                            disabled={processing}
                            className={inputClassName}
                        />

                        {errors.vigente_desde && (
                            <p className={`mt-1.5 ${errorClassName}`}>
                                {errors.vigente_desde}
                            </p>
                        )}
                    </div>

                    {/* Vigente hasta */}
                    <div>
                        <label
                            htmlFor="vigente_hasta"
                            className={labelClassName}
                        >
                            Vigente hasta
                        </label>

                        <input
                            id="vigente_hasta"
                            type="date"
                            min={data.vigente_desde || undefined}
                            value={data.vigente_hasta}
                            onChange={(event) =>
                                setData("vigente_hasta", event.target.value)
                            }
                            disabled={processing}
                            className={inputClassName}
                        />

                        {errors.vigente_hasta && (
                            <p className={`mt-1.5 ${errorClassName}`}>
                                {errors.vigente_hasta}
                            </p>
                        )}

                        <p className="mt-1.5 text-xs text-slate-400 dark:text-slate-500">
                            Déjalo vacío si no tiene una fecha de finalización
                            definida.
                        </p>
                    </div>
                </div>
            </section>

            {/* Observaciones */}
            <section className={sectionClassName}>
                <div className="flex items-center gap-3 border-b border-slate-200 p-4 dark:border-slate-800">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        <FileText className="size-4" />
                    </div>

                    <div>
                        <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                            Observaciones
                        </h2>

                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Información complementaria de la tarifa.
                        </p>
                    </div>
                </div>

                <div className="p-4 sm:p-5">
                    <div>
                        <label
                            htmlFor="observaciones"
                            className={labelClassName}
                        >
                            Descripción u observaciones
                        </label>

                        <textarea
                            id="observaciones"
                            rows={4}
                            maxLength={1000}
                            placeholder="Ingresa información adicional sobre esta tarifa..."
                            value={data.observaciones}
                            onChange={(event) =>
                                setData("observaciones", event.target.value)
                            }
                            disabled={processing}
                            className="min-h-24 w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500 dark:disabled:bg-slate-900"
                        />

                        {errors.observaciones && (
                            <p className={`mt-1.5 ${errorClassName}`}>
                                {errors.observaciones}
                            </p>
                        )}
                    </div>
                </div>
            </section>

            {/* Acciones */}
            <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 dark:border-slate-800 sm:flex-row sm:justify-end">
                <Link
                    href={index().url}
                    className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                    Cancelar
                </Link>

                <button
                    type="submit"
                    disabled={processing || servicios.length === 0}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-emerald-900 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-700 dark:hover:bg-emerald-600"
                >
                    {processing ? (
                        <LoaderCircle className="size-4 animate-spin" />
                    ) : (
                        <Save className="size-4" />
                    )}

                    {processing
                        ? "Guardando..."
                        : editando
                          ? "Guardar cambios"
                          : "Registrar tarifa"}
                </button>
            </div>
        </form>
    );
}
