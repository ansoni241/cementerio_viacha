
import { useForm, Link } from '@inertiajs/react';
import type { FormEvent } from 'react';
import {
    AlertCircle,
    Building2,
    ClipboardList,
    FileText,
    LoaderCircle,
    MapPin,
    Save,
    ShieldCheck,
    X,
} from 'lucide-react';

type Sector = {
    id: number;
    codigo: string;
    nombre: string;
    activo?: boolean;
};

type Espacio = {
    id: number;
    sector_id: number;
    codigo: string;
    tipo_espacio: string;
    fila: string | null;
    numero: string | null;
    estado: string;
    observaciones: string | null;
};

type EspacioFormData = {
    sector_id: string;
    codigo: string;
    tipo_espacio: string;
    fila: string;
    numero: string;
    estado: string;
    observaciones: string;
};

interface FormProps {
    mode: 'create' | 'edit';
    sectores: Sector[];
    estados: string[];
    espacio?: Espacio;
}

const nombresEstados: Record<string, string> = {
    disponible: 'Disponible',
    reservado: 'Reservado',
    ocupado: 'Ocupado',
    en_revision: 'En revisión',
};

const descripcionesEstados: Record<string, string> = {
    disponible: 'El espacio está habilitado para una futura asignación.',
    reservado: 'El espacio se encuentra reservado mediante una operación.',
    ocupado: 'El espacio se encuentra actualmente ocupado.',
    en_revision: 'El espacio requiere una revisión administrativa.',
};

const estilosEstados: Record<string, string> = {
    disponible:
        'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300',
    reservado:
        'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300',
    ocupado:
        'border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300',
    en_revision:
        'border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
};

const inputClass =
    'h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500';

const labelClass =
    'mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-300';

const textareaClass =
    'w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500';

