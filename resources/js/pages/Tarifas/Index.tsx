
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useEffect, useState, type FormEvent } from 'react';
import {
    BadgeCheck,
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    Clock3,
    Coins,
    FileText,
    Pencil,
    Power,
    Search,
    ShieldCheck,
    X,
    XCircle,
} from 'lucide-react';

import AppLayout from '@/layouts/app-layout';
import {
    index,
    create,
    destroy,
    edit,
} from '@/routes/tarifas';

import type { BreadcrumbItem } from '@/types';

type Servicio = {
    id: number;
    codigo: string;
    nombre: string;
};

type Tarifa = {
    id: number;
    importe: string | number;
    moneda: string;
    vigente_desde: string;
    vigente_hasta: string | null;
    activo: boolean;
    tipo_servicio: Servicio | null;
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
};

type AuthProps = {
    roles?: string[];
    permissions?: string[];
};

type Props = {
    tarifas: {
        data: Tarifa[];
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
};

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Tarifas',
        href: index().url,
    },
];

const currency = new Intl.NumberFormat('es-BO', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
});

function formatDate(date: string | null): string {
    if (!date) {
        return 'Sin fecha límite';
    }

    const value = date.substring(0, 10).split('-');

    if (value.length !== 3) {
        return date;
    }

    return `${value[2]}/${value[1]}/${value[0]}`;
}

