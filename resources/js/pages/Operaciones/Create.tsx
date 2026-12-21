import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import {
    AlertCircle,
    ArrowLeft,
    BadgeCheck,
    CalendarDays,
    CheckCircle2,
    ClipboardList,
    FilePlus2,
    FileText,
    Info,
    LoaderCircle,
    Plus,
    Save,
    ShieldCheck,
    Trash2,
    UserRound,
    Users,
    XCircle,
} from 'lucide-react';

type Contribuyente = {
    id: number;
    tipo_documento: string | null;
    numero_documento: string | null;
    nombres: string;
    apellidos: string | null;
};

type Difunto = {
    id: number;
    nombres: string;
    apellidos: string | null;
    fecha_fallecimiento: string | null;
};

type Servicio = {
    id: number;
    codigo: string;
    nombre: string;
    descripcion: string | null;
    categoria: string;
    requiere_espacio: boolean;
    genera_vigencia: boolean;
    regla_vigencia_activa: boolean;
};

type Espacio = {
    id: number;
    sector_id: number;
    codigo: string;
    tipo_espacio: string;
    estado: string;
    sector?: {
        id: number;
        nombre: string;
    } | null;
};

type DetalleForm = {
    tipo_servicio_id: string;
    espacio_id: string;
    descripcion: string;
    cantidad: number;
};

type FormData = {
    contribuyente_id: string;
    difunto_id: string;
    fecha_operacion: string;
    observaciones: string;
    detalles: DetalleForm[];
};

type Props = {
    contribuyentes: Contribuyente[];
    difuntos: Difunto[];
    servicios: Servicio[];
    espacios: Espacio[];
};

const hoy = () => {
    const fecha = new Date();
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');

    return `${anio}-${mes}-${dia}`;
};

const categorias: Record<string, string> = {
    ASIGNACION: 'Asignación de espacio',
    RENOVACION: 'Renovación',
    MANTENIMIENTO: 'Mantenimiento y limpieza',
    ADMINISTRATIVO: 'Servicios administrativos',
    OTROS: 'Otros servicios',
};

const nuevoDetalle = (): DetalleForm => ({
    tipo_servicio_id: '',
    espacio_id: '',
    descripcion: '',
    cantidad: 1,
});

const inputClassName =
    'h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500 dark:disabled:bg-slate-900';

const labelClassName =
    'mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300';

const errorClassName =
    'mt-1.5 text-xs font-medium text-red-600 dark:text-red-400';

const sectionClassName =
    'overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900';

function SeccionEncabezado({
    numero,
    titulo,
    descripcion,
    icono: Icono,
}: {
    numero?: string;
    titulo: string;
    descripcion: string;
    icono: typeof UserRound;
}) {
    return (
        <div className="flex items-center gap-3 border-b border-slate-200 p-4 dark:border-slate-800">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                <Icono className="size-5" />
            </div>

            <div className="min-w-0">
                <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {numero && `${numero}. `}
                    {titulo}
                </h2>

                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {descripcion}
                </p>
            </div>
        </div>
    );
}

