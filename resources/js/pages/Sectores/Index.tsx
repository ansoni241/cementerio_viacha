
import { useState, type FormEvent } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    Building2,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    Layers3,
    MapPin,
    Pencil,
    Plus,
    Search,
    ShieldCheck,
    X,
} from 'lucide-react';

import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

interface Sector {
    id: number;
    codigo: string;
    nombre: string;
    descripcion: string | null;
    activo: boolean;
    espacios_count: number;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface PaginatedSectors {
    data: Sector[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
    links: PaginationLink[];
}

interface Estadisticas {
    total: number;
    activos: number;
    inactivos: number;
    espacios: number;
}

interface PageProps {
    sectores: PaginatedSectors;
    filtros: {
        buscar: string;
        estado: string;
    };
    estadisticas: Estadisticas;
    auth: {
        permissions?: string[];
        roles?: string[];
    };
    [key: string]: unknown;
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Sectores',
        href: '/sectores',
    },
];

function limpiarEtiqueta(label: string): string {
    return label
        .replace(/&laquo;|&#171;/g, '«')
        .replace(/&raquo;|&#187;/g, '»')
        .replace(/&amp;/g, '&')
        .replace(/<[^>]*>/g, '')
        .trim();
}

export default function Index({
    sectores,
    filtros,
    estadisticas,
}: PageProps) {
    const { auth } = usePage<PageProps>().props;

    const permissions = auth.permissions ?? [];
    const isDeveloper = (auth.roles ?? []).includes('Developer');

    const canCreate =
        isDeveloper || permissions.includes('sectores.create');

    const canEdit =
        isDeveloper || permissions.includes('sectores.edit');

    const [buscar, setBuscar] = useState(filtros.buscar);
    const [estado, setEstado] = useState(filtros.estado);

    function consultar(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        router.get(
            '/sectores',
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

    function limpiar() {
        setBuscar('');
        setEstado('');

        router.get(
            '/sectores',
            {},
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    }

    const hayFiltros = buscar.trim() !== '' || estado !== '';

    return (
        <>
            <Head title="Gestión de sectores" />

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
                                    Gestión de sectores
                                </h1>

                                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                                    Cementerio
                                </span>
                            </div>

                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                Administración de los sectores del Cementerio
                                General de Viacha.
                            </p>
                        </div>
                    </div>

                    {canCreate && (
                        <Link
                            href="/sectores/create"
                            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-emerald-900 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 dark:bg-emerald-700 dark:hover:bg-emerald-600"
                        >
                            <Plus className="size-4" />
                            Registrar sector
                        </Link>
                    )}
                </div>

                {/* Estadísticas */}
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    {/* Total */}
                    <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        <div>
                            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                Total de sectores
                            </p>

                            <p className="mt-2 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                                {estadisticas.total.toLocaleString('es-BO')}
                            </p>

                            <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                                Sectores registrados
                            </p>
                        </div>

                        <div className="flex size-11 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                            <MapPin className="size-5" />
                        </div>
                    </div>

                    {/* Activos */}
                    <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        <div>
                            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                Sectores activos
                            </p>

                            <p className="mt-2 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                                {estadisticas.activos.toLocaleString('es-BO')}
                            </p>

                            <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                                Disponibles para gestión
                            </p>
                        </div>

                        <div className="flex size-11 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                            <CheckCircle2 className="size-5" />
                        </div>
                    </div>

                    {/* Inactivos */}
                    <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        <div>
                            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                Sectores inactivos
                            </p>

                            <p className="mt-2 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                                {estadisticas.inactivos.toLocaleString('es-BO')}
                            </p>

                            <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                                Fuera de servicio
                            </p>
                        </div>

                        <div className="flex size-11 items-center justify-center rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                            <ShieldCheck className="size-5" />
                        </div>
                    </div>

                    {/* Espacios */}
                    <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        <div>
                            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                Espacios registrados
                            </p>

                            <p className="mt-2 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                                {estadisticas.espacios.toLocaleString('es-BO')}
                            </p>

                            <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                                En todos los sectores
                            </p>
                        </div>

                        <div className="flex size-11 items-center justify-center rounded-lg bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                            <Layers3 className="size-5" />
                        </div>
                    </div>
                </div>

                {/* Filtros */}
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="border-b border-slate-200 p-4 dark:border-slate-800">
                        <div className="mb-1 flex items-center gap-2">
                            <Search className="size-4 text-emerald-800 dark:text-emerald-400" />

                            <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                                Buscar y filtrar sectores
                            </h2>
                        </div>

                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Filtra los registros por código, nombre o estado.
                        </p>
                    </div>

                    <form
                        onSubmit={consultar}
                        className="flex flex-col gap-3 p-4 lg:flex-row lg:items-end"
                    >
                        <div className="flex-1">
                            <label
                                htmlFor="buscar"
                                className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
                            >
                                Código o nombre del sector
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
                                    placeholder="Ej. SEC-001, Sector A..."
                                    className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500"
                                />
                            </div>
                        </div>

                        <div className="w-full lg:w-52">
                            <label
                                htmlFor="estado"
                                className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
                            >
                                Estado del sector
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
                                <option value="activo">Activos</option>
                                <option value="inactivo">Inactivos</option>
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
                                    onClick={limpiar}
                                    className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-300 px-3 text-sm font-medium text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                                >
                                    <X className="size-4" />
                                    Limpiar
                                </button>
                            )}
                        </div>
                    </form>
                </div>

                {/* Tabla de sectores */}
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex flex-col justify-between gap-2 border-b border-slate-200 p-4 dark:border-slate-800 sm:flex-row sm:items-center">
                        <div>
                            <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                                Sectores registrados
                            </h2>

                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                Consulta y administra los sectores del
                                cementerio.
                            </p>
                        </div>

                        <span className="w-fit rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            {sectores.total.toLocaleString('es-BO')} registros
                        </span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[900px] text-left text-sm">
                            <thead className="bg-slate-50 dark:bg-slate-950/70">
                                <tr className="border-b border-slate-200 dark:border-slate-800">
                                    <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Código
                                    </th>

                                    <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Nombre del sector
                                    </th>

                                    <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Descripción
                                    </th>

                                    <th className="px-5 py-3.5 text-center text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Espacios
                                    </th>

                                    <th className="px-5 py-3.5 text-center text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Estado
                                    </th>

                                    {canEdit && (
                                        <th className="px-5 py-3.5 text-right text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                            Acciones
                                        </th>
                                    )}
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {sectores.data.length > 0 ? (
                                    sectores.data.map((sector) => (
                                        <tr
                                            key={sector.id}
                                            className="transition-colors hover:bg-emerald-50/40 dark:hover:bg-emerald-950/20"
                                        >
                                            {/* Código */}
                                            <td className="whitespace-nowrap px-5 py-4">
                                                <span className="inline-flex rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300">
                                                    {sector.codigo}
                                                </span>
                                            </td>

                                            {/* Nombre */}
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                                                        <Building2 className="size-4" />
                                                    </div>

                                                    <div className="min-w-0">
                                                        <p className="font-semibold text-slate-800 dark:text-slate-100">
                                                            {sector.nombre}
                                                        </p>

                                                        <p className="mt-0.5 text-xs text-slate-400">
                                                            Registro #{sector.id}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Descripción */}
                                            <td className="px-5 py-4">
                                                <p
                                                    className={`line-clamp-2 max-w-[260px] text-sm ${
                                                        sector.descripcion
                                                            ? 'text-slate-600 dark:text-slate-300'
                                                            : 'italic text-slate-400 dark:text-slate-500'
                                                    }`}
                                                    title={
                                                        sector.descripcion ||
                                                        'Sin descripción registrada'
                                                    }
                                                >
                                                    {sector.descripcion ||
                                                        'Sin descripción registrada'}
                                                </p>
                                            </td>

                                            {/* Espacios */}
                                            <td className="px-5 py-4 text-center">
                                                <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-800 dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-300">
                                                    <Layers3 className="size-3.5" />
                                                    {sector.espacios_count.toLocaleString('es-BO')}
                                                </span>
                                            </td>

                                            {/* Estado */}
                                            <td className="px-5 py-4 text-center">
                                                {sector.activo ? (
                                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                                                        <CheckCircle2 className="size-3.5" />
                                                        Activo
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                                        <X className="size-3.5" />
                                                        Inactivo
                                                    </span>
                                                )}
                                            </td>

                                            {/* Acciones */}
                                            {canEdit && (
                                                <td className="px-5 py-4 text-right">
                                                    <Link
                                                        href={`/sectores/${sector.id}/edit`}
                                                        title="Editar sector"
                                                        aria-label={`Editar sector ${sector.nombre}`}
                                                        className="inline-flex size-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-900 dark:border-slate-700 dark:text-slate-300 dark:hover:border-emerald-800 dark:hover:bg-emerald-950/50 dark:hover:text-emerald-300"
                                                    >
                                                        <Pencil className="size-4" />
                                                    </Link>
                                                </td>
                                            )}
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={canEdit ? 6 : 5}
                                            className="px-5 py-16 text-center"
                                        >
                                            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                                                <MapPin className="size-6" />
                                            </div>

                                            <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
                                                No se encontraron sectores
                                            </p>

                                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                                {hayFiltros
                                                    ? 'No existen registros que coincidan con los criterios de búsqueda.'
                                                    : 'Todavía no existen sectores registrados.'}
                                            </p>

                                            {hayFiltros && (
                                                <button
                                                    type="button"
                                                    onClick={limpiar}
                                                    className="mt-3 text-xs font-semibold text-emerald-800 hover:underline dark:text-emerald-400"
                                                >
                                                    Limpiar filtros
                                                </button>
                                            )}

                                            {!hayFiltros && canCreate && (
                                                <Link
                                                    href="/sectores/create"
                                                    className="mt-4 inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-emerald-900 px-4 text-xs font-semibold text-white transition hover:bg-emerald-800 dark:bg-emerald-700 dark:hover:bg-emerald-600"
                                                >
                                                    <Plus className="size-4" />
                                                    Registrar primer sector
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
                                {sectores.from ?? 0}
                            </span>{' '}
                            a{' '}
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                                {sectores.to ?? 0}
                            </span>{' '}
                            de{' '}
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                                {sectores.total}
                            </span>{' '}
                            sectores.
                        </p>

                        {sectores.last_page > 1 && (
                            <nav
                                aria-label="Paginación de sectores"
                                className="flex flex-wrap items-center justify-center gap-1"
                            >
                                {sectores.links.map((link, index) => {
                                    const label = limpiarEtiqueta(link.label);

                                    const normalized = label.toLowerCase();

                                    const isPrevious =
                                        normalized.includes('previous') ||
                                        label.includes('«');

                                    const isNext =
                                        normalized.includes('next') ||
                                        label.includes('»');

                                    const contenido = isPrevious ? (
                                        <ChevronLeft className="size-4" />
                                    ) : isNext ? (
                                        <ChevronRight className="size-4" />
                                    ) : (
                                        label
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
                                            key={`${index}-${label}`}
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
                                            key={`${index}-${label}`}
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
                </div>

                {/* Nota institucional */}
                <div className="flex items-start gap-2 rounded-lg border border-emerald-200/70 bg-emerald-50/50 px-4 py-3 dark:border-emerald-900/50 dark:bg-emerald-950/20">
                    <ShieldCheck className="mt-0.5 size-4 shrink-0 text-emerald-800 dark:text-emerald-400" />

                    <p className="text-xs leading-relaxed text-emerald-900/80 dark:text-emerald-300/80">
                        La información de los sectores forma parte de la
                        organización administrativa del Cementerio General de
                        Viacha. Su consulta y modificación están sujetas a los
                        permisos asignados a cada usuario.
                    </p>
                </div>
            </div>
        </>
    );
}
