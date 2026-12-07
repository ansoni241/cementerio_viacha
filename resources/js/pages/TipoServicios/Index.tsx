
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useEffect, useState, type FormEvent } from 'react';
import {
    CalendarDays,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    CircleAlert,
    FileText,
    Layers3,
    MapPin,
    Pencil,
    Plus,
    Search,
    ShieldCheck,
    Trash2,
    X,
    XCircle,
} from 'lucide-react';

import AppLayout from '@/layouts/app-layout';
import {
    index,
    create,
    edit,
    destroy,
} from '@/routes/tipo-servicios';

import type { BreadcrumbItem } from '@/types';

type Servicio = {
    id: number;
    codigo: string;
    nombre: string;
    descripcion: string | null;
    categoria: string;
    requiere_espacio: boolean;
    genera_vigencia: boolean;
    activo: boolean;
    tarifas_count: number;
    tiene_regla_vigencia: boolean;
};

type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

type Estadisticas = {
    total: number;
    activos: number;
    inactivos: number;
    con_vigencia: number;
};

type Categoria = {
    valor: string;
    nombre: string;
};

type AuthProps = {
    roles?: string[];
    permissions?: string[];
};

type Props = {
    servicios: {
        data: Servicio[];
        links: PaginationLink[];
        current_page: number;
        last_page: number;
        from: number | null;
        to: number | null;
        total: number;
    };
    estadisticas: Estadisticas;
    categorias: Record<string, string> | string[];
    filtros: {
        buscar: string;
        estado: string;
        categoria: string;
    };
};

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Tipos de servicios',
        href: index().url,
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

function formatearTexto(valor: string): string {
    return valor
        .replaceAll('_', ' ')
        .toLowerCase()
        .replace(/\b\p{L}/gu, (letra) => letra.toUpperCase());
}

function obtenerCategorias(
    categorias: Record<string, string> | string[],
): Categoria[] {
    if (Array.isArray(categorias)) {
        return categorias.map((categoria) => ({
            valor: categoria,
            nombre: formatearTexto(categoria),
        }));
    }

    return Object.entries(categorias).map(([valor, nombre]) => ({
        valor,
        nombre,
    }));
}

function CategoriaBadge({
    categoria,
    nombre,
}: {
    categoria: string;
    nombre: string;
}) {
    const estilos: Record<string, string> = {
        ASIGNACION:
            'border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-300',
        RENOVACION:
            'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300',
        MANTENIMIENTO:
            'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300',
        ADMINISTRATIVO:
            'border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
        OTROS:
            'border-purple-200 bg-purple-50 text-purple-800 dark:border-purple-900 dark:bg-purple-950/50 dark:text-purple-300',
    };

    return (
        <span
            className={`inline-flex whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold ${
                estilos[categoria] ??
                'border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }`}
        >
            {nombre}
        </span>
    );
}

function Caracteristica({
    icono: Icono,
    texto,
    activa,
}: {
    icono: typeof MapPin;
    texto: string;
    activa: boolean;
}) {
    return (
        <span className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
            <Icono
                className={`size-3.5 shrink-0 ${
                    activa
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-slate-400 dark:text-slate-500'
                }`}
            />
            {texto}
        </span>
    );
}

