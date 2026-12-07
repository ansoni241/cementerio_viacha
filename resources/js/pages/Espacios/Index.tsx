
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    Building2,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    CircleAlert,
    CirclePlus,
    ClipboardList,
    Filter,
    Layers3,
    MapPin,
    Pencil,
    Search,
    ShieldCheck,
    X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';

type Sector = {
    id: number;
    codigo: string;
    nombre: string;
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
    sector: Sector | null;
};

type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

type Paginacion<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    total: number;
    from: number | null;
    to: number | null;
    links: PaginationLink[];
};

type Props = {
    espacios: Paginacion<Espacio>;
    sectores: Sector[];
    tipos: string[];
    estados: string[];
    filtros: {
        buscar: string;
        sector_id: string | number;
        estado: string;
        tipo_espacio: string;
    };
    estadisticas: {
        total: number;
        disponibles: number;
        ocupados: number;
        en_revision: number;
    };
};

type AuthProps = {
    roles?: string[];
    permissions?: string[];
};

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Espacios',
        href: '/espacios',
    },
];

const estadosVisuales: Record<
    string,
    {
        nombre: string;
        clase: string;
        punto: string;
    }
> = {
    disponible: {
        nombre: 'Disponible',
        clase:
            'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
        punto: 'bg-emerald-600 dark:bg-emerald-400',
    },
    reservado: {
        nombre: 'Reservado',
        clase:
            'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300',
        punto: 'bg-amber-500',
    },
    ocupado: {
        nombre: 'Ocupado',
        clase:
            'border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300',
        punto: 'bg-red-600 dark:bg-red-400',
    },
    en_revision: {
        nombre: 'En revisión',
        clase:
            'border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
        punto: 'bg-slate-500',
    },
};

