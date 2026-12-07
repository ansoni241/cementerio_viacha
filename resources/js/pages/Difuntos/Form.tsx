
import { useForm, Link } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import {
    CalendarDays,
    FileText,
    LoaderCircle,
    Save,
    UserRound,
    X,
} from 'lucide-react';

import { index, store, update } from '@/routes/difuntos';

type Difunto = {
    id?: number;
    nombres: string;
    apellidos: string | null;
    fecha_nacimiento: string | null;
    fecha_fallecimiento: string | null;
    observaciones: string | null;
};

type Props = {
    difunto?: Difunto;
    editando?: boolean;
};

type DifuntoFormData = {
    nombres: string;
    apellidos: string;
    fecha_nacimiento: string;
    fecha_fallecimiento: string;
    observaciones: string;
};

const inputClass =
    'h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500';

const labelClass =
    'mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-300';

const textareaClass =
    'w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500';

export default function Form({
    difunto,
    editando = false,
}: Props) {
    const [confirmado, setConfirmado] = useState(false);

    const {
        data,
        setData,
        post,
        put,
        processing,
        errors,
    } = useForm<DifuntoFormData>({
        nombres: difunto?.nombres ?? '',
        apellidos: difunto?.apellidos ?? '',
        fecha_nacimiento:
            difunto?.fecha_nacimiento?.substring(0, 10) ?? '',
        fecha_fallecimiento:
            difunto?.fecha_fallecimiento?.substring(0, 10) ?? '',
        observaciones: difunto?.observaciones ?? '',
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (editando && difunto?.id) {
            put(update(difunto.id).url);
        } else {
            post(store().url);
        }
    };

    return (
        <form onSubmit={submit} className="space-y-6">
            {/* Datos personales */}
            <section className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-3 border-b border-slate-200 bg-slate-50 px-5 py-4 dark:border-slate-800 dark:bg-slate-950/60">
                    <div className="flex size-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        <UserRound className="size-5" />
                    </div>

                    <div>
                        <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                            Datos personales
                        </h2>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            Información de identificación del difunto.
                        </p>
                    </div>
                </div>

                <div className="grid gap-5 p-5 md:grid-cols-2">
                    <div>
                        <label htmlFor="nombres" className={labelClass}>
                            Nombres <span className="text-red-600">*</span>
                        </label>

                        <input
                            id="nombres"
                            type="text"
                            value={data.nombres}
                            onChange={(event) =>
                                setData('nombres', event.target.value)
                            }
                            required
                            maxLength={150}
                            autoComplete="given-name"
                            placeholder="Ingrese los nombres"
                            aria-invalid={Boolean(errors.nombres)}
                            aria-describedby={
                                errors.nombres ? 'nombres-error' : undefined
                            }
                            className={inputClass}
                        />

                        {errors.nombres && (
                            <p
                                id="nombres-error"
                                className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
                            >
                                {errors.nombres}
                            </p>
                        )}
                    </div>

                    <div>
                        <label htmlFor="apellidos" className={labelClass}>
                            Apellidos
                        </label>

                        <input
                            id="apellidos"
                            type="text"
                            value={data.apellidos}
                            onChange={(event) =>
                                setData('apellidos', event.target.value)
                            }
                            maxLength={150}
                            autoComplete="family-name"
                            placeholder="Ingrese los apellidos"
                            aria-invalid={Boolean(errors.apellidos)}
                            aria-describedby={
                                errors.apellidos
                                    ? 'apellidos-error'
                                    : undefined
                            }
                            className={inputClass}
                        />

                        {errors.apellidos && (
                            <p
                                id="apellidos-error"
                                className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
                            >
                                {errors.apellidos}
                            </p>
                        )}
                    </div>
                </div>
            </section>

            {/* Fechas */}
            <section className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-3 border-b border-slate-200 bg-slate-50 px-5 py-4 dark:border-slate-800 dark:bg-slate-950/60">
                    <div className="flex size-9 items-center justify-center rounded-lg bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                        <CalendarDays className="size-5" />
                    </div>

                    <div>
                        <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                            Información de fechas
                        </h2>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            Datos cronológicos de la persona fallecida.
                        </p>
                    </div>
                </div>

                <div className="grid gap-5 p-5 md:grid-cols-2">
                    <div>
                        <label
                            htmlFor="fecha_nacimiento"
                            className={labelClass}
                        >
                            Fecha de nacimiento
                        </label>

                        <input
                            id="fecha_nacimiento"
                            type="date"
                            value={data.fecha_nacimiento}
                            onChange={(event) =>
                                setData(
                                    'fecha_nacimiento',
                                    event.target.value,
                                )
                            }
                            aria-invalid={Boolean(errors.fecha_nacimiento)}
                            aria-describedby={
                                errors.fecha_nacimiento
                                    ? 'fecha-nacimiento-error'
                                    : undefined
                            }
                            className={inputClass}
                        />

                        {errors.fecha_nacimiento && (
                            <p
                                id="fecha-nacimiento-error"
                                className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
                            >
                                {errors.fecha_nacimiento}
                            </p>
                        )}

                        <p className="mt-1.5 text-xs text-slate-400">
                            Campo opcional.
                        </p>
                    </div>

                    <div>
                        <label
                            htmlFor="fecha_fallecimiento"
                            className={labelClass}
                        >
                            Fecha de fallecimiento
                        </label>

                        <input
                            id="fecha_fallecimiento"
                            type="date"
                            value={data.fecha_fallecimiento}
                            onChange={(event) =>
                                setData(
                                    'fecha_fallecimiento',
                                    event.target.value,
                                )
                            }
                            min={data.fecha_nacimiento || undefined}
                            aria-invalid={Boolean(errors.fecha_fallecimiento)}
                            aria-describedby={
                                errors.fecha_fallecimiento
                                    ? 'fecha-fallecimiento-error'
                                    : undefined
                            }
                            className={inputClass}
                        />

                        {errors.fecha_fallecimiento && (
                            <p
                                id="fecha-fallecimiento-error"
                                className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
                            >
                                {errors.fecha_fallecimiento}
                            </p>
                        )}

                        <p className="mt-1.5 text-xs text-slate-400">
                            No puede ser anterior a la fecha de nacimiento.
                        </p>
                    </div>
                </div>
            </section>

            {/* Observaciones */}
            <section className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-3 border-b border-slate-200 bg-slate-50 px-5 py-4 dark:border-slate-800 dark:bg-slate-950/60">
                    <div className="flex size-9 items-center justify-center rounded-lg bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
                        <FileText className="size-5" />
                    </div>

                    <div>
                        <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                            Observaciones
                        </h2>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            Información complementaria del registro.
                        </p>
                    </div>
                </div>

                <div className="p-5">
                    <label htmlFor="observaciones" className={labelClass}>
                        Descripción u observaciones adicionales
                    </label>

                    <textarea
                        id="observaciones"
                        value={data.observaciones}
                        onChange={(event) =>
                            setData('observaciones', event.target.value)
                        }
                        rows={4}
                        placeholder="Ingrese información adicional si corresponde..."
                        aria-invalid={Boolean(errors.observaciones)}
                        aria-describedby={
                            errors.observaciones
                                ? 'observaciones-error'
                                : undefined
                        }
                        className={textareaClass}
                    />

                    {errors.observaciones && (
                        <p
                            id="observaciones-error"
                            className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
                        >
                            {errors.observaciones}
                        </p>
                    )}
                </div>
            </section>

            {/* Nota informativa */}
            <div className="flex items-start gap-2 rounded-lg border border-emerald-200/70 bg-emerald-50/50 px-4 py-3 dark:border-emerald-900/50 dark:bg-emerald-950/20">
                <UserRound className="mt-0.5 size-4 shrink-0 text-emerald-800 dark:text-emerald-400" />

                <p className="text-xs leading-relaxed text-emerald-900/80 dark:text-emerald-300/80">
                    Los datos registrados forman parte del archivo
                    administrativo del Cementerio General de Viacha. Verifique
                    la información antes de guardar.
                </p>
            </div>

            {/* Acciones */}
            <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 dark:border-slate-800 sm:flex-row sm:justify-end">
                <Link
                    href={index().url}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-300 px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                    <X className="size-4" />
                    Cancelar
                </Link>

                <button
                    type="submit"
                    disabled={processing}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-emerald-900 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-emerald-700 dark:hover:bg-emerald-600"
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
                          : 'Registrar difunto'}
                </button>
            </div>
        </form>
    );
}