export default function Index({
    servicios,
    estadisticas,
    categorias,
    filtros,
}: Props) {
    const { auth } = usePage().props as unknown as {
        auth?: AuthProps;
    };

    const permisos = auth?.permissions ?? [];
    const roles = auth?.roles ?? [];

    const esDeveloper = roles.includes('Developer');

    const puedeCrear =
        esDeveloper || permisos.includes('tipo-servicios.create');

    const puedeEditar =
        esDeveloper || permisos.includes('tipo-servicios.edit');

    const puedeEliminar =
        esDeveloper || permisos.includes('tipo-servicios.delete');

    const opcionesCategorias = obtenerCategorias(categorias);

    const [buscar, setBuscar] = useState(filtros.buscar ?? '');
    const [estado, setEstado] = useState(filtros.estado ?? '');
    const [categoria, setCategoria] = useState(filtros.categoria ?? '');

    useEffect(() => {
        setBuscar(filtros.buscar ?? '');
        setEstado(filtros.estado ?? '');
        setCategoria(filtros.categoria ?? '');
    }, [filtros.buscar, filtros.estado, filtros.categoria]);

    const hayFiltros = Boolean(
        buscar.trim() || estado || categoria,
    );

    function aplicarFiltros(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        router.get(
            index().url,
            {
                buscar: buscar.trim() || undefined,
                estado: estado || undefined,
                categoria: categoria || undefined,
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
        setEstado('');
        setCategoria('');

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

    function eliminar(servicio: Servicio) {
        const mensaje =
            `¿Estás seguro de eliminar el tipo de servicio "${servicio.nombre}"?\n\n` +
            'Esta acción no se podrá deshacer.';

        if (!window.confirm(mensaje)) {
            return;
        }

        router.delete(destroy(servicio.id).url, {
            preserveScroll: true,
        });
    }

    const indicadores = [
        {
            titulo: 'Total de servicios',
            valor: estadisticas.total,
            descripcion: 'Tipos de servicios registrados',
            icono: Layers3,
            color: 'text-emerald-800 dark:text-emerald-300',
            fondo: 'bg-emerald-50 dark:bg-emerald-950',
        },
        {
            titulo: 'Servicios activos',
            valor: estadisticas.activos,
            descripcion: 'Habilitados para su utilización',
            icono: CheckCircle2,
            color: 'text-emerald-700 dark:text-emerald-400',
            fondo: 'bg-emerald-50 dark:bg-emerald-950',
        },
        {
            titulo: 'Servicios inactivos',
            valor: estadisticas.inactivos,
            descripcion: 'Deshabilitados actualmente',
            icono: XCircle,
            color: 'text-slate-600 dark:text-slate-300',
            fondo: 'bg-slate-100 dark:bg-slate-800',
        },
        {
            titulo: 'Servicios con vigencia',
            valor: estadisticas.con_vigencia,
            descripcion: 'Generan un período de vigencia',
            icono: CalendarDays,
            color: 'text-blue-700 dark:text-blue-300',
            fondo: 'bg-blue-50 dark:bg-blue-950',
        },
    ];

    return (
        <>
            <Head title="Tipos de servicios" />

            <div className="flex flex-col gap-6 p-4 sm:p-6">
                {/* Encabezado */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex items-start gap-3">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-950 text-white shadow-sm dark:bg-emerald-900">
                            <Layers3 className="size-6" />
                        </div>

                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                                    Tipos de servicios
                                </h1>

                                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                                    Configuración
                                </span>
                            </div>

                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                Administración de los servicios disponibles
                                del Cementerio General de Viacha.
                            </p>
                        </div>
                    </div>

                    {puedeCrear && (
                        <Link
                            href={create().url}
                            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-emerald-900 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 dark:bg-emerald-700 dark:hover:bg-emerald-600"
                        >
                            <Plus className="size-4" />
                            Nuevo servicio
                        </Link>
                    )}
                </div>

                {/* Indicadores globales */}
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

                {/* Filtros */}
                <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex items-center gap-3 border-b border-slate-200 p-4 dark:border-slate-800">
                        <div className="flex size-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                            <Search className="size-4" />
                        </div>

                        <div>
                            <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                                Buscar y filtrar servicios
                            </h2>

                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Filtra por código, nombre, estado o categoría.
                            </p>
                        </div>
                    </div>

                    <form
                        onSubmit={aplicarFiltros}
                        className="flex flex-col gap-3 p-4 lg:flex-row lg:items-end"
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
                                    placeholder="Ej. REN-001, Renovación..."
                                    className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500"
                                />
                            </div>
                        </div>

                        <div className="w-full lg:w-44">
                            <label
                                htmlFor="estado"
                                className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
                            >
                                Estado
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

                        <div className="w-full lg:w-52">
                            <label
                                htmlFor="categoria"
                                className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
                            >
                                Categoría
                            </label>

                            <select
                                id="categoria"
                                value={categoria}
                                onChange={(event) =>
                                    setCategoria(event.target.value)
                                }
                                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-emerald-500"
                            >
                                <option value="">Todas las categorías</option>

                                {opcionesCategorias.map((item) => (
                                    <option
                                        key={item.valor}
                                        value={item.valor}
                                    >
                                        {item.nombre}
                                    </option>
                                ))}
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
                                Servicios registrados
                            </h2>

                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                Consulta las características y configuración
                                de cada servicio.
                            </p>
                        </div>

                        <span className="w-fit rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            {servicios.total.toLocaleString('es-BO')} registros
                        </span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1100px] text-left text-sm">
                            <thead className="bg-slate-50 dark:bg-slate-950/70">
                                <tr className="border-b border-slate-200 dark:border-slate-800">
                                    <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Código
                                    </th>

                                    <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Servicio
                                    </th>

                                    <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Categoría
                                    </th>

                                    <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Características
                                    </th>

                                    <th className="px-5 py-3.5 text-center text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Tarifas
                                    </th>

                                    <th className="px-5 py-3.5 text-center text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Estado
                                    </th>

                                    {(puedeEditar || puedeEliminar) && (
                                        <th className="px-5 py-3.5 text-right text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                            Acciones
                                        </th>
                                    )}
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {servicios.data.length > 0 ? (
                                    servicios.data.map((servicio) => {
                                        const tieneDependencias =
                                            servicio.tarifas_count > 0 ||
                                            servicio.tiene_regla_vigencia;

                                        const categoriaNombre =
                                            opcionesCategorias.find(
                                                (item) =>
                                                    item.valor ===
                                                    servicio.categoria,
                                            )?.nombre ??
                                            formatearTexto(servicio.categoria);

                                        return (
                                            <tr
                                                key={servicio.id}
                                                className="transition-colors hover:bg-emerald-50/40 dark:hover:bg-emerald-950/20"
                                            >
                                                {/* Código */}
                                                <td className="whitespace-nowrap px-5 py-4">
                                                    <span className="inline-flex rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300">
                                                        {servicio.codigo}
                                                    </span>
                                                </td>

                                                {/* Servicio */}
                                                <td className="min-w-[220px] px-5 py-4">
                                                    <div className="flex items-start gap-3">
                                                        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                                                            <Layers3 className="size-4" />
                                                        </div>

                                                        <div className="min-w-0">
                                                            <p className="font-semibold text-slate-800 dark:text-slate-100">
                                                                {servicio.nombre}
                                                            </p>

                                                            <p className="mt-0.5 text-xs text-slate-400">
                                                                Registro #{servicio.id}
                                                            </p>

                                                            {servicio.descripcion && (
                                                                <p
                                                                    className="mt-1 line-clamp-2 max-w-[280px] text-xs text-slate-500 dark:text-slate-400"
                                                                    title={servicio.descripcion}
                                                                >
                                                                    {servicio.descripcion}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* Categoría */}
                                                <td className="px-5 py-4">
                                                    <CategoriaBadge
                                                        categoria={servicio.categoria}
                                                        nombre={categoriaNombre}
                                                    />
                                                </td>

                                                {/* Características */}
                                                <td className="min-w-[230px] px-5 py-4">
                                                    <div className="flex flex-col gap-2">
                                                        <Caracteristica
                                                            icono={MapPin}
                                                            texto={
                                                                servicio.requiere_espacio
                                                                    ? 'Requiere espacio'
                                                                    : 'No requiere espacio'
                                                            }
                                                            activa={servicio.requiere_espacio}
                                                        />

                                                        <Caracteristica
                                                            icono={CalendarDays}
                                                            texto={
                                                                servicio.genera_vigencia
                                                                    ? 'Genera vigencia'
                                                                    : 'Sin vigencia'
                                                            }
                                                            activa={servicio.genera_vigencia}
                                                        />

                                                        {servicio.genera_vigencia && (
                                                            <Caracteristica
                                                                icono={
                                                                    servicio.tiene_regla_vigencia
                                                                        ? CheckCircle2
                                                                        : CircleAlert
                                                                }
                                                                texto={
                                                                    servicio.tiene_regla_vigencia
                                                                        ? 'Regla de vigencia configurada'
                                                                        : 'Falta configurar regla de vigencia'
                                                                }
                                                                activa={servicio.tiene_regla_vigencia}
                                                            />
                                                        )}
                                                    </div>
                                                </td>

                                                {/* Tarifas */}
                                                <td className="px-5 py-4 text-center">
                                                    <span className="inline-flex min-w-9 items-center justify-center rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                                        {servicio.tarifas_count.toLocaleString('es-BO')}
                                                    </span>
                                                </td>

                                                {/* Estado */}
                                                <td className="px-5 py-4 text-center">
                                                    {servicio.activo ? (
                                                        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                                                            <CheckCircle2 className="size-3.5" />
                                                            Activo
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                                            <XCircle className="size-3.5" />
                                                            Inactivo
                                                        </span>
                                                    )}
                                                </td>

                                                {/* Acciones */}
                                                {(puedeEditar || puedeEliminar) && (
                                                    <td className="px-5 py-4">
                                                        <div className="flex items-center justify-end gap-2">
                                                            {puedeEditar && (
                                                                <Link
                                                                    href={edit(servicio.id).url}
                                                                    title="Editar servicio"
                                                                    aria-label={`Editar ${servicio.nombre}`}
                                                                    className="inline-flex size-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-900 dark:border-slate-700 dark:text-slate-300 dark:hover:border-emerald-800 dark:hover:bg-emerald-950/50 dark:hover:text-emerald-300"
                                                                >
                                                                    <Pencil className="size-3.5" />
                                                                </Link>
                                                            )}

                                                            {puedeEliminar && (
                                                                <button
                                                                    type="button"
                                                                    disabled={tieneDependencias}
                                                                    onClick={() =>
                                                                        eliminar(servicio)
                                                                    }
                                                                    title={
                                                                        tieneDependencias
                                                                            ? 'No se puede eliminar: tiene tarifas o una regla de vigencia asociada.'
                                                                            : 'Eliminar servicio'
                                                                    }
                                                                    aria-label={`Eliminar ${servicio.nombre}`}
                                                                    className="inline-flex size-8 items-center justify-center rounded-lg border border-red-200 text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/40 dark:disabled:hover:bg-transparent"
                                                                >
                                                                    <Trash2 className="size-3.5" />
                                                                </button>
                                                            )}
                                                        </div>
                                                    </td>
                                                )}
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={
                                                puedeEditar || puedeEliminar
                                                    ? 7
                                                    : 6
                                            }
                                            className="px-5 py-16 text-center"
                                        >
                                            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                                                <Layers3 className="size-6" />
                                            </div>

                                            <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
                                                No se encontraron tipos de
                                                servicios
                                            </p>

                                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                                {hayFiltros
                                                    ? 'Prueba modificando los criterios de búsqueda.'
                                                    : 'Todavía no existen servicios registrados.'}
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
                                                    <Plus className="size-4" />
                                                    Registrar primer servicio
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
                                {servicios.from ?? 0}
                            </span>{' '}
                            a{' '}
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                                {servicios.to ?? 0}
                            </span>{' '}
                            de{' '}
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                                {servicios.total}
                            </span>{' '}
                            servicios
                        </p>

                        {servicios.last_page > 1 && (
                            <nav
                                aria-label="Paginación de tipos de servicios"
                                className="flex flex-wrap items-center justify-center gap-1"
                            >
                                {servicios.links.map((link, index) => {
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
                        Los tipos de servicios definen las características
                        operativas de las atenciones del Cementerio General de
                        Viacha. Sus tarifas y reglas de vigencia deben
                        mantenerse conforme a la configuración institucional.
                    </p>
                </div>
            </div>
        </>
    );
}