function EstadoBadge({ estado }: { estado: string }) {
    const configuracion = estadosVisuales[estado];

    if (!configuracion) {
        return (
            <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {estado}
            </span>
        );
    }

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${configuracion.clase}`}
        >
            <span className={`size-1.5 rounded-full ${configuracion.punto}`} />
            {configuracion.nombre}
        </span>
    );
}

function limpiarEtiqueta(label: string): string {
    return label
        .replace(/&laquo;|&#171;/g, '«')
        .replace(/&raquo;|&#187;/g, '»')
        .replace(/&amp;/g, '&')
        .replace(/<[^>]*>/g, '')
        .trim();
}

export default function Index({
    espacios,
    sectores,
    tipos,
    estados,
    filtros,
    estadisticas,
}: Props) {
    const { auth } = usePage().props as unknown as {
        auth?: AuthProps;
    };

    const permisos = auth?.permissions ?? [];
    const roles = auth?.roles ?? [];

    const esDeveloper = roles.includes('Developer');

    const puedeCrear =
        esDeveloper || permisos.includes('espacios.create');

    const puedeEditar =
        esDeveloper || permisos.includes('espacios.edit');

    const [buscar, setBuscar] = useState(filtros.buscar ?? '');
    const [sectorId, setSectorId] = useState(
        String(filtros.sector_id ?? ''),
    );
    const [estado, setEstado] = useState(filtros.estado ?? '');
    const [tipoEspacio, setTipoEspacio] = useState(
        filtros.tipo_espacio ?? '',
    );

    useEffect(() => {
        setBuscar(filtros.buscar ?? '');
        setSectorId(String(filtros.sector_id ?? ''));
        setEstado(filtros.estado ?? '');
        setTipoEspacio(filtros.tipo_espacio ?? '');
    }, [
        filtros.buscar,
        filtros.sector_id,
        filtros.estado,
        filtros.tipo_espacio,
    ]);

    const hayFiltros = Boolean(
        buscar.trim() || sectorId || estado || tipoEspacio,
    );

    function buscarEspacios(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        router.get(
            '/espacios',
            {
                buscar: buscar.trim() || undefined,
                sector_id: sectorId || undefined,
                estado: estado || undefined,
                tipo_espacio: tipoEspacio || undefined,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    }

    function limpiarFiltros() {
        setBuscar('');
        setSectorId('');
        setEstado('');
        setTipoEspacio('');

        router.get(
            '/espacios',
            {},
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    }

    const indicadores = [
        {
            titulo: 'Total de espacios',
            valor: estadisticas.total,
            descripcion: 'Registros en el cementerio',
            icono: Layers3,
            color: 'text-emerald-800 dark:text-emerald-300',
            fondo: 'bg-emerald-50 dark:bg-emerald-950',
        },
        {
            titulo: 'Disponibles',
            valor: estadisticas.disponibles,
            descripcion: 'Habilitados para asignación',
            icono: CheckCircle2,
            color: 'text-emerald-700 dark:text-emerald-400',
            fondo: 'bg-emerald-50 dark:bg-emerald-950',
        },
        {
            titulo: 'Ocupados',
            valor: estadisticas.ocupados,
            descripcion: 'Espacios actualmente ocupados',
            icono: Building2,
            color: 'text-red-700 dark:text-red-400',
            fondo: 'bg-red-50 dark:bg-red-950/50',
        },
        {
            titulo: 'En revisión',
            valor: estadisticas.en_revision,
            descripcion: 'Requieren revisión',
            icono: CircleAlert,
            color: 'text-amber-700 dark:text-amber-400',
            fondo: 'bg-amber-50 dark:bg-amber-950/50',
        },
    ];

    return (
        <>
            <Head title="Espacios del cementerio" />

            <div className="flex flex-col gap-6 p-4 sm:p-6">
                {/* Encabezado */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex items-start gap-3">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-950 text-white shadow-sm dark:bg-emerald-900">
                            <MapPin className="size-6" />
                        </div>

                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                                    Espacios del cementerio
                                </h1>

                                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                                    Administración
                                </span>
                            </div>

                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                Control y administración de los espacios
                                registrados en los diferentes sectores.
                            </p>
                        </div>
                    </div>

                    {puedeCrear && (
                        <Link
                            href="/espacios/create"
                            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-emerald-900 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 dark:bg-emerald-700 dark:hover:bg-emerald-600"
                        >
                            <CirclePlus className="size-4" />
                            Registrar espacio
                        </Link>
                    )}
                </div>

                {/* Indicadores */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    {indicadores.map((item) => {
                        const Icono = item.icono;

                        return (
                            <div
                                key={item.titulo}
                                className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                            {item.titulo}
                                        </p>

                                        <p className="mt-2 text-2xl font-bold tracking-tight tabular-nums text-slate-900 dark:text-white">
                                            {item.valor.toLocaleString('es-BO')}
                                        </p>
                                    </div>

                                    <div
                                        className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${item.fondo} ${item.color}`}
                                    >
                                        <Icono className="size-5" />
                                    </div>
                                </div>

                                <p className="mt-3 text-xs text-slate-400 dark:text-slate-500">
                                    {item.descripcion}
                                </p>
                            </div>
                        );
                    })}
                </div>

                {/* Filtros */}
                <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex flex-col gap-2 border-b border-slate-200 px-4 py-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                        <div className="flex items-center gap-3">
                            <div className="flex size-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                                <Filter className="size-4" />
                            </div>

                            <div>
                                <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                                    Buscar y filtrar espacios
                                </h2>

                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    Utiliza los criterios para encontrar
                                    registros.
                                </p>
                            </div>
                        </div>

                        {hayFiltros && (
                            <button
                                type="button"
                                onClick={limpiarFiltros}
                                className="inline-flex items-center gap-1.5 self-start text-xs font-semibold text-slate-500 transition hover:text-emerald-800 dark:text-slate-400 dark:hover:text-emerald-300 sm:self-auto"
                            >
                                <X className="size-3.5" />
                                Limpiar filtros
                            </button>
                        )}
                    </div>

                    <form onSubmit={buscarEspacios} className="p-4 sm:p-5">
                        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                            {/* Búsqueda */}
                            <div>
                                <label
                                    htmlFor="buscar"
                                    className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
                                >
                                    Código o ubicación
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
                                        placeholder="Código, fila o número"
                                        className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500"
                                    />
                                </div>
                            </div>

                            {/* Sector */}
                            <div>
                                <label
                                    htmlFor="sector_id"
                                    className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
                                >
                                    Sector
                                </label>

                                <select
                                    id="sector_id"
                                    value={sectorId}
                                    onChange={(event) =>
                                        setSectorId(event.target.value)
                                    }
                                    className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-emerald-500"
                                >
                                    <option value="">
                                        Todos los sectores
                                    </option>

                                    {sectores.map((sector) => (
                                        <option
                                            key={sector.id}
                                            value={sector.id}
                                        >
                                            {sector.codigo} - {sector.nombre}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Estado */}
                            <div>
                                <label
                                    htmlFor="estado"
                                    className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
                                >
                                    Estado del espacio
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

                                    {estados.map((item) => (
                                        <option key={item} value={item}>
                                            {estadosVisuales[item]?.nombre ??
                                                item}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Tipo */}
                            <div>
                                <label
                                    htmlFor="tipo_espacio"
                                    className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
                                >
                                    Tipo de espacio
                                </label>

                                <select
                                    id="tipo_espacio"
                                    value={tipoEspacio}
                                    onChange={(event) =>
                                        setTipoEspacio(event.target.value)
                                    }
                                    className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-emerald-500"
                                >
                                    <option value="">Todos los tipos</option>

                                    {tipos.map((tipo) => (
                                        <option key={tipo} value={tipo}>
                                            {tipo}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="mt-5 flex flex-col gap-3 border-t border-slate-200 pt-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                {hayFiltros
                                    ? 'Hay criterios de búsqueda aplicados.'
                                    : 'Puedes combinar varios filtros para precisar la búsqueda.'}
                            </p>

                            <button
                                type="submit"
                                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-emerald-900 px-4 text-sm font-semibold text-white transition hover:bg-emerald-800 dark:bg-emerald-700 dark:hover:bg-emerald-600"
                            >
                                <Search className="size-4" />
                                Buscar espacios
                            </button>
                        </div>
                    </form>
                </section>

                {/* Listado */}
                <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex flex-col gap-2 border-b border-slate-200 px-4 py-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                        <div className="flex items-center gap-3">
                            <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                                <ClipboardList className="size-5" />
                            </div>

                            <div>
                                <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                                    Registro de espacios
                                </h2>

                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    Consulta los espacios y su estado actual.
                                </p>
                            </div>
                        </div>

                        <span className="w-fit rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            {espacios.total.toLocaleString('es-BO')} registros
                        </span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[950px] text-left text-sm">
                            <thead className="bg-slate-50 dark:bg-slate-950/70">
                                <tr className="border-b border-slate-200 dark:border-slate-800">
                                    <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Espacio
                                    </th>

                                    <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Sector
                                    </th>

                                    <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Tipo
                                    </th>

                                    <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Ubicación
                                    </th>

                                    <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Estado
                                    </th>

                                    {puedeEditar && (
                                        <th className="px-5 py-3.5 text-right text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                            Acciones
                                        </th>
                                    )}
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {espacios.data.length > 0 ? (
                                    espacios.data.map((espacio) => (
                                        <tr
                                            key={espacio.id}
                                            className="transition-colors hover:bg-emerald-50/40 dark:hover:bg-emerald-950/20"
                                        >
                                            {/* Espacio */}
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                                                        <MapPin className="size-4" />
                                                    </div>

                                                    <div>
                                                        <p className="font-semibold text-slate-800 dark:text-slate-100">
                                                            {espacio.codigo}
                                                        </p>

                                                        <p className="mt-0.5 text-xs text-slate-400">
                                                            Registro #{espacio.id}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Sector */}
                                            <td className="px-5 py-4">
                                                <p className="font-semibold text-slate-800 dark:text-slate-100">
                                                    {espacio.sector?.nombre ??
                                                        'Sin sector'}
                                                </p>

                                                <p className="mt-0.5 text-xs text-slate-400">
                                                    {espacio.sector?.codigo ?? '—'}
                                                </p>
                                            </td>

                                            {/* Tipo */}
                                            <td className="px-5 py-4">
                                                <span className="inline-flex rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300">
                                                    {espacio.tipo_espacio}
                                                </span>
                                            </td>

                                            {/* Ubicación */}
                                            <td className="px-5 py-4">
                                                {espacio.fila || espacio.numero ? (
                                                    <div className="flex flex-col gap-0.5 text-sm text-slate-700 dark:text-slate-300">
                                                        {espacio.fila && (
                                                            <span>
                                                                Fila:{' '}
                                                                <strong className="font-semibold">
                                                                    {espacio.fila}
                                                                </strong>
                                                            </span>
                                                        )}

                                                        {espacio.numero && (
                                                            <span className="text-xs text-slate-500 dark:text-slate-400">
                                                                Número:{' '}
                                                                {espacio.numero}
                                                            </span>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <span className="text-sm italic text-slate-400 dark:text-slate-500">
                                                        Sin ubicación
                                                    </span>
                                                )}
                                            </td>

                                            {/* Estado */}
                                            <td className="px-5 py-4">
                                                <EstadoBadge
                                                    estado={espacio.estado}
                                                />
                                            </td>

                                            {/* Acciones */}
                                            {puedeEditar && (
                                                <td className="px-5 py-4 text-right">
                                                    <Link
                                                        href={`/espacios/${espacio.id}/edit`}
                                                        title="Editar espacio"
                                                        aria-label={`Editar espacio ${espacio.codigo}`}
                                                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-900 dark:border-slate-700 dark:text-slate-300 dark:hover:border-emerald-800 dark:hover:bg-emerald-950/50 dark:hover:text-emerald-300"
                                                    >
                                                        <Pencil className="size-3.5" />
                                                        Editar
                                                    </Link>
                                                </td>
                                            )}
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={puedeEditar ? 6 : 5}
                                            className="px-5 py-16 text-center"
                                        >
                                            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                                                <Filter className="size-6" />
                                            </div>

                                            <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
                                                No se encontraron espacios
                                            </p>

                                            <p className="mx-auto mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
                                                No existen registros que
                                                coincidan con los criterios
                                                seleccionados.
                                            </p>

                                            <div className="mt-4 flex flex-wrap justify-center gap-2">
                                                {hayFiltros && (
                                                    <button
                                                        type="button"
                                                        onClick={limpiarFiltros}
                                                        className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-300 px-3 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                                                    >
                                                        <X className="size-4" />
                                                        Limpiar filtros
                                                    </button>
                                                )}

                                                {puedeCrear && (
                                                    <Link
                                                        href="/espacios/create"
                                                        className="inline-flex h-9 items-center gap-2 rounded-lg bg-emerald-900 px-3 text-xs font-semibold text-white transition hover:bg-emerald-800 dark:bg-emerald-700 dark:hover:bg-emerald-600"
                                                    >
                                                        <CirclePlus className="size-4" />
                                                        Registrar espacio
                                                    </Link>
                                                )}
                                            </div>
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
                                {espacios.from ?? 0}–{espacios.to ?? 0}
                            </span>{' '}
                            de{' '}
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                                {espacios.total}
                            </span>{' '}
                            espacios
                        </p>

                        {espacios.last_page > 1 && (
                            <nav
                                aria-label="Paginación de espacios"
                                className="flex flex-wrap items-center justify-center gap-1"
                            >
                                {espacios.links.map((link, index) => {
                                    const etiqueta = limpiarEtiqueta(link.label);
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
                                            key={`${index}-${etiqueta}`}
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
                                            key={`${index}-${etiqueta}`}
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
                        La información de los espacios forma parte de la
                        organización administrativa del Cementerio General de
                        Viacha. La disponibilidad, reserva y ocupación se
                        administran conforme a las operaciones registradas.
                    </p>
                </div>
            </div>
        </>
    );
}