export default function EspacioForm({
    mode,
    sectores,
    estados,
    espacio,
}: FormProps) {
    const {
        data,
        setData,
        post,
        put,
        processing,
        errors,
    } = useForm<EspacioFormData>({
        sector_id: espacio ? String(espacio.sector_id) : '',
        codigo: espacio?.codigo ?? '',
        tipo_espacio: espacio?.tipo_espacio ?? '',
        fila: espacio?.fila ?? '',
        numero: espacio?.numero ?? '',
        estado: espacio?.estado ?? 'disponible',
        observaciones: espacio?.observaciones ?? '',
    });

    const editando = mode === 'edit';

    const estadoBloqueado =
        editando &&
        (espacio?.estado === 'ocupado' ||
            espacio?.estado === 'reservado');

    const estadoActual =
        nombresEstados[data.estado] ?? data.estado;

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (editando && espacio) {
            put(`/espacios/${espacio.id}`, {
                preserveScroll: true,
            });

            return;
        }

        post('/espacios', {
            preserveScroll: true,
        });
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {/* Identificación del espacio */}
            <section className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-3 border-b border-slate-200 bg-slate-50 px-5 py-4 dark:border-slate-800 dark:bg-slate-950/60">
                    <div className="flex size-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        <Building2 className="size-5" />
                    </div>

                    <div>
                        <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                            Identificación del espacio
                        </h2>

                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            Define el sector y los datos de identificación
                            del espacio.
                        </p>
                    </div>
                </div>

                <div className="grid gap-5 p-5 md:grid-cols-2">
                    {/* Sector */}
                    <div className="md:col-span-2">
                        <label htmlFor="sector_id" className={labelClass}>
                            Sector del cementerio{' '}
                            <span className="text-red-600">*</span>
                        </label>

                        <select
                            id="sector_id"
                            value={data.sector_id}
                            onChange={(event) =>
                                setData('sector_id', event.target.value)
                            }
                            required
                            aria-invalid={Boolean(errors.sector_id)}
                            aria-describedby={
                                errors.sector_id
                                    ? 'sector-error'
                                    : 'sector-ayuda'
                            }
                            className={inputClass}
                        >
                            <option value="">Selecciona un sector</option>

                            {sectores.map((sector) => (
                                <option
                                    key={sector.id}
                                    value={sector.id}
                                >
                                    {sector.codigo} - {sector.nombre}
                                    {sector.activo === false
                                        ? ' (Inactivo)'
                                        : ''}
                                </option>
                            ))}
                        </select>

                        {errors.sector_id ? (
                            <p
                                id="sector-error"
                                className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
                            >
                                {errors.sector_id}
                            </p>
                        ) : (
                            <p
                                id="sector-ayuda"
                                className="mt-1.5 text-xs text-slate-400"
                            >
                                El espacio quedará asociado al sector
                                seleccionado.
                            </p>
                        )}
                    </div>

                    {/* Código */}
                    <div>
                        <label htmlFor="codigo" className={labelClass}>
                            Código del espacio{' '}
                            <span className="text-red-600">*</span>
                        </label>

                        <input
                            id="codigo"
                            type="text"
                            value={data.codigo}
                            onChange={(event) =>
                                setData('codigo', event.target.value)
                            }
                            maxLength={50}
                            required
                            autoFocus={!editando}
                            placeholder="Ej. A-001"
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
                                Debe ser único dentro del sector.
                            </p>
                        )}
                    </div>

                    {/* Tipo de espacio */}
                    <div>
                        <label
                            htmlFor="tipo_espacio"
                            className={labelClass}
                        >
                            Tipo de espacio{' '}
                            <span className="text-red-600">*</span>
                        </label>

                        <input
                            id="tipo_espacio"
                            type="text"
                            value={data.tipo_espacio}
                            onChange={(event) =>
                                setData('tipo_espacio', event.target.value)
                            }
                            maxLength={100}
                            required
                            placeholder="Ej. Mausoleo, nicho..."
                            aria-invalid={Boolean(errors.tipo_espacio)}
                            aria-describedby={
                                errors.tipo_espacio
                                    ? 'tipo-error'
                                    : 'tipo-ayuda'
                            }
                            className={inputClass}
                        />

                        {errors.tipo_espacio ? (
                            <p
                                id="tipo-error"
                                className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
                            >
                                {errors.tipo_espacio}
                            </p>
                        ) : (
                            <p
                                id="tipo-ayuda"
                                className="mt-1.5 text-xs text-slate-400"
                            >
                                Escribe el tipo correspondiente al espacio.
                            </p>
                        )}
                    </div>
                </div>
            </section>

            {/* Ubicación física */}
            <section className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-3 border-b border-slate-200 bg-slate-50 px-5 py-4 dark:border-slate-800 dark:bg-slate-950/60">
                    <div className="flex size-9 items-center justify-center rounded-lg bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                        <MapPin className="size-5" />
                    </div>

                    <div>
                        <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                            Ubicación física
                        </h2>

                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            Registra la fila y el número de referencia, si
                            corresponde.
                        </p>
                    </div>
                </div>

                <div className="grid gap-5 p-5 md:grid-cols-2">
                    {/* Fila */}
                    <div>
                        <label htmlFor="fila" className={labelClass}>
                            Fila
                        </label>

                        <input
                            id="fila"
                            type="text"
                            value={data.fila}
                            onChange={(event) =>
                                setData('fila', event.target.value)
                            }
                            maxLength={50}
                            placeholder="Ej. Fila 01"
                            aria-invalid={Boolean(errors.fila)}
                            className={inputClass}
                        />

                        {errors.fila && (
                            <p className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                                {errors.fila}
                            </p>
                        )}

                        <p className="mt-1.5 text-xs text-slate-400">
                            Campo opcional.
                        </p>
                    </div>

                    {/* Número */}
                    <div>
                        <label htmlFor="numero" className={labelClass}>
                            Número
                        </label>

                        <input
                            id="numero"
                            type="text"
                            value={data.numero}
                            onChange={(event) =>
                                setData('numero', event.target.value)
                            }
                            maxLength={50}
                            placeholder="Ej. 001"
                            aria-invalid={Boolean(errors.numero)}
                            className={inputClass}
                        />

                        {errors.numero && (
                            <p className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                                {errors.numero}
                            </p>
                        )}

                        <p className="mt-1.5 text-xs text-slate-400">
                            Campo opcional.
                        </p>
                    </div>
                </div>
            </section>

            {/* Estado */}
            <section className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-3 border-b border-slate-200 bg-slate-50 px-5 py-4 dark:border-slate-800 dark:bg-slate-950/60">
                    <div className="flex size-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        <ClipboardList className="size-5" />
                    </div>

                    <div>
                        <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                            Estado del espacio
                        </h2>

                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            Selecciona la situación actual del espacio.
                        </p>
                    </div>
                </div>

                <div className="space-y-4 p-5">
                    {estadoBloqueado && (
                        <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-300">
                            <AlertCircle className="mt-0.5 size-4 shrink-0" />

                            <p className="text-xs leading-relaxed">
                                Este espacio está {estadoActual.toLowerCase()}.
                                Su estado no puede modificarse desde este
                                formulario; debe resolverse mediante su
                                operación correspondiente.
                            </p>
                        </div>
                    )}

                    <div className="grid gap-3 sm:grid-cols-2">
                        {estados.map((item) => {
                            const seleccionado = data.estado === item;

                            const bloqueado =
                                estadoBloqueado &&
                                item !== espacio?.estado;

                            return (
                                <label
                                    key={item}
                                    className={`flex items-start gap-3 rounded-xl border p-3 transition ${
                                        seleccionado
                                            ? 'border-emerald-700 bg-emerald-50/70 ring-1 ring-emerald-700/20 dark:border-emerald-600 dark:bg-emerald-950/30'
                                            : 'border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-950'
                                    } ${
                                        bloqueado
                                            ? 'cursor-not-allowed opacity-40'
                                            : 'cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900'
                                    }`}
                                >
                                    <input
                                        type="radio"
                                        name="estado"
                                        value={item}
                                        checked={seleccionado}
                                        disabled={bloqueado}
                                        onChange={() =>
                                            setData('estado', item)
                                        }
                                        className="mt-1 size-4 accent-emerald-700"
                                    />

                                    <span className="min-w-0 flex-1">
                                        <span className="flex flex-wrap items-center gap-2">
                                            <span
                                                className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${
                                                    estilosEstados[item] ??
                                                    'border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                                }`}
                                            >
                                                {nombresEstados[item] ?? item}
                                            </span>

                                            {seleccionado && (
                                                <span className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                                                    Seleccionado
                                                </span>
                                            )}
                                        </span>

                                        <span className="mt-2 block text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                                            {descripcionesEstados[item] ??
                                                'Estado del espacio.'}
                                        </span>
                                    </span>
                                </label>
                            );
                        })}
                    </div>

                    {errors.estado && (
                        <p className="text-xs font-medium text-red-600 dark:text-red-400">
                            {errors.estado}
                        </p>
                    )}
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
                            Información complementaria del espacio.
                        </p>
                    </div>
                </div>

                <div className="p-5">
                    <label
                        htmlFor="observaciones"
                        className={labelClass}
                    >
                        Descripción u observaciones
                    </label>

                    <textarea
                        id="observaciones"
                        value={data.observaciones}
                        onChange={(event) =>
                            setData('observaciones', event.target.value)
                        }
                        maxLength={1000}
                        rows={4}
                        placeholder="Registra alguna característica o información adicional del espacio..."
                        aria-invalid={Boolean(errors.observaciones)}
                        className={textareaClass}
                    />

                    <div className="mt-1.5 flex items-center justify-between gap-3">
                        {errors.observaciones ? (
                            <p className="text-xs font-medium text-red-600 dark:text-red-400">
                                {errors.observaciones}
                            </p>
                        ) : (
                            <p className="text-xs text-slate-400">
                                Campo opcional.
                            </p>
                        )}

                        <span className="shrink-0 text-xs tabular-nums text-slate-400">
                            {data.observaciones.length}/1000
                        </span>
                    </div>
                </div>
            </section>

            {/* Nota institucional */}
            <div className="flex items-start gap-2 rounded-lg border border-emerald-200/70 bg-emerald-50/50 px-4 py-3 dark:border-emerald-900/50 dark:bg-emerald-950/20">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-emerald-800 dark:text-emerald-400" />

                <p className="text-xs leading-relaxed text-emerald-900/80 dark:text-emerald-300/80">
                    La disponibilidad, reserva y ocupación de los espacios se
                    administran conforme a las operaciones registradas en el
                    Cementerio General de Viacha.
                </p>
            </div>

            {/* Acciones */}
            <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 dark:border-slate-800 sm:flex-row sm:justify-end">
                <Link
                    href="/espacios"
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
                          : 'Registrar espacio'}
                </button>
            </div>
        </form>
    );
}
