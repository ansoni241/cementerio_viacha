import { Head, Link, router, usePage } from '@inertiajs/react';
import { useEffect, useState, type FormEvent } from 'react';
import {
    AlarmClock,
    BadgeCheck,
    CalendarDays,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    CircleAlert,
    Clock3,
    FileText,
    Pencil,
    Plus,
    Power,
    Search,
    ShieldCheck,
    X,
    XCircle,
} from 'lucide-react';

import type { BreadcrumbItem } from '@/types';

type TipoServicio = {
    id: number;
    codigo: string;
    nombre: string;
    categoria: string;
    activo: boolean;
    genera_vigencia: boolean;
};

type Regla = {
    id: number;
    tipo_servicio_id: number;
    duracion_valor: number;
    duracion_unidad: string;
    requiere_renovacion: boolean;
    observaciones: string | null;
    activo: boolean;
    tipo_servicio: TipoServicio | null;
};

type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

type Estadisticas = {
    total: number;
    activas: number;
    inactivas: number;
    servicios_sin_regla: number;
    servicios_con_regla_inactiva: number;
};

type AuthProps = {
    roles?: string[];
    permissions?: string[];
};

type Props = {
    reglas: {
        data: Regla[];
        links: PaginationLink[];
        current_page: number;
        last_page: number;
        from: number | null;
        to: number | null;
        total: number;
    };
    estadisticas: Estadisticas;
    filtros?: {
        buscar?: string;
        estado?: string;
    } | null;
    unidades: Record<string, string>;
};

const rutaReglas = '/reglas-vigencia';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Reglas de vigencia',
        href: rutaReglas,
    },
];

