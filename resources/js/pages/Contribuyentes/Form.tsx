
import { Link, useForm } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
import {
    AtSign,
    CheckCircle2,
    FileText,
    LoaderCircle,
    MapPin,
    Phone,
    Save,
    UserRound,
    X,
} from 'lucide-react';

import { index, store, update } from '@/routes/contribuyentes';

type Contribuyente = {
    id: number;
    tipo_documento: string;
    numero_documento: string;
    nombres: string;
    apellidos: string;
    telefono: string | null;
    direccion: string | null;
    email: string | null;
    activo: boolean;
};

type FormData = {
    tipo_documento: string;
    numero_documento: string;
    nombres: string;
    apellidos: string;
    telefono: string;
    direccion: string;
    email: string;
    activo: boolean;
};

type Props = {
    contribuyente?: Contribuyente;
    editando?: boolean;
};

interface FieldProps {
    id: string;
    label: string;
    error?: string;
    required?: boolean;
    children: ReactNode;
    hint?: string;
}

function Field({
    id,
    label,
    error,
    required = false,
    children,
    hint,
}: FieldProps) {
    return (
        <div className="min-w-0 space-y-1.5">
            <label
                htmlFor={id}
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
                {label}
                {required && (
                    <span className="ml-1 text-red-600 dark:text-red-400">
                        *
                    </span>
                )}
            </label>

            {children}

            {hint && !error && (
                <p className="text-[11px] text-slate-400 dark:text-slate-500">
                    {hint}
                </p>
            )}

            {error && (
                <p className="text-xs font-medium text-red-600 dark:text-red-400">
                    {error}
                </p>
            )}
        </div>
    );
}

const inputClass = (hasError: boolean) =>
    `h-10 w-full rounded-lg border bg-white px-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:ring-2 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 ${
        hasError
            ? 'border-red-400 focus:border-red-500 focus:ring-red-500/10 dark:border-red-800'
            : 'border-slate-300 focus:border-emerald-700 focus:ring-emerald-700/10 dark:border-slate-700 dark:focus:border-emerald-500 dark:focus:ring-emerald-500/10'
    }`;

