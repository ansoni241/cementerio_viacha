
import { useForm, Link } from '@inertiajs/react';
import type { FormEvent } from 'react';
import {
    Building2,
    FileText,
    LoaderCircle,
    Save,
    ShieldCheck,
    X,
} from 'lucide-react';

interface Sector {
    id: number;
    codigo: string;
    nombre: string;
    descripcion: string | null;
    activo: boolean;
}

interface FormProps {
    mode: 'create' | 'edit';
    sector?: Sector;
}

interface FormData {
    codigo: string;
    nombre: string;
    descripcion: string;
    activo: boolean;
}

const inputClass =
    'h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500';

const labelClass =
    'mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-300';

const textareaClass =
    'w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500';

export default function SectorForm({ mode, sector }: FormProps) {
    const {
        data,
        setData,
        post,
        put,
        processing,
        errors,
    } = useForm<FormData>({
        codigo: sector?.codigo ?? '',
        nombre: sector?.nombre ?? '',
        descripcion: sector?.descripcion ?? '',
        activo: sector?.activo ?? true,
    });

    const editando = mode === 'edit';

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (editando && sector) {
            put(`/sectores/${sector.id}`, {
                preserveScroll: true,
            });

            return;
        }

        post('/sectores', {
            preserveScroll: true,
        });
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {/* Identificación del sector */}
            <section className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-3 border-b border-slate-200 bg-slate-50 px-5 py-4 dark:border-slate-800 dark:bg-slate-950/60">
                    <div className="flex size-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        <Building2 className="size-5" />
                    </div>

                    <div>
                        <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                            Información del sector
                        </h2>

                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            Datos de identificación del sector del cementerio.
                        </p>
                    </div>
                </div>

                <div className="grid gap-5 p-5 md:grid-cols-2">
                    {/* Código */}
                    <div>
                        <label htmlFor="codigo" className={labelClass}>
                            Código del sector{' '}
                            <span className="text-red-600">*</span>
                        </label>

                        <input
                            id="codigo"
                            type="text"
                            value={data.codigo}
                            onChange={(event) =>
                                setData('codigo', event.target.value)
                            }
                            maxLength={30}
                            required
                            autoFocus={!editando}
                            placeholder="Ej. SEC-001"
                            aria-invalid={Boolean(errors.codigo)}
                            aria-describedby={
                                errors.codigo ? 'codigo-error' : undefined
                            }
                            className={inputClass}
                        />

                        {errors.codigo && (
                            <p
                                id="codigo-error"
                                className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
                            >
                                {errors.codigo}
                            </p>
                        )}

                        <p className="mt-1.5 text-xs text-slate-400">
                            Código único para identificar el sector.
                        </p>
                    </div>

                    {/* Nombre */}
                    <div>
                        <label htmlFor="nombre" className={labelClass}>
                            Nombre del sector{' '}
                            <span className="text-red-600">*</span>
                        </label>

                        <input
                            id="nombre"
                            type="text"
                            value={data.nombre}
                            onChange={(event) =>
                                setData('nombre', event.target.value)
                            }
                            maxLength={150}
                            required
                            placeholder="Ej. Sector A"
                            aria-invalid={Boolean(errors.nombre)}
                            aria-describedby={
                                errors.nombre ? 'nombre-error' : undefined
                            }
                            className={inputClass}
                        />

                        {errors.nombre && (
                            <p
                                id="nombre-error"
                                className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
                            >
                                {errors.nombre}
                            </p>
                        )}
                    </div>
                </div>
            </section>

            {/* Descripción */}
            <section className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-3 border-b border-slate-200 bg-slate-50 px-5 py-4 dark:border-slate-800 dark:bg-slate-950/60">
                    <div className="flex size-9 items-center justify-center rounded-lg bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                        <FileText className="size-5" />
                    </div>

                    <div>
                        <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                            Descripción del sector
                        </h2>

                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            Información complementaria sobre su ubicación o
                            características.
                        </p>
                    </div>
                </div>

                <div className="p-5">
                    <label htmlFor="descripcion" className={labelClass}>
                        Descripción
                    </label>

                    <textarea
                        id="descripcion"
                        value={data.descripcion}
                        onChange={(event) =>
                            setData('descripcion', event.target.value)
                        }
                        maxLength={1000}
                        rows={4}
                        placeholder="Describe brevemente la ubicación o características del sector..."
                        aria-invalid={Boolean(errors.descripcion)}
                        aria-describedby={
                            errors.descripcion
                                ? 'descripcion-error'
                                : 'descripcion-ayuda'
                        }
                        className={textareaClass}
                    />

                    <div className="mt-1.5 flex items-start justify-between gap-3">
                        {errors.descripcion ? (
                            <p
                                id="descripcion-error"
                                className="text-xs font-medium text-red-600 dark:text-red-400"
                            >
                                {errors.descripcion}
                            </p>
                        ) : (
                            <p
                                id="descripcion-ayuda"
                                className="text-xs text-slate-400"
                            >
                                Campo opcional.
                            </p>
                        )}

                        <span className="shrink-0 text-xs tabular-nums text-slate-400">
                            {data.descripcion.length}/1000
                        </span>
                    </div>
                </div>
            </section>

            {/* Estado */}
            <section className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-3 border-b border-slate-200 bg-slate-50 px-5 py-4 dark:border-slate-800 dark:bg-slate-950/60">
                    <div className="flex size-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        <ShieldCheck className="size-5" />
                    </div>

                    <div>
                        <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                            Estado del sector
                        </h2>

                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            Define si el sector estará habilitado para la
                            gestión.
                        </p>
                    </div>
                </div>

                <div className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                    <div>
                        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                            {data.activo ? 'Sector activo' : 'Sector inactivo'}
                        </p>

                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            {data.activo
                                ? 'El sector está habilitado para la gestión del cementerio.'
                                : 'El sector está deshabilitado para nuevas gestiones.'}
                        </p>

                        {errors.activo && (
                            <p className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                                {errors.activo}
                            </p>
                        )}
                    </div>

                    <label className="inline-flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800">
                        <input
                            type="checkbox"
                            checked={data.activo}
                            onChange={(event) =>
                                setData('activo', event.target.checked)
                            }
                            aria-label="Estado activo del sector"
                            className="size-4 rounded border-slate-300 accent-emerald-700 focus:ring-emerald-700 dark:border-slate-600"
                        />

                        <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                            {data.activo ? 'Habilitado' : 'Deshabilitado'}
                        </span>
                    </label>
                </div>
            </section>

            {/* Nota informativa */}
            <div className="flex items-start gap-2 rounded-lg border border-emerald-200/70 bg-emerald-50/50 px-4 py-3 dark:border-emerald-900/50 dark:bg-emerald-950/20">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-emerald-800 dark:text-emerald-400" />

                <p className="text-xs leading-relaxed text-emerald-900/80 dark:text-emerald-300/80">
                    La información del sector forma parte de la organización
                    administrativa del Cementerio General de Viacha. Verifique
                    los datos antes de guardar.
                </p>
            </div>

            {/* Acciones */}
            <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 dark:border-slate-800 sm:flex-row sm:justify-end">
                <Link
                    href="/sectores"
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
                          : 'Registrar sector'}
                </button>
            </div>
        </form>
    );
}
