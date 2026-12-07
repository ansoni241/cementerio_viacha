
import { useForm, Link } from '@inertiajs/react';
import type { FormEvent } from 'react';
import {
    CalendarDays,
    FileText,
    Layers3,
    LoaderCircle,
    MapPin,
    Save,
    ShieldCheck,
    Tag,
    X,
    CheckCircle2,
} from 'lucide-react';

export type TipoServicio = {
    id: number;
    codigo: string;
    nombre: string;
    descripcion: string | null;
    categoria: string;
    requiere_espacio: boolean;
    genera_vigencia: boolean;
    activo: boolean;
};

type FormData = {
    codigo: string;
    nombre: string;
    descripcion: string;
    categoria: string;
    requiere_espacio: boolean;
    genera_vigencia: boolean;
    activo: boolean;
};

type Props = {
    mode: 'create' | 'edit';
    servicio?: TipoServicio;
    categorias: Record<string, string>;
};

const inputClass =
    'h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500';

const labelClass =
    'mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-300';

const textareaClass =
    'w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500';

export default function TipoServicioForm({
    mode,
    servicio,
    categorias,
}: Props) {
    const esEdicion = mode === 'edit';

    const {
        data,
        setData,
        post,
        put,
        processing,
        errors,
    } = useForm<FormData>({
        codigo: servicio?.codigo ?? '',
        nombre: servicio?.nombre ?? '',
        descripcion: servicio?.descripcion ?? '',
        categoria: servicio?.categoria ?? 'OTROS',
        requiere_espacio: servicio?.requiere_espacio ?? false,
        genera_vigencia: servicio?.genera_vigencia ?? false,
        activo: servicio?.activo ?? true,
    });

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (esEdicion && servicio) {
            put(`/tipo-servicios/${servicio.id}`, {
                preserveScroll: true,
            });
        } else {
            post('/tipo-servicios', {
                preserveScroll: true,
            });
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {/* Identificación */}
            <section className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-3 border-b border-slate-200 bg-slate-50 px-5 py-4 dark:border-slate-800 dark:bg-slate-950/60">
                    <div className="flex size-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        <Layers3 className="size-5" />
                    </div>

                    <div>
                        <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                            Identificación del servicio
                        </h2>

                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            Información principal del tipo de servicio.
                        </p>
                    </div>
                </div>

                <div className="grid gap-5 p-5 md:grid-cols-2">
                    {/* Código */}
                    <div>
                        <label htmlFor="codigo" className={labelClass}>
                            Código <span className="text-red-600">*</span>
                        </label>

                        <input
                            id="codigo"
                            type="text"
                            value={data.codigo}
                            onChange={(event) =>
                                setData(
                                    'codigo',
                                    event.target.value.toUpperCase(),
                                )
                            }
                            placeholder="Ej. REN-001"
                            maxLength={30}
                            required
                            autoFocus={!esEdicion}
                            aria-invalid={Boolean(errors.codigo)}
                            aria-describedby={
                                errors.codigo
                                    ? 'codigo-error'
                                    : 'codigo-ayuda'
                            }
                            className={inputClass}
                        />

                        {errors.codigo ? (
                            <p
                                id="codigo-error"
                                className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
                            >
                                {errors.codigo}
                            </p>
                        ) : (
                            <p
                                id="codigo-ayuda"
                                className="mt-1.5 text-xs text-slate-400"
                            >
                                Código único para identificar el servicio.
                            </p>
                        )}
                    </div>

                    {/* Nombre */}
                    <div>
                        <label htmlFor="nombre" className={labelClass}>
                            Nombre del servicio{' '}
                            <span className="text-red-600">*</span>
                        </label>

                        <input
                            id="nombre"
                            type="text"
                            value={data.nombre}
                            onChange={(event) =>
                                setData('nombre', event.target.value)
                            }
                            placeholder="Nombre del servicio"
                            maxLength={150}
                            required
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

                    {/* Categoría */}
                    <div className="md:col-span-2">
                        <label
                            htmlFor="categoria"
                            className={`${labelClass} flex items-center gap-2`}
                        >
                            <Tag className="size-4 text-emerald-700 dark:text-emerald-400" />
                            Categoría del servicio{' '}
                            <span className="text-red-600">*</span>
                        </label>

                        <select
                            id="categoria"
                            value={data.categoria}
                            onChange={(event) =>
                                setData('categoria', event.target.value)
                            }
                            required
                            aria-invalid={Boolean(errors.categoria)}
                            className={inputClass}
                        >
                            <option value="" disabled>
                                Selecciona una categoría
                            </option>

                            {Object.entries(categorias).map(
                                ([codigo, nombre]) => (
                                    <option key={codigo} value={codigo}>
                                        {nombre}
                                    </option>
                                ),
                            )}
                        </select>

                        {errors.categoria && (
                            <p className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                                {errors.categoria}
                            </p>
                        )}

                        <div className="mt-3 flex items-start gap-2 rounded-lg border border-blue-200 bg-blue-50/70 p-3 dark:border-blue-900/60 dark:bg-blue-950/30">
                            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-blue-700 dark:text-blue-400" />

                            <p className="text-xs leading-relaxed text-blue-900/80 dark:text-blue-300/80">
                                Las categorías están definidas por el sistema.
                                Selecciona la que corresponda al servicio; no
                                se admiten categorías personalizadas.
                            </p>
                        </div>
                    </div>

                    {/* Descripción */}
                    <div className="md:col-span-2">
                        <label
                            htmlFor="descripcion"
                            className={`${labelClass} flex items-center gap-2`}
                        >
                            <FileText className="size-4 text-slate-400" />
                            Descripción
                        </label>

                        <textarea
                            id="descripcion"
                            value={data.descripcion}
                            onChange={(event) =>
                                setData('descripcion', event.target.value)
                            }
                            placeholder="Describe brevemente el servicio..."
                            rows={4}
                            aria-invalid={Boolean(errors.descripcion)}
                            className={textareaClass}
                        />

                        {errors.descripcion && (
                            <p className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                                {errors.descripcion}
                            </p>
                        )}

                        <p className="mt-1.5 text-xs text-slate-400">
                            Campo opcional.
                        </p>
                    </div>
                </div>
            </section>

            {/* Características */}
            <section className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-3 border-b border-slate-200 bg-slate-50 px-5 py-4 dark:border-slate-800 dark:bg-slate-950/60">
                    <div className="flex size-9 items-center justify-center rounded-lg bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                        <MapPin className="size-5" />
                    </div>

                    <div>
                        <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                            Características del servicio
                        </h2>

                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            Define los requisitos operativos del servicio.
                        </p>
                    </div>
                </div>

                <div className="grid gap-4 p-5 md:grid-cols-2">
                    {/* Requiere espacio */}
                    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:hover:bg-slate-900">
                        <input
                            type="checkbox"
                            checked={data.requiere_espacio}
                            onChange={(event) =>
                                setData(
                                    'requiere_espacio',
                                    event.target.checked,
                                )
                            }
                            aria-invalid={Boolean(errors.requiere_espacio)}
                            className="mt-1 size-4 rounded border-slate-300 accent-emerald-700 dark:border-slate-600"
                        />

                        <span className="min-w-0 flex-1">
                            <span className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
                                <MapPin className="size-4 text-emerald-700 dark:text-emerald-400" />
                                Requiere espacio
                            </span>

                            <span className="mt-2 block text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                                Indica si para realizar este servicio se debe
                                seleccionar un espacio del cementerio.
                            </span>
                        </span>
                    </label>

                    {/* Genera vigencia */}
                    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:hover:bg-slate-900">
                        <input
                            type="checkbox"
                            checked={data.genera_vigencia}
                            onChange={(event) =>
                                setData(
                                    'genera_vigencia',
                                    event.target.checked,
                                )
                            }
                            aria-invalid={Boolean(errors.genera_vigencia)}
                            className="mt-1 size-4 rounded border-slate-300 accent-emerald-700 dark:border-slate-600"
                        />

                        <span className="min-w-0 flex-1">
                            <span className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
                                <CalendarDays className="size-4 text-emerald-700 dark:text-emerald-400" />
                                Genera vigencia
                            </span>

                            <span className="mt-2 block text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                                Indica si este servicio debe generar un período
                                de vigencia mediante sus reglas correspondientes.
                            </span>
                        </span>
                    </label>

                    {errors.requiere_espacio && (
                        <p className="text-xs font-medium text-red-600 dark:text-red-400 md:col-span-2">
                            {errors.requiere_espacio}
                        </p>
                    )}

                    {errors.genera_vigencia && (
                        <p className="text-xs font-medium text-red-600 dark:text-red-400 md:col-span-2">
                            {errors.genera_vigencia}
                        </p>
                    )}
                </div>

                {data.genera_vigencia && (
                    <div className="mx-5 mb-5 flex items-start gap-2 rounded-lg border border-blue-200 bg-blue-50/70 p-3 dark:border-blue-900/60 dark:bg-blue-950/30">
                        <CalendarDays className="mt-0.5 size-4 shrink-0 text-blue-700 dark:text-blue-400" />

                        <p className="text-xs leading-relaxed text-blue-900/80 dark:text-blue-300/80">
                            Este servicio requiere una regla de vigencia
                            activa para calcular sus períodos al momento de
                            registrar operaciones.
                        </p>
                    </div>
                )}
            </section>

            {/* Estado */}
            <section className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-3 border-b border-slate-200 bg-slate-50 px-5 py-4 dark:border-slate-800 dark:bg-slate-950/60">
                    <div className="flex size-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        <CheckCircle2 className="size-5" />
                    </div>

                    <div>
                        <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                            Estado del servicio
                        </h2>

                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            Controla su disponibilidad para nuevas operaciones.
                        </p>
                    </div>
                </div>

                <div className="p-5">
                    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:hover:bg-slate-900">
                        <input
                            type="checkbox"
                            checked={data.activo}
                            onChange={(event) =>
                                setData('activo', event.target.checked)
                            }
                            aria-invalid={Boolean(errors.activo)}
                            className="mt-1 size-4 rounded border-slate-300 accent-emerald-700 dark:border-slate-600"
                        />

                        <span>
                            <span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">
                                {data.activo
                                    ? 'Servicio activo'
                                    : 'Servicio inactivo'}
                            </span>

                            <span className="mt-1 block text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                                {data.activo
                                    ? 'El servicio estará disponible para nuevas operaciones.'
                                    : 'El servicio no estará disponible para nuevas operaciones.'}
                            </span>
                        </span>
                    </label>

                    {errors.activo && (
                        <p className="mt-2 text-xs font-medium text-red-600 dark:text-red-400">
                            {errors.activo}
                        </p>
                    )}
                </div>
            </section>

            {/* Nota institucional */}
            <div className="flex items-start gap-2 rounded-lg border border-emerald-200/70 bg-emerald-50/50 px-4 py-3 dark:border-emerald-900/50 dark:bg-emerald-950/20">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-emerald-800 dark:text-emerald-400" />

                <p className="text-xs leading-relaxed text-emerald-900/80 dark:text-emerald-300/80">
                    La configuración del tipo de servicio determina sus
                    características operativas dentro del Cementerio General
                    de Viacha. Verifique los datos antes de guardar.
                </p>
            </div>

            {/* Acciones */}
            <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 dark:border-slate-800 sm:flex-row sm:justify-end">
                <Link
                    href="/tipo-servicios"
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
                        : esEdicion
                          ? 'Actualizar servicio'
                          : 'Registrar servicio'}
                </button>
            </div>
        </form>
    );
}