export default function Form({
    contribuyente,
    editando = false,
}: Props) {
    const {
        data,
        setData,
        post,
        put,
        processing,
        errors,
    } = useForm<FormData>({
        tipo_documento: contribuyente?.tipo_documento ?? 'CI',
        numero_documento: contribuyente?.numero_documento ?? '',
        nombres: contribuyente?.nombres ?? '',
        apellidos: contribuyente?.apellidos ?? '',
        telefono: contribuyente?.telefono ?? '',
        direccion: contribuyente?.direccion ?? '',
        email: contribuyente?.email ?? '',
        activo: contribuyente?.activo ?? true,
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (processing) {
            return;
        }

        if (editando && contribuyente) {
            put(update(contribuyente.id).url, {
                preserveScroll: true,
            });
        } else {
            post(store().url, {
                preserveScroll: true,
            });
        }
    };

    const textoNombre = contribuyente
        ? `${contribuyente.nombres} ${contribuyente.apellidos}`
        : 'Nuevo registro';

    return (
        <form onSubmit={submit} className="space-y-6">
            {/* Identificación */}
            <section className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3.5 dark:border-slate-800 dark:bg-slate-950/70">
                    <div className="flex size-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        <FileText className="size-4.5" />
                    </div>
                    <div>
                        <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                            Identificación
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Datos del documento de identidad
                        </p>
                    </div>
                </div>

                <div className="grid gap-5 p-4 sm:grid-cols-2">
                    <Field
                        id="tipo_documento"
                        label="Tipo de documento"
                        required
                        error={errors.tipo_documento}
                    >
                        <select
                            id="tipo_documento"
                            value={data.tipo_documento}
                            onChange={(event) =>
                                setData('tipo_documento', event.target.value)
                            }
                            required
                            aria-invalid={Boolean(errors.tipo_documento)}
                            className={inputClass(Boolean(errors.tipo_documento))}
                        >
                            <option value="CI">Cédula de identidad</option>
                            <option value="CEX">Cédula de extranjero</option>
                            <option value="PASAPORTE">Pasaporte</option>
                            <option value="NIT">NIT</option>
                        </select>
                    </Field>

                    <Field
                        id="numero_documento"
                        label="Número de documento"
                        required
                        error={errors.numero_documento}
                        hint="Introduce el número sin datos adicionales."
                    >
                        <input
                            id="numero_documento"
                            type="text"
                            value={data.numero_documento}
                            onChange={(event) =>
                                setData('numero_documento', event.target.value)
                            }
                            required
                            maxLength={50}
                            autoComplete="off"
                            aria-invalid={Boolean(errors.numero_documento)}
                            placeholder="Ej. 1234567"
                            className={inputClass(Boolean(errors.numero_documento))}
                        />
                    </Field>
                </div>
            </section>

            {/* Datos personales */}
            <section className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3.5 dark:border-slate-800 dark:bg-slate-950/70">
                    <div className="flex size-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        <UserRound className="size-4.5" />
                    </div>
                    <div>
                        <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                            Información personal
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Nombres y apellidos del contribuyente
                        </p>
                    </div>
                </div>

                <div className="grid gap-5 p-4 sm:grid-cols-2">
                    <Field
                        id="nombres"
                        label="Nombres"
                        required
                        error={errors.nombres}
                    >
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
                            aria-invalid={Boolean(errors.nombres)}
                            placeholder="Ingrese los nombres"
                            className={inputClass(Boolean(errors.nombres))}
                        />
                    </Field>

                    <Field
                        id="apellidos"
                        label="Apellidos"
                        required
                        error={errors.apellidos}
                    >
                        <input
                            id="apellidos"
                            type="text"
                            value={data.apellidos}
                            onChange={(event) =>
                                setData('apellidos', event.target.value)
                            }
                            required
                            maxLength={150}
                            autoComplete="family-name"
                            aria-invalid={Boolean(errors.apellidos)}
                            placeholder="Ingrese los apellidos"
                            className={inputClass(Boolean(errors.apellidos))}
                        />
                    </Field>
                </div>
            </section>

            {/* Contacto */}
            <section className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3.5 dark:border-slate-800 dark:bg-slate-950/70">
                    <div className="flex size-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        <Phone className="size-4.5" />
                    </div>
                    <div>
                        <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                            Información de contacto
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Medios de contacto y domicilio
                        </p>
                    </div>
                </div>

                <div className="grid gap-5 p-4 sm:grid-cols-2">
                    <Field
                        id="telefono"
                        label="Teléfono"
                        error={errors.telefono}
                    >
                        <div className="relative">
                            <Phone className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                            <input
                                id="telefono"
                                type="tel"
                                value={data.telefono}
                                onChange={(event) =>
                                    setData('telefono', event.target.value)
                                }
                                maxLength={30}
                                autoComplete="tel"
                                aria-invalid={Boolean(errors.telefono)}
                                placeholder="Número de contacto"
                                className={`${inputClass(Boolean(errors.telefono))} pl-9`}
                            />
                        </div>
                    </Field>

                    <Field
                        id="email"
                        label="Correo electrónico"
                        error={errors.email}
                    >
                        <div className="relative">
                            <AtSign className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                            <input
                                id="email"
                                type="email"
                                value={data.email}
                                onChange={(event) =>
                                    setData('email', event.target.value)
                                }
                                maxLength={150}
                                autoComplete="email"
                                aria-invalid={Boolean(errors.email)}
                                placeholder="ejemplo@correo.com"
                                className={`${inputClass(Boolean(errors.email))} pl-9`}
                            />
                        </div>
                    </Field>

                    <div className="sm:col-span-2">
                        <Field
                            id="direccion"
                            label="Dirección"
                            error={errors.direccion}
                            hint="Puedes registrar la zona, calle y número de domicilio."
                        >
                            <div className="relative">
                                <MapPin className="pointer-events-none absolute left-3 top-3 size-4 text-slate-400" />
                                <textarea
                                    id="direccion"
                                    value={data.direccion}
                                    onChange={(event) =>
                                        setData('direccion', event.target.value)
                                    }
                                    maxLength={255}
                                    rows={2}
                                    aria-invalid={Boolean(errors.direccion)}
                                    placeholder="Ingrese la dirección del contribuyente"
                                    className={`min-h-20 w-full resize-y rounded-lg border bg-white py-2.5 pl-9 pr-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:ring-2 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 ${
                                        errors.direccion
                                            ? 'border-red-400 focus:border-red-500 focus:ring-red-500/10 dark:border-red-800'
                                            : 'border-slate-300 focus:border-emerald-700 focus:ring-emerald-700/10 dark:border-slate-700 dark:focus:border-emerald-500'
                                    }`}
                                />
                            </div>
                        </Field>
                    </div>
                </div>
            </section>

            {/* Estado */}
            <section className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3">
                        <div
                            className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${
                                data.activo
                                    ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                    : 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300'
                            }`}
                        >
                            <CheckCircle2 className="size-4.5" />
                        </div>

                        <div>
                            <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                                Estado del contribuyente
                            </p>
                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                {data.activo
                                    ? 'El contribuyente está habilitado para las operaciones correspondientes.'
                                    : 'El contribuyente está inactivo y no debe utilizarse para nuevas operaciones.'}
                            </p>
                        </div>
                    </div>

                    <label className="inline-flex cursor-pointer items-center gap-3">
                        <span
                            className={`text-xs font-bold ${
                                data.activo
                                    ? 'text-emerald-700 dark:text-emerald-400'
                                    : 'text-red-700 dark:text-red-400'
                            }`}
                        >
                            {data.activo ? 'Activo' : 'Inactivo'}
                        </span>

                        <input
                            type="checkbox"
                            checked={data.activo}
                            onChange={(event) =>
                                setData('activo', event.target.checked)
                            }
                            className="peer sr-only"
                        />

                        <span className="relative h-6 w-11 rounded-full bg-slate-300 transition-colors after:absolute after:left-1 after:top-1 after:size-4 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:bg-emerald-700 peer-checked:after:translate-x-5 peer-focus-visible:outline-none peer-focus-visible:ring-2 peer-focus-visible:ring-emerald-600 peer-focus-visible:ring-offset-2 dark:bg-slate-700 dark:peer-checked:bg-emerald-600 dark:peer-focus-visible:ring-offset-slate-900" />
                    </label>
                </div>

                {errors.activo && (
                    <p className="mt-2 text-xs font-medium text-red-600 dark:text-red-400">
                        {errors.activo}
                    </p>
                )}
            </section>

            {/* Acciones */}
            <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[11px] text-slate-400 dark:text-slate-500">
                    Los campos marcados con * son obligatorios.
                </p>

                <div className="flex flex-col-reverse gap-2 sm:flex-row">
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
                              : 'Registrar contribuyente'}
                    </button>
                </div>
            </div>
        </form>
    );
}
