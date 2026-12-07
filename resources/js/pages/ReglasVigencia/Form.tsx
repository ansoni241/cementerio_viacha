import { Link, useForm } from '@inertiajs/react';
import {
    CalendarDays,
    CheckCircle2,
    Clock3,
    FileText,
    LoaderCircle,
    Save,
    Tag,
} from 'lucide-react';
import type { FormEvent } from 'react';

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
}

interface Props {
    servicios: Servicio[];
    unidades: Record<string, string>;
    regla?: Regla;
}

interface FormData {
    tipo_servicio_id: string;
    duracion_valor: string;
    duracion_unidad: string;
    requiere_renovacion: boolean;
    observaciones: string;
    activo: boolean;
}

const categorias: Record<string, string> = {
    ASIGNACION: 'Asignación de espacio',
    RENOVACION: 'Renovación',
    MANTENIMIENTO: 'Mantenimiento y limpieza',
    ADMINISTRATIVO: 'Servicios administrativos',
    OTROS: 'Otros servicios',
};

const inputClassName =
    'h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500 dark:disabled:bg-slate-900';

const labelClassName =
    'mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300';

const errorClassName =
    'mt-1.5 text-xs font-medium text-red-600 dark:text-red-400';

const sectionClassName =
    'overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900';

export default function ReglaVigenciaForm({
    servicios,
    unidades,
    regla,
}: Props) {
    const editando = Boolean(regla);

    const {
        data,
        setData,
        post,
        put,
        processing,
        errors,
    } = useForm<FormData>({
        tipo_servicio_id: regla
            ? String(regla.tipo_servicio_id)
            : '',
        duracion_valor: regla
            ? String(regla.duracion_valor)
            : '1',
        duracion_unidad: regla?.duracion_unidad ?? 'años',
        requiere_renovacion: regla?.requiere_renovacion ?? true,
        observaciones: regla?.observaciones ?? '',
        activo: regla?.activo ?? true,
    });

    const servicioSeleccionado = servicios.find(
        (servicio) => String(servicio.id) === data.tipo_servicio_id,
    );

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (regla) {
            put(`/reglas-vigencia/${regla.id}`, {
                preserveScroll: true,
            });

            return;
        }

        post('/reglas-vigencia', {
            preserveScroll: true,
        });
    }

    return (
        <form onSubmit={submit} className="flex flex-col gap-6">
            {/* Servicio y duración */}
            <section className={sectionClassName}>
                <div className="flex items-center gap-3 border-b border-slate-200 p-4 dark:border-slate-800">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        <CalendarDays className="size-4" />
                    </div>

                    <div>
                        <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                            Servicio y duración
                        </h2>

                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Configura el tipo de servicio y el período de
                            vigencia correspondiente.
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
                                    'tipo_servicio_id',
                                    event.target.value,
                                )
                            }
                            disabled={
                                processing ||
                                (servicios.length === 0 && !editando)
                            }
                            required
                            className={inputClassName}
                        >
                            <option value="">
                                Selecciona un tipo de servicio
                            </option>

                            {servicios.map((servicio) => (
                                <option
                                    key={servicio.id}
                                    value={String(servicio.id)}
                                >
                                    {servicio.codigo} - {servicio.nombre}
                                </option>
                            ))}
                        </select>

                        {errors.tipo_servicio_id && (
                            <p className={errorClassName}>
                                {errors.tipo_servicio_id}
                            </p>
                        )}

                        {servicioSeleccionado && (
                            <div className="mt-3 flex flex-wrap items-center gap-2">
                                <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                    {categorias[servicioSeleccionado.categoria] ??
                                        servicioSeleccionado.categoria}
                                </span>

                                <span className="text-xs text-slate-400 dark:text-slate-500">
                                    Código: {servicioSeleccionado.codigo}
                                </span>
                            </div>
                        )}

                        {servicios.length === 0 && !editando && (
                            <p className="mt-2 text-xs text-amber-700 dark:text-amber-400">
                                No hay servicios activos pendientes de
                                configurar con una regla de vigencia.
                            </p>
                        )}
                    </div>

                    {/* Duración */}
                    <div>
                        <label
                            htmlFor="duracion_valor"
                            className={labelClassName}
                        >
                            Duración
                            <span className="ml-1 text-red-600">*</span>
                        </label>

                        <div className="relative">
                            <Clock3 className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />

                            <input
                                id="duracion_valor"
                                type="number"
                                min="1"
                                max="65535"
                                step="1"
                                value={data.duracion_valor}
                                onChange={(event) =>
                                    setData(
                                        'duracion_valor',
                                        event.target.value,
                                    )
                                }
                                disabled={processing}
                                required
                                className={`${inputClassName} pl-9`}
                            />
                        </div>

                        {errors.duracion_valor && (
                            <p className={errorClassName}>
                                {errors.duracion_valor}
                            </p>
                        )}

                        <p className="mt-1.5 text-xs text-slate-400 dark:text-slate-500">
                            Cantidad de tiempo que tendrá vigencia el servicio.
                        </p>
                    </div>

                    {/* Unidad de duración */}
                    <div>
                        <label
                            htmlFor="duracion_unidad"
                            className={labelClassName}
                        >
                            Unidad de duración
                            <span className="ml-1 text-red-600">*</span>
                        </label>

                        <select
                            id="duracion_unidad"
                            value={data.duracion_unidad}
                            onChange={(event) =>
                                setData(
                                    'duracion_unidad',
                                    event.target.value,
                                )
                            }
                            disabled={processing}
                            required
                            className={inputClassName}
                        >
                            {Object.entries(unidades).map(
                                ([valor, nombre]) => (
                                    <option key={valor} value={valor}>
                                        {nombre}
                                    </option>
                                ),
                            )}
                        </select>

                        {errors.duracion_unidad && (
                            <p className={errorClassName}>
                                {errors.duracion_unidad}
                            </p>
                        )}
                    </div>
                </div>
            </section>

            {/* Renovación */}
            <section className={sectionClassName}>
                <div className="flex items-center gap-3 border-b border-slate-200 p-4 dark:border-slate-800">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        <CheckCircle2 className="size-4" />
                    </div>

                    <div>
                        <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                            Configuración de renovación
                        </h2>

                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Define si el servicio requiere renovación al
                            finalizar su período de vigencia.
                        </p>
                    </div>
                </div>

                <div className="space-y-4 p-4 sm:p-5">
                    <label
                        htmlFor="requiere_renovacion"
                        className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 bg-slate-50/70 p-4 transition hover:bg-emerald-50/40 dark:border-slate-700 dark:bg-slate-950 dark:hover:bg-emerald-950/20"
                    >
                        <input
                            id="requiere_renovacion"
                            type="checkbox"
                            checked={data.requiere_renovacion}
                            onChange={(event) =>
                                setData(
                                    'requiere_renovacion',
                                    event.target.checked,
                                )
                            }
                            disabled={processing}
                            className="mt-0.5 size-4 shrink-0 rounded border-slate-300 accent-emerald-900 dark:border-slate-600"
                        />

                        <span className="min-w-0">
                            <span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">
                                Requiere renovación
                            </span>

                            <span className="mt-1 block text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                                Indica que el servicio deberá renovarse cuando
                                finalice su período de vigencia.
                            </span>
                        </span>
                    </label>

                    {errors.requiere_renovacion && (
                        <p className={errorClassName}>
                            {errors.requiere_renovacion}
                        </p>
                    )}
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
                            Información complementaria de la regla de
                            vigencia.
                        </p>
                    </div>
                </div>

                <div className="p-4 sm:p-5">
                    <label
                        htmlFor="observaciones"
                        className={labelClassName}
                    >
                        Descripción u observaciones
                    </label>

                    <textarea
                        id="observaciones"
                        rows={4}
                        maxLength={5000}
                        value={data.observaciones}
                        onChange={(event) =>
                            setData('observaciones', event.target.value)
                        }
                        disabled={processing}
                        placeholder="Ingresa información adicional sobre la regla de vigencia..."
                        className="min-h-24 w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500 dark:disabled:bg-slate-900"
                    />

                    {errors.observaciones && (
                        <p className={errorClassName}>
                            {errors.observaciones}
                        </p>
                    )}

                    <p className="mt-1.5 text-right text-xs text-slate-400 dark:text-slate-500">
                        {data.observaciones.length}/5000 caracteres
                    </p>
                </div>
            </section>

            {/* Estado administrado desde el listado */}
            <div className="flex items-start gap-2 rounded-lg border border-emerald-200/70 bg-emerald-50/50 px-4 py-3 dark:border-emerald-900/50 dark:bg-emerald-950/20">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-800 dark:text-emerald-400" />

                <p className="text-xs leading-relaxed text-emerald-900/80 dark:text-emerald-300/80">
                    El estado de la regla se administra desde el listado de
                    reglas de vigencia. La activación y desactivación requiere
                    el permiso correspondiente.
                </p>
            </div>

            {/* Acciones */}
            <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 dark:border-slate-800 sm:flex-row sm:justify-end">
                <Link
                    href="/reglas-vigencia"
                    className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                    Cancelar
                </Link>

                <button
                    type="submit"
                    disabled={
                        processing ||
                        (servicios.length === 0 && !editando)
                    }
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-emerald-900 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-700 dark:hover:bg-emerald-600"
                >
                    {processing ? (
                        <LoaderCircle className="size-4 animate-spin" />
                    ) : (
                        <Save className="size-4" />
                    )}

                    {processing
                        ? 'Guardando...'
                        : editando
                          ? 'Guardar cambios'
                          : 'Registrar regla'}
                </button>
            </div>
        </form>
    );
}