function paginationLabel(label: string): string {
    return label
        .replace(/&laquo;|&#171;/g, '«')
        .replace(/&raquo;|&#187;/g, '»')
        .replace(/&amp;/g, '&')
        .replace(/<[^>]*>/g, '')
        .trim();
}

function categoriaTexto(categoria: string | undefined): string {
    const categorias: Record<string, string> = {
        ASIGNACION: 'Asignación',
        RENOVACION: 'Renovación',
        MANTENIMIENTO: 'Mantenimiento',
        ADMINISTRATIVO: 'Administrativo',
        OTROS: 'Otros',
    };

    if (!categoria) {
        return '—';
    }

    return categorias[categoria] ?? categoria;
}

function EstadoBadge({ activo }: { activo: boolean }) {
    return activo ? (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
            <BadgeCheck className="size-3.5" />
            Activa
        </span>
    ) : (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
            <XCircle className="size-3.5" />
            Inactiva
        </span>
    );
}

function RenovacionBadge({ requiere }: { requiere: boolean }) {
    return requiere ? (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
            <CheckCircle2 className="size-3.5" />
            Sí
        </span>
    ) : (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
            No
        </span>
    );
}

export default function Index({
    reglas,
    estadisticas,
    filtros,
    unidades,
}: Props) {
    // Valores seguros para los filtros.
    const buscarInicial = filtros?.buscar ?? '';
    const estadoInicial = filtros?.estado ?? '';

    // Permisos del usuario.
    const { auth } = usePage().props as unknown as {
        auth?: AuthProps;
    };

    const permisos = auth?.permissions ?? [];
    const roles = auth?.roles ?? [];

    const esDeveloper = roles.includes('Developer');

    const puedeCrear =
        esDeveloper || permisos.includes('reglas-vigencia.create');

    const puedeEditar =
        esDeveloper || permisos.includes('reglas-vigencia.edit');

    const puedeCambiarEstado =
        esDeveloper || permisos.includes('reglas-vigencia.status');

    // Filtros.
    const [buscar, setBuscar] = useState(buscarInicial);
    const [estado, setEstado] = useState(estadoInicial);

    useEffect(() => {
        setBuscar(buscarInicial);
        setEstado(estadoInicial);
    }, [buscarInicial, estadoInicial]);

    const hayFiltros = Boolean(buscar.trim() || estado);

    // Aplicar filtros en el servidor.
    function filtrar(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        router.get(
            rutaReglas,
            {
                buscar: buscar.trim() || undefined,
                estado: estado || undefined,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    }

    // Limpiar filtros.
    function limpiarFiltros() {
        setBuscar('');
        setEstado('');

        router.get(
            rutaReglas,
            {},
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    }

    // Activar o desactivar una regla.
    function cambiarEstado(regla: Regla) {
        const accion = regla.activo ? 'desactivar' : 'activar';

        const nombreServicio =
            regla.tipo_servicio?.nombre ?? 'Servicio no disponible';

        const confirmado = window.confirm(
            `¿Deseas ${accion} la regla de vigencia del servicio "${nombreServicio}"?\n\n${
                regla.activo
                    ? 'Al desactivarla, no se utilizará para calcular nuevas vigencias.'
                    : 'Al activarla, podrá utilizarse para calcular nuevas vigencias si el servicio está activo y genera vigencia.'
            }`,
        );

        if (!confirmado) {
            return;
        }

        router.patch(
            `${rutaReglas}/${regla.id}/estado`,
            {},
            {
                preserveScroll: true,
            },
        );
    }

    // Texto de duración.
    function duracionTexto(regla: Regla): string {
        const unidad =
            unidades?.[regla.duracion_unidad] ??
            regla.duracion_unidad;

        return `${regla.duracion_valor} ${unidad.toLowerCase()}`;
    }

    // Indicadores estadísticos.
    const indicadores = [
        {
            titulo: 'Total de reglas',
            valor: estadisticas.total,
            descripcion: 'Reglas registradas en el sistema',
            icono: FileText,
            color: 'text-emerald-800 dark:text-emerald-300',
            fondo: 'bg-emerald-50 dark:bg-emerald-950',
        },
        {
            titulo: 'Reglas activas',
            valor: estadisticas.activas,
            descripcion: 'Configuraciones habilitadas',
            icono: BadgeCheck,
            color: 'text-emerald-700 dark:text-emerald-400',
            fondo: 'bg-emerald-50 dark:bg-emerald-950',
        },
        {
            titulo: 'Reglas inactivas',
            valor: estadisticas.inactivas,
            descripcion: 'Configuraciones deshabilitadas',
            icono: Power,
            color: 'text-slate-600 dark:text-slate-300',
            fondo: 'bg-slate-100 dark:bg-slate-800',
        },
        {
            titulo: 'Servicios sin regla',
            valor: estadisticas.servicios_sin_regla,
            descripcion: 'Servicios pendientes de configuración',
            icono: CircleAlert,
            color: 'text-amber-700 dark:text-amber-300',
            fondo: 'bg-amber-50 dark:bg-amber-950',
        },
        {
            titulo: 'Servicios con regla inactiva',
            valor: estadisticas.servicios_con_regla_inactiva,
            descripcion: 'No generan nuevas vigencias',
            icono: AlarmClock,
            color: 'text-red-700 dark:text-red-300',
            fondo: 'bg-red-50 dark:bg-red-950',
        },
    ];

    const mostrarAcciones = puedeEditar || puedeCambiarEstado;

    return (
        <>
            <Head title="Reglas de vigencia" />

            <div className="flex flex-col gap-6 p-4 sm:p-6">
                {/* Encabezado */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex items-start gap-3">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-950 text-white shadow-sm dark:bg-emerald-900">
                            <CalendarDays className="size-6" />
                        </div>

                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                                    Reglas de vigencia
                                </h1>

                                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                                    Configuración
                                </span>
                            </div>

                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                Administración de los períodos de vigencia y
                                condiciones de renovación de los servicios del
                                Cementerio General de Viacha.
                            </p>
                        </div>
                    </div>

                    {puedeCrear && (
                        <Link
                            href={`${rutaReglas}/create`}
                            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-emerald-900 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 dark:bg-emerald-700 dark:hover:bg-emerald-600"
                        >
                            <Plus className="size-4" />
                            Nueva regla
                        </Link>
                    )}
                </div>

                {/* Estadísticas */}
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
                    {indicadores.map((item) => {
                        const Icono = item.icono;

                        return (
                            <div
                                key={item.titulo}
                                className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                            >
                                <div className="min-w-0">
                                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                        {item.titulo}
                                    </p>

                                    <p className="mt-2 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                                        {item.valor.toLocaleString('es-BO')}
                                    </p>

                                    <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                                        {item.descripcion}
                                    </p>
                                </div>

                                <div
                                    className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${item.fondo} ${item.color}`}
                                >
                                    <Icono className="size-5" />
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Aviso: servicios sin regla */}
                {estadisticas.servicios_sin_regla > 0 && (
                    <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-900/60 dark:bg-amber-950/20">
                        <CircleAlert className="mt-0.5 size-5 shrink-0 text-amber-700 dark:text-amber-400" />

                        <div>
                            <p className="font-semibold text-amber-900 dark:text-amber-300">
                                Servicios pendientes de configuración
                            </p>

                            <p className="mt-1 text-sm text-amber-900/80 dark:text-amber-200/80">
                                Existen{' '}
                                <strong>
                                    {estadisticas.servicios_sin_regla}
                                </strong>{' '}
                                servicios activos que generan vigencia y
                                todavía no tienen una regla registrada.
                            </p>

                            {puedeCrear && (
                                <Link
                                    href={`${rutaReglas}/create`}
                                    className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-amber-900 underline-offset-4 hover:underline dark:text-amber-300"
                                >
                                    Configurar regla
                                </Link>
                            )}
                        </div>
                    </div>
                )}

                {/* Aviso: reglas inactivas */}
                {estadisticas.servicios_con_regla_inactiva > 0 && (
                    <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50/70 p-4 dark:border-red-900/60 dark:bg-red-950/20">
                        <XCircle className="mt-0.5 size-5 shrink-0 text-red-700 dark:text-red-400" />

                        <div>
                            <p className="font-semibold text-red-900 dark:text-red-300">
                                Servicios con reglas inactivas
                            </p>

                            <p className="mt-1 text-sm text-red-900/80 dark:text-red-200/80">
                                Existen{' '}
                                <strong>
                                    {estadisticas.servicios_con_regla_inactiva}
                                </strong>{' '}
                                servicios activos que generan vigencia, pero
                                tienen su regla desactivada. Estas reglas no
                                se utilizarán para calcular nuevas vigencias.
                            </p>
                        </div>
                    </div>
                )}

                {/* Filtros */}
                <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex items-center gap-3 border-b border-slate-200 p-4 dark:border-slate-800">
                        <div className="flex size-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                            <Search className="size-4" />
                        </div>

                        <div>
                            <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                                Buscar y filtrar reglas
                            </h2>

                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Busca por código o nombre del servicio y
                                filtra por estado.
                            </p>
                        </div>
                    </div>

                    <form
                        onSubmit={filtrar}
                        className="flex flex-col gap-3 p-4 sm:flex-row sm:items-end"
                    >
                        <div className="flex-1">
                            <label
                                htmlFor="buscar"
                                className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
                            >
                                Código o nombre del servicio
                            </label>

                            <div className="relative">
                                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />

                                <input
                                    id="buscar"
                                    type="search"
                                    value={buscar}
                                    onChange={(event) =>
                                        setBuscar(event.target.value)
                                    }
                                    maxLength={100}
                                    placeholder="Buscar por código o servicio..."
                                    className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500"
                                />
                            </div>
                        </div>

                        <div className="w-full sm:w-48">
                            <label
                                htmlFor="estado"
                                className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
                            >
                                Estado de la regla
                            </label>

                            <select
                                id="estado"
                                value={estado}
                                onChange={(event) =>
                                    setEstado(event.target.value)
                                }
                                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-emerald-500"
                            >
                                <option value="">Todos los estados</option>
                                <option value="activo">Activas</option>
                                <option value="inactivo">Inactivas</option>
                            </select>
                        </div>

                        <div className="flex gap-2">
                            <button
                                type="submit"
                                className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-900 px-4 text-sm font-semibold text-white transition hover:bg-emerald-800 dark:bg-emerald-700 dark:hover:bg-emerald-600 sm:flex-none"
                            >
                                <Search className="size-4" />
                                Buscar
                            </button>

                            {hayFiltros && (
                                <button
                                    type="button"
                                    onClick={limpiarFiltros}
                                    className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-300 px-3 text-sm font-medium text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                                >
                                    <X className="size-4" />
                                    Limpiar
                                </button>
                            )}
                        </div>
                    </form>
                </section>

                {/* Listado */}
                <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex flex-col justify-between gap-2 border-b border-slate-200 p-4 dark:border-slate-800 sm:flex-row sm:items-center">
                        <div>
                            <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                                Registro de reglas de vigencia
                            </h2>

                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                Consulta la duración y las condiciones
                                configuradas para cada tipo de servicio.
                            </p>
                        </div>

                        <span className="w-fit rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            {reglas.total.toLocaleString('es-BO')} registros
                        </span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1050px] text-left text-sm">
                            <thead className="bg-slate-50 dark:bg-slate-950/70">
                                <tr className="border-b border-slate-200 dark:border-slate-800">
                                    <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Servicio
                                    </th>

                                    <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Categoría
                                    </th>

                                    <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Duración
                                    </th>

                                    <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Renovación
                                    </th>

                                    <th className="px-5 py-3.5 text-center text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Estado
                                    </th>

                                    {mostrarAcciones && (
                                        <th className="px-5 py-3.5 text-right text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                            Acciones
                                        </th>
                                    )}
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {reglas.data.length > 0 ? (
                                    reglas.data.map((regla) => (
                                        <tr
                                            key={regla.id}
                                            className="transition-colors hover:bg-emerald-50/40 dark:hover:bg-emerald-950/20"
                                        >
                                            {/* Servicio */}
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                                                        <CalendarDays className="size-4" />
                                                    </div>

                                                    <div className="min-w-0">
                                                        <p className="font-semibold text-slate-800 dark:text-slate-100">
                                                            {regla.tipo_servicio?.nombre ??
                                                                'Servicio no disponible'}
                                                        </p>

                                                        <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">
                                                            Código:{' '}
                                                            {regla.tipo_servicio?.codigo ??
                                                                'No disponible'}
                                                        </p>

                                                        <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">
                                                            Registro #{regla.id}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Categoría */}
                                            <td className="px-5 py-4">
                                                <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                                    {categoriaTexto(
                                                        regla.tipo_servicio?.categoria,
                                                    )}
                                                </span>
                                            </td>

                                            {/* Duración */}
                                            <td className="whitespace-nowrap px-5 py-4">
                                                <div className="flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-100">
                                                    <Clock3 className="size-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
                                                    {duracionTexto(regla)}
                                                </div>
                                            </td>

                                            {/* Renovación */}
                                            <td className="px-5 py-4">
                                                <RenovacionBadge
                                                    requiere={
                                                        regla.requiere_renovacion
                                                    }
                                                />
                                            </td>

                                            {/* Estado */}
                                            <td className="px-5 py-4 text-center">
                                                <EstadoBadge
                                                    activo={regla.activo}
                                                />
                                            </td>

                                            {/* Acciones */}
                                            {mostrarAcciones && (
                                                <td className="px-5 py-4">
                                                    <div className="flex items-center justify-end gap-2">
                                                        {puedeEditar && (
                                                            <Link
                                                                href={`${rutaReglas}/${regla.id}/edit`}
                                                                title="Editar regla"
                                                                aria-label={`Editar regla de ${regla.tipo_servicio?.nombre ?? 'servicio'}`}
                                                                className="inline-flex size-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-900 dark:border-slate-700 dark:text-slate-300 dark:hover:border-emerald-800 dark:hover:bg-emerald-950/50 dark:hover:text-emerald-300"
                                                            >
                                                                <Pencil className="size-3.5" />
                                                            </Link>
                                                        )}

                                                        {puedeCambiarEstado && (
                                                            <button
                                                                type="button"
                                                                title={
                                                                    regla.activo
                                                                        ? 'Desactivar regla'
                                                                        : 'Activar regla'
                                                                }
                                                                aria-label={`${regla.activo ? 'Desactivar' : 'Activar'} regla de ${regla.tipo_servicio?.nombre ?? 'servicio'}`}
                                                                onClick={() =>
                                                                    cambiarEstado(
                                                                        regla,
                                                                    )
                                                                }
                                                                className={`inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition ${
                                                                    regla.activo
                                                                        ? 'border-red-200 text-red-700 hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/40'
                                                                        : 'border-emerald-200 text-emerald-800 hover:bg-emerald-50 dark:border-emerald-800 dark:text-emerald-300 dark:hover:bg-emerald-950/40'
                                                                }`}
                                                            >
                                                                <Power className="size-3.5" />
                                                                {regla.activo
                                                                    ? 'Desactivar'
                                                                    : 'Activar'}
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            )}
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={mostrarAcciones ? 6 : 5}
                                            className="px-5 py-16 text-center"
                                        >
                                            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                                                <Search className="size-6" />
                                            </div>

                                            <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
                                                No se encontraron reglas de
                                                vigencia
                                            </p>

                                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                                {hayFiltros
                                                    ? 'Prueba modificando los criterios de búsqueda.'
                                                    : 'Todavía no existen reglas de vigencia registradas.'}
                                            </p>

                                            {hayFiltros && (
                                                <button
                                                    type="button"
                                                    onClick={limpiarFiltros}
                                                    className="mt-3 text-xs font-semibold text-emerald-800 hover:underline dark:text-emerald-400"
                                                >
                                                    Limpiar filtros
                                                </button>
                                            )}

                                            {!hayFiltros && puedeCrear && (
                                                <Link
                                                    href={`${rutaReglas}/create`}
                                                    className="mt-4 inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-emerald-900 px-4 text-xs font-semibold text-white transition hover:bg-emerald-800 dark:bg-emerald-700 dark:hover:bg-emerald-600"
                                                >
                                                    <Plus className="size-4" />
                                                    Registrar primera regla
                                                </Link>
                                            )}
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Paginación */}
                    <div className="flex flex-col gap-4 border-t border-slate-200 px-4 py-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Mostrando{' '}
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                                {reglas.from ?? 0}
                            </span>{' '}
                            a{' '}
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                                {reglas.to ?? 0}
                            </span>{' '}
                            de{' '}
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                                {reglas.total}
                            </span>{' '}
                            reglas
                        </p>

                        {reglas.last_page > 1 && (
                            <nav
                                aria-label="Paginación de reglas de vigencia"
                                className="flex flex-wrap items-center justify-center gap-1"
                            >
                                {reglas.links.map((link, position) => {
                                    const etiqueta = paginationLabel(
                                        link.label,
                                    );

                                    const normalizada =
                                        etiqueta.toLowerCase();

                                    const anterior =
                                        normalizada.includes('previous') ||
                                        normalizada.includes('anterior') ||
                                        etiqueta.includes('«');

                                    const siguiente =
                                        normalizada.includes('next') ||
                                        normalizada.includes('siguiente') ||
                                        etiqueta.includes('»');

                                    const contenido = anterior ? (
                                        <ChevronLeft className="size-4" />
                                    ) : siguiente ? (
                                        <ChevronRight className="size-4" />
                                    ) : (
                                        etiqueta
                                    );

                                    const className = `inline-flex h-8 min-w-8 items-center justify-center rounded-lg border px-2.5 text-xs font-semibold transition ${
                                        link.active
                                            ? 'border-emerald-900 bg-emerald-900 text-white dark:border-emerald-700 dark:bg-emerald-700'
                                            : link.url
                                              ? 'border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:bg-emerald-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-emerald-800 dark:hover:bg-emerald-950'
                                              : 'cursor-not-allowed border-slate-100 bg-slate-50 text-slate-300 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-600'
                                    }`;

                                    return link.url ? (
                                        <Link
                                            key={`${position}-${etiqueta}`}
                                            href={link.url}
                                            preserveScroll
                                            preserveState
                                            aria-current={
                                                link.active ? 'page' : undefined
                                            }
                                            className={className}
                                        >
                                            {contenido}
                                        </Link>
                                    ) : (
                                        <span
                                            key={`${position}-${etiqueta}`}
                                            aria-disabled="true"
                                            className={className}
                                        >
                                            {contenido}
                                        </span>
                                    );
                                })}
                            </nav>
                        )}
                    </div>
                </section>

                {/* Nota institucional */}
                <div className="flex items-start gap-2 rounded-lg border border-emerald-200/70 bg-emerald-50/50 px-4 py-3 dark:border-emerald-900/50 dark:bg-emerald-950/20">
                    <ShieldCheck className="mt-0.5 size-4 shrink-0 text-emerald-800 dark:text-emerald-400" />

                    <p className="text-xs leading-relaxed text-emerald-900/80 dark:text-emerald-300/80">
                        Las reglas de vigencia determinan la duración de los
                        servicios que generan vigencia. Solo las reglas
                        activas asociadas a servicios activos se utilizan
                        para calcular nuevas operaciones. Los cambios no
                        modifican las fechas históricas ya registradas.
                    </p>
                </div>
            </div>
        </>
    );
}