export default function Create({
    contribuyentes,
    difuntos,
    servicios,
    espacios,
}: Props) {
    const {
        data,
        setData,
        post,
        processing,
        errors,
    } = useForm<FormData>({
        contribuyente_id: '',
        difunto_id: '',
        fecha_operacion: hoy(),
        observaciones: '',
        detalles: [nuevoDetalle()],
    });

    /*
    |--------------------------------------------------------------------------
    | Contribuyente seleccionado
    |--------------------------------------------------------------------------
    */

    const contribuyenteSeleccionado = contribuyentes.find(
        (persona) =>
            String(persona.id) === data.contribuyente_id,
    );

    /*
    |--------------------------------------------------------------------------
    | Actualizar detalles
    |--------------------------------------------------------------------------
    */

    function actualizarDetalle(
        indice: number,
        cambios: Partial<DetalleForm>,
    ) {
        const nuevos = data.detalles.map((detalle, i) =>
            i === indice
                ? { ...detalle, ...cambios }
                : detalle,
        );

        setData('detalles', nuevos);
    }

    /*
    |--------------------------------------------------------------------------
    | Agregar servicio
    |--------------------------------------------------------------------------
    */

    function agregarDetalle() {
        setData('detalles', [
            ...data.detalles,
            nuevoDetalle(),
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | Eliminar servicio
    |--------------------------------------------------------------------------
    */

    function eliminarDetalle(indice: number) {
        if (data.detalles.length === 1) {
            return;
        }

        setData(
            'detalles',
            data.detalles.filter((_, i) => i !== indice),
        );
    }

    /*
    |--------------------------------------------------------------------------
    | Enviar formulario
    |--------------------------------------------------------------------------
    */

    function enviar(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        post('/operaciones', {
            preserveScroll: true,
        });
    }

    /*
    |--------------------------------------------------------------------------
    | Obtener espacios según el tipo de servicio
    |--------------------------------------------------------------------------
    */

    function obtenerEspacios(servicio?: Servicio): Espacio[] {
        if (!servicio) {
            return [];
        }

        if (servicio.categoria === 'ASIGNACION') {
            return espacios.filter(
                (espacio) => espacio.estado === 'disponible',
            );
        }

        if (
            servicio.categoria === 'RENOVACION' ||
            servicio.categoria === 'MANTENIMIENTO' ||
            (
                servicio.categoria === 'ADMINISTRATIVO' &&
                servicio.requiere_espacio
            )
        ) {
            return espacios.filter(
                (espacio) => espacio.estado === 'ocupado',
            );
        }

        return [];
    }

    /*
    |--------------------------------------------------------------------------
    | Errores generales
    |--------------------------------------------------------------------------
    */

    const errores = Object.entries(errors).filter(
        ([, mensaje]) =>
            typeof mensaje === 'string' &&
            mensaje.trim() !== '',
    );

    /*
    |--------------------------------------------------------------------------
    | Reglas de vigencia
    |--------------------------------------------------------------------------
    */

    const detallesSinRegla = data.detalles
        .map((detalle, indice) => ({
            indice,
            servicio: servicios.find(
                (item) =>
                    String(item.id) === detalle.tipo_servicio_id,
            ),
        }))
        .filter(
            (item) =>
                item.servicio?.genera_vigencia &&
                !item.servicio.regla_vigencia_activa,
        );

    const tieneReglasVigenciaPendientes =
        detallesSinRegla.length > 0;

    /*
    |--------------------------------------------------------------------------
    | Condiciones de registro
    |--------------------------------------------------------------------------
    */

    const puedeRegistrar =
        !processing &&
        contribuyentes.length > 0 &&
        servicios.length > 0 &&
        !tieneReglasVigenciaPendientes;

    return (
        <>
            <Head title="Registrar operación" />

            <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-4 sm:p-6">
                {/* ======================================================
                    ENCABEZADO
                ====================================================== */}

                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex items-start gap-3">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-950 text-white shadow-sm dark:bg-emerald-900">
                            <FilePlus2 className="size-6" />
                        </div>

                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                                    Registrar operación
                                </h1>

                                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                                    Nuevo registro
                                </span>
                            </div>

                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                Registra los datos del contribuyente y los
                                servicios solicitados en el Cementerio
                                General de Viacha.
                            </p>
                        </div>
                    </div>

                    <Link
                        href="/operaciones"
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                        <ArrowLeft className="size-4" />
                        Volver a operaciones
                    </Link>
                </div>

                {/* ======================================================
                    INFORMACIÓN DEL REGISTRO
                ====================================================== */}

                <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        <CalendarDays className="size-4" />
                    </div>

                    <div>
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                            Fecha de registro de la operación
                        </p>

                        <p className="mt-0.5 text-sm font-semibold text-slate-800 dark:text-slate-100">
                            {new Date(
                                `${data.fecha_operacion}T12:00:00`,
                            ).toLocaleDateString('es-BO', {
                                day: '2-digit',
                                month: 'long',
                                year: 'numeric',
                            })}
                        </p>
                    </div>

                    <div className="ml-auto flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 dark:border-emerald-800 dark:bg-emerald-950/60">
                        <span className="size-2 rounded-full bg-emerald-600 dark:bg-emerald-400" />

                        <span className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                            En creación
                        </span>
                    </div>
                </div>

                {/* ======================================================
                    ERRORES GENERALES
                ====================================================== */}

                {errores.length > 0 && (
                    <div
                        className="overflow-hidden rounded-xl border border-red-200 bg-red-50 shadow-sm dark:border-red-900/60 dark:bg-red-950/30"
                        role="alert"
                    >
                        <div className="flex items-start gap-3 p-4">
                            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400">
                                <AlertCircle className="size-5" />
                            </div>

                            <div className="min-w-0">
                                <h2 className="text-sm font-bold text-red-800 dark:text-red-300">
                                    No se pudo registrar la operación
                                </h2>

                                <p className="mt-1 text-xs text-red-700/80 dark:text-red-300/80">
                                    Revisa los siguientes datos antes de
                                    continuar:
                                </p>

                                <ul className="mt-3 space-y-1.5">
                                    {errores.map(([campo, mensaje]) => (
                                        <li
                                            key={campo}
                                            className="flex items-start gap-2 text-xs text-red-800 dark:text-red-300"
                                        >
                                            <span className="mt-1 size-1 shrink-0 rounded-full bg-red-600 dark:bg-red-400" />

                                            <span>{mensaje}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>
                )}

                <form
                    onSubmit={enviar}
                    className="flex flex-col gap-6"
                >
                    {/* ==================================================
                        1. DATOS GENERALES
                    ================================================== */}

                    <section className={sectionClassName}>
                        <SeccionEncabezado
                            numero="01"
                            titulo="Datos generales"
                            descripcion="Identificación del responsable y datos principales del trámite."
                            icono={UserRound}
                        />

                        <div className="grid gap-5 p-4 sm:p-5 md:grid-cols-2">
                            {/* Contribuyente */}
                            <div className="md:col-span-2">
                                <label
                                    htmlFor="contribuyente"
                                    className={labelClassName}
                                >
                                    Contribuyente responsable
                                    <span className="ml-1 text-red-600">
                                        *
                                    </span>
                                </label>

                                <select
                                    id="contribuyente"
                                    value={data.contribuyente_id}
                                    onChange={(event) =>
                                        setData(
                                            'contribuyente_id',
                                            event.target.value,
                                        )
                                    }
                                    required
                                    disabled={processing}
                                    className={inputClassName}
                                >
                                    <option value="">
                                        Seleccione un contribuyente
                                    </option>

                                    {contribuyentes.map((persona) => (
                                        <option
                                            key={persona.id}
                                            value={String(persona.id)}
                                        >
                                            {persona.nombres}{' '}
                                            {persona.apellidos ?? ''}
                                            {persona.numero_documento
                                                ? ` — ${persona.numero_documento}`
                                                : ''}
                                        </option>
                                    ))}
                                </select>

                                {errors.contribuyente_id && (
                                    <p className={errorClassName}>
                                        {errors.contribuyente_id}
                                    </p>
                                )}

                                {contribuyenteSeleccionado && (
                                    <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-lg border border-emerald-200 bg-emerald-50/60 p-3 dark:border-emerald-900/60 dark:bg-emerald-950/20">
                                        <div className="flex items-center gap-2">
                                            <BadgeCheck className="size-4 text-emerald-700 dark:text-emerald-400" />

                                            <span className="text-xs font-semibold text-emerald-900 dark:text-emerald-300">
                                                Contribuyente seleccionado
                                            </span>
                                        </div>

                                        <span className="text-xs text-slate-600 dark:text-slate-300">
                                            {contribuyenteSeleccionado.nombres}{' '}
                                            {contribuyenteSeleccionado.apellidos ?? ''}
                                        </span>

                                        <span className="text-xs text-slate-500 dark:text-slate-400">
                                            {contribuyenteSeleccionado.tipo_documento ?? 'Documento'}:{' '}
                                            {contribuyenteSeleccionado.numero_documento ?? 'No registrado'}
                                        </span>
                                    </div>
                                )}

                                {contribuyentes.length === 0 && (
                                    <div className="mt-3 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3 dark:border-amber-900/60 dark:bg-amber-950/20">
                                        <AlertCircle className="mt-0.5 size-4 shrink-0 text-amber-700 dark:text-amber-400" />

                                        <div>
                                            <p className="text-sm font-semibold text-amber-900 dark:text-amber-300">
                                                No hay contribuyentes disponibles
                                            </p>

                                            <p className="mt-1 text-xs text-amber-800/80 dark:text-amber-200/80">
                                                Registra y activa un contribuyente
                                                antes de crear una operación.
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Difunto */}
                            <div>
                                <label
                                    htmlFor="difunto"
                                    className={labelClassName}
                                >
                                    Difunto relacionado
                                </label>

                                <select
                                    id="difunto"
                                    value={data.difunto_id}
                                    onChange={(event) =>
                                        setData(
                                            'difunto_id',
                                            event.target.value,
                                        )
                                    }
                                    disabled={processing}
                                    className={inputClassName}
                                >
                                    <option value="">
                                        No corresponde
                                    </option>

                                    {difuntos.map((difunto) => (
                                        <option
                                            key={difunto.id}
                                            value={String(difunto.id)}
                                        >
                                            {difunto.nombres}{' '}
                                            {difunto.apellidos ?? ''}
                                        </option>
                                    ))}
                                </select>

                                {errors.difunto_id && (
                                    <p className={errorClassName}>
                                        {errors.difunto_id}
                                    </p>
                                )}

                                <p className="mt-1.5 text-xs text-slate-400 dark:text-slate-500">
                                    Selecciona el difunto cuando el trámite
                                    esté relacionado con una persona fallecida.
                                </p>
                            </div>

                            {/* Fecha */}
                            <div>
                                <label
                                    htmlFor="fecha"
                                    className={labelClassName}
                                >
                                    Fecha de operación
                                    <span className="ml-1 text-red-600">
                                        *
                                    </span>
                                </label>

                                <input
                                    id="fecha"
                                    type="date"
                                    value={data.fecha_operacion}
                                    onChange={(event) =>
                                        setData(
                                            'fecha_operacion',
                                            event.target.value,
                                        )
                                    }
                                    required
                                    disabled={processing}
                                    className={inputClassName}
                                />

                                {errors.fecha_operacion && (
                                    <p className={errorClassName}>
                                        {errors.fecha_operacion}
                                    </p>
                                )}
                            </div>

                            {/* Observaciones */}
                            <div className="md:col-span-2">
                                <label
                                    htmlFor="observaciones"
                                    className={labelClassName}
                                >
                                    Observaciones generales
                                </label>

                                <textarea
                                    id="observaciones"
                                    rows={3}
                                    value={data.observaciones}
                                    onChange={(event) =>
                                        setData(
                                            'observaciones',
                                            event.target.value,
                                        )
                                    }
                                    maxLength={2000}
                                    disabled={processing}
                                    placeholder="Registra observaciones adicionales relacionadas con el trámite..."
                                    className="min-h-24 w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500 dark:disabled:bg-slate-900"
                                />

                                {errors.observaciones && (
                                    <p className={errorClassName}>
                                        {errors.observaciones}
                                    </p>
                                )}

                                <p className="mt-1.5 text-right text-xs text-slate-400 dark:text-slate-500">
                                    {data.observaciones.length}/2000 caracteres
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* ==================================================
                        2. SERVICIOS SOLICITADOS
                    ================================================== */}

                    <section className={sectionClassName}>
                        <div className="flex flex-col justify-between gap-3 border-b border-slate-200 p-4 dark:border-slate-800 sm:flex-row sm:items-center">
                            <div className="flex items-center gap-3">
                                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                                    <ClipboardList className="size-5" />
                                </div>

                                <div>
                                    <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                                        Servicios solicitados
                                    </h2>

                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                        Registra los servicios que forman
                                        parte de esta operación.
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={agregarDetalle}
                                disabled={processing || servicios.length === 0}
                                className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 dark:hover:bg-emerald-950"
                            >
                                <Plus className="size-4" />
                                Agregar servicio
                            </button>
                        </div>

                        <div className="flex flex-col gap-4 p-4 sm:p-5">
                            {servicios.length === 0 && (
                                <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 dark:border-amber-900/60 dark:bg-amber-950/20">
                                    <AlertCircle className="mt-0.5 size-5 shrink-0 text-amber-700 dark:text-amber-400" />

                                    <div>
                                        <p className="text-sm font-semibold text-amber-900 dark:text-amber-300">
                                            No hay servicios disponibles
                                        </p>

                                        <p className="mt-1 text-xs text-amber-800/80 dark:text-amber-200/80">
                                            Debes registrar y activar un tipo
                                            de servicio antes de crear una
                                            operación.
                                        </p>
                                    </div>
                                </div>
                            )}

                            {data.detalles.map((detalle, indice) => {
                                const servicio = servicios.find(
                                    (item) =>
                                        String(item.id) ===
                                        detalle.tipo_servicio_id,
                                );

                                const espaciosDisponibles =
                                    obtenerEspacios(servicio);

                                const requiereEspacio =
                                    servicio?.requiere_espacio ?? false;

                                const sinReglaVigencia =
                                    Boolean(
                                        servicio?.genera_vigencia &&
                                        !servicio.regla_vigencia_activa,
                                    );

                                const categoria =
                                    servicio?.categoria;

                                const esAsignacion =
                                    categoria === 'ASIGNACION';

                                const esRenovacionOMantenimiento =
                                    categoria === 'RENOVACION' ||
                                    categoria === 'MANTENIMIENTO';

                                const esAdministrativoConEspacio =
                                    categoria === 'ADMINISTRATIVO' &&
                                    requiereEspacio;

                                const esEspacioOcupado =
                                    esRenovacionOMantenimiento ||
                                    esAdministrativoConEspacio;

                                const errorTipoServicio =
                                    errors[
                                    `detalles.${indice}.tipo_servicio_id` as keyof typeof errors
                                    ];

                                const errorEspacio =
                                    errors[
                                    `detalles.${indice}.espacio_id` as keyof typeof errors
                                    ];

                                return (
                                    <article
                                        key={indice}
                                        className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700"
                                    >
                                        {/* Encabezado del detalle */}
                                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-950">
                                            <div className="flex items-center gap-3">
                                                <div className="flex size-8 items-center justify-center rounded-lg bg-emerald-900 text-xs font-bold text-white dark:bg-emerald-700">
                                                    {String(indice + 1).padStart(2, '0')}
                                                </div>

                                                <div>
                                                    <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                                                        Servicio {indice + 1}
                                                    </h3>

                                                    <p className="text-xs text-slate-400 dark:text-slate-500">
                                                        Detalle de la operación
                                                    </p>
                                                </div>
                                            </div>

                                            {data.detalles.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        eliminarDetalle(indice)
                                                    }
                                                    disabled={processing}
                                                    className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-white px-2.5 text-xs font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-900 dark:bg-slate-900 dark:text-red-400 dark:hover:bg-red-950/40"
                                                >
                                                    <Trash2 className="size-3.5" />
                                                    Eliminar
                                                </button>
                                            )}
                                        </div>

                                        <div className="grid gap-5 p-4 sm:p-5 md:grid-cols-2">
                                            {/* Tipo de servicio */}
                                            <div className="md:col-span-2">
                                                <label
                                                    htmlFor={`tipo-servicio-${indice}`}
                                                    className={labelClassName}
                                                >
                                                    Tipo de servicio
                                                    <span className="ml-1 text-red-600">
                                                        *
                                                    </span>
                                                </label>

                                                <select
                                                    id={`tipo-servicio-${indice}`}
                                                    value={detalle.tipo_servicio_id}
                                                    onChange={(event) =>
                                                        actualizarDetalle(
                                                            indice,
                                                            {
                                                                tipo_servicio_id:
                                                                    event.target.value,
                                                                espacio_id: '',
                                                            },
                                                        )
                                                    }
                                                    required
                                                    disabled={processing}
                                                    className={inputClassName}
                                                >
                                                    <option value="">
                                                        Seleccione un servicio
                                                    </option>

                                                    {servicios.map((item) => (
                                                        <option
                                                            key={item.id}
                                                            value={String(item.id)}
                                                        >
                                                            {item.codigo} — {item.nombre}
                                                        </option>
                                                    ))}
                                                </select>

                                                {errorTipoServicio && (
                                                    <p className={errorClassName}>
                                                        {errorTipoServicio}
                                                    </p>
                                                )}

                                                {servicio && (
                                                    <div className="mt-3 flex flex-wrap items-center gap-2">
                                                        <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                                            {categorias[categoria ?? ''] ??
                                                                categoria}
                                                        </span>

                                                        {servicio.genera_vigencia && (
                                                            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-300">
                                                                <CalendarDays className="size-3.5" />
                                                                Genera vigencia
                                                            </span>
                                                        )}

                                                        {requiereEspacio && (
                                                            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                                                                <BadgeCheck className="size-3.5" />
                                                                Requiere espacio
                                                            </span>
                                                        )}
                                                    </div>
                                                )}

                                                {servicio?.descripcion && (
                                                    <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                                                        {servicio.descripcion}
                                                    </p>
                                                )}
                                            </div>

                                            {/* Advertencia de regla */}
                                            {sinReglaVigencia && (
                                                <div className="md:col-span-2">
                                                    <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 dark:border-amber-900/60 dark:bg-amber-950/20">
                                                        <AlertCircle className="mt-0.5 size-5 shrink-0 text-amber-700 dark:text-amber-400" />

                                                        <div>
                                                            <p className="text-sm font-semibold text-amber-900 dark:text-amber-300">
                                                                Regla de vigencia no configurada
                                                            </p>

                                                            <p className="mt-1 text-xs leading-relaxed text-amber-800/80 dark:text-amber-200/80">
                                                                Este servicio genera
                                                                vigencia, pero no
                                                                tiene una regla
                                                                activa. Debes
                                                                configurar su regla
                                                                antes de registrar
                                                                la operación.
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}

                                            {/* Espacio */}
                                            {requiereEspacio && (
                                                <div className="md:col-span-2">
                                                    <label
                                                        htmlFor={`espacio-${indice}`}
                                                        className={labelClassName}
                                                    >
                                                        {esAsignacion
                                                            ? 'Espacio disponible'
                                                            : 'Espacio ocupado'}

                                                        <span className="ml-1 text-red-600">
                                                            *
                                                        </span>
                                                    </label>

                                                    <select
                                                        id={`espacio-${indice}`}
                                                        value={detalle.espacio_id}
                                                        onChange={(event) =>
                                                            actualizarDetalle(
                                                                indice,
                                                                {
                                                                    espacio_id:
                                                                        event.target.value,
                                                                },
                                                            )
                                                        }
                                                        required
                                                        disabled={processing}
                                                        className={inputClassName}
                                                    >
                                                        <option value="">
                                                            Seleccione un espacio
                                                        </option>

                                                        {espaciosDisponibles.map(
                                                            (espacio) => (
                                                                <option
                                                                    key={espacio.id}
                                                                    value={String(espacio.id)}
                                                                >
                                                                    {espacio.codigo}
                                                                    {' — '}
                                                                    {espacio.tipo_espacio}
                                                                    {espacio.sector?.nombre
                                                                        ? ` — ${espacio.sector.nombre}`
                                                                        : ''}
                                                                </option>
                                                            ),
                                                        )}
                                                    </select>

                                                    {errorEspacio && (
                                                        <p className={errorClassName}>
                                                            {errorEspacio}
                                                        </p>
                                                    )}

                                                    {espaciosDisponibles.length === 0 && (
                                                        <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 dark:border-amber-900/60 dark:bg-amber-950/20">
                                                            <Info className="mt-0.5 size-4 shrink-0 text-amber-700 dark:text-amber-400" />

                                                            <p className="text-xs leading-relaxed text-amber-800 dark:text-amber-300">
                                                                {esAsignacion
                                                                    ? 'No existen espacios disponibles para asignación.'
                                                                    : esEspacioOcupado
                                                                        ? 'No existen espacios ocupados disponibles para este servicio.'
                                                                        : 'La categoría del servicio no tiene definida una condición de selección de espacios.'}
                                                            </p>
                                                        </div>
                                                    )}

                                                    {esEspacioOcupado && (
                                                        <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">
                                                            Solo se mostrarán
                                                            espacios ocupados.
                                                            El servidor verificará
                                                            que el espacio
                                                            corresponda al titular.
                                                        </p>
                                                    )}
                                                </div>
                                            )}

                                            {/* Cantidad */}
                                            <div>
                                                <label
                                                    htmlFor={`cantidad-${indice}`}
                                                    className={labelClassName}
                                                >
                                                    Cantidad
                                                    <span className="ml-1 text-red-600">
                                                        *
                                                    </span>
                                                </label>

                                                <input
                                                    id={`cantidad-${indice}`}
                                                    type="number"
                                                    min={1}
                                                    max={requiereEspacio ? 1 : 10000}
                                                    step={1}
                                                    required
                                                    value={detalle.cantidad}
                                                    onChange={(event) =>
                                                        actualizarDetalle(
                                                            indice,
                                                            {
                                                                cantidad: Math.max(
                                                                    1,
                                                                    Number(event.target.value),
                                                                ),
                                                            },
                                                        )
                                                    }
                                                    disabled={
                                                        processing ||
                                                        requiereEspacio
                                                    }
                                                    className={inputClassName}
                                                />

                                                {requiereEspacio && (
                                                    <p className="mt-1.5 text-xs text-slate-400 dark:text-slate-500">
                                                        La cantidad corresponde
                                                        a un espacio.
                                                    </p>
                                                )}
                                            </div>

                                            {/* Descripción */}
                                            <div>
                                                <label
                                                    htmlFor={`descripcion-${indice}`}
                                                    className={labelClassName}
                                                >
                                                    Descripción adicional
                                                </label>

                                                <input
                                                    id={`descripcion-${indice}`}
                                                    type="text"
                                                    maxLength={255}
                                                    value={detalle.descripcion}
                                                    onChange={(event) =>
                                                        actualizarDetalle(
                                                            indice,
                                                            {
                                                                descripcion:
                                                                    event.target.value,
                                                            },
                                                        )
                                                    }
                                                    disabled={processing}
                                                    placeholder={
                                                        servicio?.nombre ??
                                                        'Descripción del servicio'
                                                    }
                                                    className={inputClassName}
                                                />
                                            </div>

                                            {/* Errores del detalle */}
                                            {errors[
                                                `detalles.${indice}.cantidad` as keyof typeof errors
                                            ] && (
                                                    <p className={`md:col-span-2 ${errorClassName}`}>
                                                        {
                                                            errors[
                                                            `detalles.${indice}.cantidad` as keyof typeof errors
                                                            ]
                                                        }
                                                    </p>
                                                )}

                                            {errors[
                                                `detalles.${indice}.descripcion` as keyof typeof errors
                                            ] && (
                                                    <p className={`md:col-span-2 ${errorClassName}`}>
                                                        {
                                                            errors[
                                                            `detalles.${indice}.descripcion` as keyof typeof errors
                                                            ]
                                                        }
                                                    </p>
                                                )}
                                        </div>
                                    </article>
                                );
                            })}

                            {errors.detalles && (
                                <p className={errorClassName}>
                                    {errors.detalles}
                                </p>
                            )}

                            {/* Información de cálculo */}
                            <div className="flex items-start gap-3 rounded-xl border border-emerald-200/70 bg-emerald-50/50 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/20">
                                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                                    <Info className="size-5" />
                                </div>

                                <div>
                                    <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-300">
                                        Cálculo de importes
                                    </p>

                                    <p className="mt-1 text-xs leading-relaxed text-emerald-900/80 dark:text-emerald-300/80">
                                        Los importes definitivos serán
                                        calculados automáticamente en el
                                        servidor utilizando las tarifas
                                        vigentes en la fecha de la operación.
                                        El usuario no modifica los precios
                                        desde este formulario.
                                    </p>
                                </div>
                            </div>

                            {/* Advertencia general de reglas */}
                            {tieneReglasVigenciaPendientes && (
                                <div className="overflow-hidden rounded-xl border border-amber-200 bg-amber-50 dark:border-amber-900/60 dark:bg-amber-950/20">
                                    <div className="flex items-start gap-3 p-4">
                                        <AlertCircle className="mt-0.5 size-5 shrink-0 text-amber-700 dark:text-amber-400" />

                                        <div>
                                            <p className="text-sm font-bold text-amber-900 dark:text-amber-300">
                                                No se puede registrar esta operación
                                            </p>

                                            <p className="mt-1 text-xs text-amber-800/80 dark:text-amber-200/80">
                                                Los siguientes servicios
                                                necesitan una regla de vigencia
                                                activa:
                                            </p>

                                            <ul className="mt-3 space-y-1.5">
                                                {detallesSinRegla.map(
                                                    ({ indice, servicio }) => (
                                                        <li
                                                            key={`${indice}-${servicio?.id}`}
                                                            className="flex items-start gap-2 text-xs font-medium text-amber-900 dark:text-amber-300"
                                                        >
                                                            <span className="mt-1 size-1 shrink-0 rounded-full bg-amber-700 dark:bg-amber-400" />

                                                            <span>
                                                                Servicio{' '}
                                                                {indice + 1}:{' '}
                                                                {servicio?.nombre}
                                                            </span>
                                                        </li>
                                                    ),
                                                )}
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </section>

                    {/* ==================================================
                        RESUMEN DEL REGISTRO
                    ================================================== */}

                    <section className={sectionClassName}>
                        <div className="flex items-center gap-3 border-b border-slate-200 p-4 dark:border-slate-800">
                            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                                <FileText className="size-5" />
                            </div>

                            <div>
                                <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                                    Resumen de la operación
                                </h2>

                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    Verifica los datos antes de registrar.
                                </p>
                            </div>
                        </div>

                        <div className="grid gap-4 p-4 sm:grid-cols-3 sm:p-5">
                            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-950">
                                <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                                    <Users className="size-4" />

                                    <span className="text-xs font-medium">
                                        Contribuyente
                                    </span>
                                </div>

                                <p className="mt-2 truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                                    {contribuyenteSeleccionado
                                        ? `${contribuyenteSeleccionado.nombres} ${contribuyenteSeleccionado.apellidos ?? ''}`.trim()
                                        : 'Pendiente de selección'}
                                </p>
                            </div>

                            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-950">
                                <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                                    <ClipboardList className="size-4" />

                                    <span className="text-xs font-medium">
                                        Servicios incluidos
                                    </span>
                                </div>

                                <p className="mt-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
                                    {data.detalles.length}{' '}
                                    {data.detalles.length === 1
                                        ? 'servicio'
                                        : 'servicios'}
                                </p>
                            </div>

                            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-950">
                                <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                                    <CalendarDays className="size-4" />

                                    <span className="text-xs font-medium">
                                        Fecha de operación
                                    </span>
                                </div>

                                <p className="mt-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
                                    {data.fecha_operacion
                                        ? data.fecha_operacion.split('-').reverse().join('/')
                                        : 'Sin fecha'}
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* ==================================================
                        ACCIONES
                    ================================================== */}

                    <div className="flex flex-col-reverse justify-between gap-3 border-t border-slate-200 pt-5 dark:border-slate-800 sm:flex-row sm:items-center">
                        <Link
                            href="/operaciones"
                            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                            <ArrowLeft className="size-4" />
                            Cancelar
                        </Link>

                        <button
                            type="submit"
                            disabled={!puedeRegistrar}
                            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-emerald-900 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-700 dark:hover:bg-emerald-600"
                        >
                            {processing ? (
                                <>
                                    <LoaderCircle className="size-4 animate-spin" />
                                    Registrando...
                                </>
                            ) : (
                                <>
                                    <Save className="size-4" />
                                    Registrar operación
                                </>
                            )}
                        </button>
                    </div>

                    {/* Aviso de bloqueo */}
                    {!puedeRegistrar && !processing && (
                        <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 dark:border-amber-900/60 dark:bg-amber-950/20">
                            <AlertCircle className="mt-0.5 size-4 shrink-0 text-amber-700 dark:text-amber-400" />

                            <p className="text-xs leading-relaxed text-amber-900/80 dark:text-amber-300/80">
                                {contribuyentes.length === 0
                                    ? 'No puedes registrar la operación porque no hay contribuyentes activos disponibles.'
                                    : servicios.length === 0
                                        ? 'No puedes registrar la operación porque no existen servicios activos disponibles.'
                                        : tieneReglasVigenciaPendientes
                                            ? 'No puedes registrar la operación hasta configurar las reglas de vigencia pendientes.'
                                            : 'Revisa los datos del formulario antes de continuar.'}
                            </p>
                        </div>
                    )}
                </form>

                {/* Nota institucional */}
                <div className="flex items-start gap-2 rounded-lg border border-emerald-200/70 bg-emerald-50/50 px-4 py-3 dark:border-emerald-900/50 dark:bg-emerald-950/20">
                    <ShieldCheck className="mt-0.5 size-4 shrink-0 text-emerald-800 dark:text-emerald-400" />

                    <p className="text-xs leading-relaxed text-emerald-900/80 dark:text-emerald-300/80">
                        La operación será registrada conforme a las tarifas
                        y reglas de vigencia configuradas en el sistema.
                        Los importes y las fechas calculadas se determinan
                        desde el servidor para mantener la integridad de
                        los registros institucionales.
                    </p>
                </div>
            </div>
        </>
    );
}