function paginationLabel(label: string): string {
    return label
        .replace(/&laquo;|&#171;/g, '«')
        .replace(/&raquo;|&#187;/g, '»')
        .replace(/&amp;/g, '&')
        .replace(/<[^>]*>/g, '')
        .trim();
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

export default function Index({
    tarifas,
    estadisticas,
    filtros,
}: Props) {
    // Valores seguros aunque el controlador no envíe filtros.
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
        esDeveloper || permisos.includes('tarifas.create');

    const puedeEditar =
        esDeveloper || permisos.includes('tarifas.edit');

    const puedeDesactivar =
        esDeveloper || permisos.includes('tarifas.delete');

    // Filtros.
    const [buscar, setBuscar] = useState(buscarInicial);
    const [estado, setEstado] = useState(estadoInicial);

    // Sincronizar filtros cuando Inertia devuelve nuevos parámetros.
    useEffect(() => {
        setBuscar(buscarInicial);
        setEstado(estadoInicial);
    }, [buscarInicial, estadoInicial]);

    const hayFiltros = Boolean(buscar.trim() || estado);

    // Aplicar búsqueda y filtros desde el servidor.
    function aplicarFiltros(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        router.get(
            index().url,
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
            index().url,
            {},
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    }

    // Desactivar sin eliminar el historial.
    function desactivar(tarifa: Tarifa) {
        const nombreServicio =
            tarifa.tipo_servicio?.nombre ?? 'este servicio';

        const confirmado = window.confirm(
            `¿Deseas desactivar la tarifa de "${nombreServicio}"?\n\nEl registro histórico se conservará y no se eliminará de la base de datos.`,
        );

        if (!confirmado) {
            return;
        }

        router.delete(destroy({ tarifa: tarifa.id }).url, {
            preserveScroll: true,
        });
    }

    // Indicadores estadísticos globales.
    const indicadores = [
        {
            titulo: 'Total registrado',
            valor: estadisticas.total,
            descripcion: 'Tarifas en el sistema',
            icono: FileText,
            color: 'text-emerald-800 dark:text-emerald-300',
            fondo: 'bg-emerald-50 dark:bg-emerald-950',
        },
        {
            titulo: 'Tarifas activas',
            valor: estadisticas.activas,
            descripcion: 'Registros habilitados',
            icono: BadgeCheck,
            color: 'text-emerald-700 dark:text-emerald-400',
            fondo: 'bg-emerald-50 dark:bg-emerald-950',
        },
        {
            titulo: 'Tarifas inactivas',
            valor: estadisticas.inactivas,
            descripcion: 'Registros históricos desactivados',
            icono: Power,
            color: 'text-slate-600 dark:text-slate-300',
            fondo: 'bg-slate-100 dark:bg-slate-800',
        },
        {
            titulo: 'Página actual',
            valor: `${tarifas.current_page} / ${tarifas.last_page}`,
            descripcion: 'Paginación de resultados',
            icono: CalendarDays,
            color: 'text-blue-700 dark:text-blue-300',
            fondo: 'bg-blue-50 dark:bg-blue-950',
        },
    ];

    return (
        <>
            <Head title="Administración de tarifas" />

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
                                    Tarifas
                                </h1>

                                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                                    Configuración
                                </span>
                            </div>

                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                Administración de importes y períodos de
                                vigencia de los servicios del Cementerio
                                General de Viacha.
                            </p>
                        </div>
                    </div>

                    {puedeCrear && (
                        <Link
                            href={create().url}
                            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-emerald-900 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 dark:bg-emerald-700 dark:hover:bg-emerald-600"
                        >
                            <Coins className="size-4" />
                            Nueva tarifa
                        </Link>
                    )}
                </div>

                {/* Estadísticas globales */}
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    {indicadores.map((item) => {
                        const Icono = item.icono;

                        return (
                            <div
                                key={item.titulo}
                                className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                            >
                                <div>
                                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                        {item.titulo}
                                    </p>

                                    <p className="mt-2 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                                        {typeof item.valor === 'number'
                                            ? item.valor.toLocaleString('es-BO')
                                            : item.valor}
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

                {/* Filtros */}
                <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex items-center gap-3 border-b border-slate-200 p-4 dark:border-slate-800">
                        <div className="flex size-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                            <Search className="size-4" />
                        </div>

                        <div>
                            <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                                Buscar y filtrar tarifas
                            </h2>

                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Busca por servicio, código o importe y filtra
                                por estado.
                            </p>
                        </div>
                    </div>

                    <form
                        onSubmit={aplicarFiltros}
                        className="flex flex-col gap-3 p-4 sm:flex-row sm:items-end"
                    >
                        <div className="flex-1">
                            <label
                                htmlFor="buscar"
                                className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
                            >
                                Servicio, código o importe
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
                                    placeholder="Buscar servicio, código o importe..."
                                    className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500"
                                />
                            </div>
                        </div>

                        <div className="w-full sm:w-48">
                            <label
                                htmlFor="estado"
                                className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
                            >
                                Estado de la tarifa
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
                                Registro de tarifas
                            </h2>

                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                Consulta los importes y sus períodos de
                                vigencia.
                            </p>
                        </div>

                        <span className="w-fit rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            {tarifas.total.toLocaleString('es-BO')} registros
                        </span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1000px] text-left text-sm">
                            <thead className="bg-slate-50 dark:bg-slate-950/70">
                                <tr className="border-b border-slate-200 dark:border-slate-800">
                                    <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Servicio
                                    </th>

                                    <th className="px-5 py-3.5 text-right text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Importe
                                    </th>

                                    <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Vigente desde
                                    </th>

                                    <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Vigente hasta
                                    </th>

                                    <th className="px-5 py-3.5 text-center text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Estado
                                    </th>

                                    {(puedeEditar || puedeDesactivar) && (
                                        <th className="px-5 py-3.5 text-right text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                            Acciones
                                        </th>
                                    )}
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {tarifas.data.length > 0 ? (
                                    tarifas.data.map((tarifa) => (
                                        <tr
                                            key={tarifa.id}
                                            className="transition-colors hover:bg-emerald-50/40 dark:hover:bg-emerald-950/20"
                                        >
                                            {/* Servicio */}
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                                                        <Coins className="size-4" />
                                                    </div>

                                                    <div className="min-w-0">
                                                        <p className="font-semibold text-slate-800 dark:text-slate-100">
                                                            {tarifa.tipo_servicio?.nombre ??
                                                                'Servicio no disponible'}
                                                        </p>

                                                        <p className="mt-0.5 text-xs text-slate-400">
                                                            Código:{' '}
                                                            {tarifa.tipo_servicio?.codigo ??
                                                                'No disponible'}
                                                        </p>

                                                        <p className="mt-0.5 text-xs text-slate-400">
                                                            Registro #{tarifa.id}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Importe */}
                                            <td className="px-5 py-4 text-right">
                                                <p className="font-bold tabular-nums text-slate-900 dark:text-slate-100">
                                                    Bs.{' '}
                                                    {currency.format(
                                                        Number(tarifa.importe),
                                                    )}
                                                </p>

                                                <p className="mt-0.5 text-xs text-slate-400">
                                                    {tarifa.moneda}
                                                </p>
                                            </td>

                                            {/* Vigente desde */}
                                            <td className="whitespace-nowrap px-5 py-4">
                                                <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                                                    <CalendarDays className="size-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
                                                    {formatDate(
                                                        tarifa.vigente_desde,
                                                    )}
                                                </div>
                                            </td>

                                            {/* Vigente hasta */}
                                            <td className="whitespace-nowrap px-5 py-4">
                                                <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                                                    <Clock3 className="size-4 shrink-0 text-slate-400" />
                                                    {formatDate(
                                                        tarifa.vigente_hasta,
                                                    )}
                                                </div>
                                            </td>

                                            {/* Estado */}
                                            <td className="px-5 py-4 text-center">
                                                <EstadoBadge
                                                    activo={tarifa.activo}
                                                />
                                            </td>

                                            {/* Acciones */}
                                            {(puedeEditar || puedeDesactivar) && (
                                                <td className="px-5 py-4">
                                                    <div className="flex items-center justify-end gap-2">
                                                        {puedeEditar && (
                                                            <Link
                                                                href={edit({
                                                                    tarifa: tarifa.id,
                                                                }).url}
                                                                title="Editar tarifa"
                                                                aria-label={`Editar tarifa de ${tarifa.tipo_servicio?.nombre ?? 'servicio'}`}
                                                                className="inline-flex size-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-900 dark:border-slate-700 dark:text-slate-300 dark:hover:border-emerald-800 dark:hover:bg-emerald-950/50 dark:hover:text-emerald-300"
                                                            >
                                                                <Pencil className="size-3.5" />
                                                            </Link>
                                                        )}

                                                        {puedeDesactivar &&
                                                            tarifa.activo && (
                                                                <button
                                                                    type="button"
                                                                    title="Desactivar tarifa"
                                                                    aria-label={`Desactivar tarifa de ${tarifa.tipo_servicio?.nombre ?? 'servicio'}`}
                                                                    onClick={() =>
                                                                        desactivar(
                                                                            tarifa,
                                                                        )
                                                                    }
                                                                    className="inline-flex size-8 items-center justify-center rounded-lg border border-red-200 text-red-700 transition hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/40"
                                                                >
                                                                    <Power className="size-3.5" />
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
                                            colSpan={
                                                puedeEditar || puedeDesactivar
                                                    ? 6
                                                    : 5
                                            }
                                            className="px-5 py-16 text-center"
                                        >
                                            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                                                <Search className="size-6" />
                                            </div>

                                            <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
                                                No se encontraron tarifas
                                            </p>

                                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                                {hayFiltros
                                                    ? 'Prueba modificando los criterios de búsqueda.'
                                                    : 'Todavía no existen tarifas registradas.'}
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
                                                    href={create().url}
                                                    className="mt-4 inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-emerald-900 px-4 text-xs font-semibold text-white transition hover:bg-emerald-800 dark:bg-emerald-700 dark:hover:bg-emerald-600"
                                                >
                                                    <Coins className="size-4" />
                                                    Registrar primera tarifa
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
                                {tarifas.from ?? 0}
                            </span>{' '}
                            a{' '}
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                                {tarifas.to ?? 0}
                            </span>{' '}
                            de{' '}
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                                {tarifas.total}
                            </span>{' '}
                            tarifas
                        </p>

                        {tarifas.last_page > 1 && (
                            <nav
                                aria-label="Paginación de tarifas"
                                className="flex flex-wrap items-center justify-center gap-1"
                            >
                                {tarifas.links.map((link, position) => {
                                    const etiqueta = paginationLabel(link.label);
                                    const normalizada = etiqueta.toLowerCase();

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
                        Las tarifas forman parte de la configuración económica
                        del Cementerio General de Viacha. Sus períodos de
                        vigencia y cambios deben conservar la trazabilidad
                        de las operaciones registradas.
                    </p>
                </div>
            </div>
        </>
    );
}
