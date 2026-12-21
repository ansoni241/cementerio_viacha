import { Head, Link, router } from '@inertiajs/react';
import { useEffect, useState, type FormEvent } from 'react';
import {
    AlarmClock,
    BadgeCheck,
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    Clock3,
    FileClock,
    Search,
    ShieldCheck,
    X,
    XCircle,
} from 'lucide-react';

import type { BreadcrumbItem } from '@/types';

type Persona = {
    nombres: string;
    apellidos: string | null;
    numero_documento: string | null;
};

type Operacion = {
    id: number;
    numero_operacion: string;
    contribuyente: Persona | null;
};

type Servicio = {
    id: number;
    nombre: string;
    genera_vigencia: boolean;
};

type Espacio = {
    id: number;
    codigo: string;
    sector: {
        nombre: string;
    } | null;
};

type EstadoVigencia =
    | 'vencida'
    | 'proxima'
    | 'vigente'
    | 'sin_vigencia';

type Vencimiento = {
    id: number;
    descripcion: string;
    fecha_inicio_vigencia: string | null;
    fecha_fin_vigencia: string | null;
    estado_vigencia: EstadoVigencia;
    dias_restantes: number | null;
    operacion: Operacion | null;
    tipo_servicio: Servicio | null;
    espacio: Espacio | null;
};

type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

type Paginacion = {
    data: Vencimiento[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
    links: PaginationLink[];
};

type Filtros = {
    buscar: string;
    estado: string;
    dias: number;
};

type Estadisticas = {
    total: number;
    vencidas: number;
    proximas: number;
    vigentes: number;
};

type Props = {
    vencimientos: Paginacion;

    filtros?: Filtros | null;

    estadisticas: Estadisticas;
};

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Vencimientos',
        href: '/vencimientos',
    },
];

const rutaVencimientos = '/vencimientos';

function formatDate(value: string | null): string {
    if (!value) {
        return 'Sin fecha';
    }

    const partes = value.slice(0, 10).split('-');

    if (partes.length !== 3) {
        return value;
    }

    const [anio, mes, dia] = partes;

    return `${dia}/${mes}/${anio}`;
}

function paginationLabel(label: string): string {
    return label
        .replace(/&laquo;|&#171;/g, '«')
        .replace(/&raquo;|&#187;/g, '»')
        .replace(/&amp;/g, '&')
        .replace(/<[^>]*>/g, '')
        .trim();
}

const estados: Record<
    EstadoVigencia,
    {
        texto: string;
        clase: string;
        icono: typeof BadgeCheck;
    }
> = {
    vencida: {
        texto: 'Vencida',
        clase:
            'border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300',
        icono: XCircle,
    },
    proxima: {
        texto: 'Próxima a vencer',
        clase:
            'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/60 dark:text-amber-300',
        icono: AlarmClock,
    },
    vigente: {
        texto: 'Vigente',
        clase:
            'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
        icono: BadgeCheck,
    },
    sin_vigencia: {
        texto: 'Sin vigencia',
        clase:
            'border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
        icono: Clock3,
    },
};

function EstadoBadge({ estado }: { estado: EstadoVigencia }) {
    const configuracion = estados[estado] ?? estados.sin_vigencia;
    const Icono = configuracion.icono;

    return (
        <span
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold ${configuracion.clase}`}
        >
            <Icono className="size-3.5" />
            {configuracion.texto}
        </span>
    );
}

function DiasRestantes({
    dias,
    estado,
}: {
    dias: number | null;
    estado: EstadoVigencia;
}) {
    if (dias === null || estado === 'sin_vigencia') {
        return (
            <span className="text-xs text-slate-400 dark:text-slate-500">
                No disponible
            </span>
        );
    }

    if (dias < 0) {
        return (
            <div>
                <p className="font-semibold text-red-700 dark:text-red-400">
                    {Math.abs(dias)} {Math.abs(dias) === 1 ? 'día' : 'días'}
                </p>
                <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">
                    De vencimiento
                </p>
            </div>
        );
    }

    if (dias === 0) {
        return (
            <span className="font-semibold text-amber-700 dark:text-amber-400">
                Vence hoy
            </span>
        );
    }

    return (
        <div>
            <p
                className={`font-semibold tabular-nums ${estado === 'proxima'
                        ? 'text-amber-700 dark:text-amber-400'
                        : 'text-slate-700 dark:text-slate-200'
                    }`}
            >
                {dias} {dias === 1 ? 'día' : 'días'}
            </p>
            <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">
                Restantes
            </p>
        </div>
    );
}

export default function Index({ vencimientos, filtros, estadisticas, }: Props) {
    const buscarInicial = filtros?.buscar ?? '';
    const estadoInicial = filtros?.estado ?? '';
    const diasInicial = String(filtros?.dias ?? 30);

    const [buscar, setBuscar] = useState(buscarInicial);
    const [estado, setEstado] = useState(estadoInicial);
    const [dias, setDias] = useState(diasInicial);

    useEffect(() => {
        setBuscar(buscarInicial);
        setEstado(estadoInicial);
        setDias(diasInicial);
    }, [buscarInicial, estadoInicial, diasInicial]);

    const hayFiltros = Boolean(
        buscar.trim() ||
        estado ||
        dias !== '30',
    );

    function consultar(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        router.get(
            rutaVencimientos,
            {
                buscar: buscar.trim() || undefined,
                estado: estado || undefined,
                dias: Number(dias) || 30,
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
        setDias('30');

        router.get(
            rutaVencimientos,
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
            titulo: 'Total de vigencias',
            valor: estadisticas.total,
            descripcion: 'Registros con vigencia identificada',
            icono: FileClock,
            color: 'text-emerald-800 dark:text-emerald-300',
            fondo: 'bg-emerald-50 dark:bg-emerald-950',
        },
        {
            titulo: 'Vigencias vencidas',
            valor: estadisticas.vencidas,
            descripcion: 'Servicios que ya superaron su vencimiento',
            icono: XCircle,
            color: 'text-red-700 dark:text-red-300',
            fondo: 'bg-red-50 dark:bg-red-950',
        },
        {
            titulo: 'Próximas a vencer',
            valor: estadisticas.proximas,
            descripcion: `Vencen dentro de los próximos ${filtros?.dias ?? 30} días`,
            icono: AlarmClock,
            color: 'text-amber-700 dark:text-amber-300',
            fondo: 'bg-amber-50 dark:bg-amber-950',
        },
        {
            titulo: 'Vigencias vigentes',
            valor: estadisticas.vigentes,
            descripcion: 'Superan el período de aviso seleccionado',
            icono: BadgeCheck,
            color: 'text-emerald-800 dark:text-emerald-300',
            fondo: 'bg-emerald-50 dark:bg-emerald-950',
        },
    ];

    return (
        <>
            <Head title="Control de vencimientos" />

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
                                    Control de vencimientos
                                </h1>

                                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                                    Seguimiento
                                </span>
                            </div>

                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                Seguimiento de las fechas de vigencia de los
                                servicios registrados en las operaciones del
                                Cementerio General de Viacha.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Estadísticas */}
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
                                Buscar y filtrar vencimientos
                            </h2>

                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Busca por titular, documento, operación o
                                servicio y filtra por estado y anticipación.
                            </p>
                        </div>
                    </div>

                    <form
                        onSubmit={consultar}
                        className="grid gap-3 p-4 md:grid-cols-2 xl:grid-cols-4"
                    >
                        <div className="flex flex-col gap-1.5 xl:col-span-2">
                            <label
                                htmlFor="buscar"
                                className="text-xs font-semibold text-slate-600 dark:text-slate-300"
                            >
                                Titular, documento, operación o servicio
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
                                    placeholder="Buscar titular, documento, operación o servicio..."
                                    maxLength={150}
                                    className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500"
                                />
                            </div>
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label
                                htmlFor="estado"
                                className="text-xs font-semibold text-slate-600 dark:text-slate-300"
                            >
                                Estado de vigencia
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
                                <option value="vencida">Vencidas</option>
                                <option value="proxima">
                                    Próximas a vencer
                                </option>
                                <option value="vigente">Vigentes</option>
                            </select>
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label
                                htmlFor="dias"
                                className="text-xs font-semibold text-slate-600 dark:text-slate-300"
                            >
                                Aviso de vencimiento
                            </label>

                            <select
                                id="dias"
                                value={dias}
                                onChange={(event) =>
                                    setDias(event.target.value)
                                }
                                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-emerald-500"
                            >
                                <option value="7">7 días</option>
                                <option value="15">15 días</option>
                                <option value="30">30 días</option>
                                <option value="60">60 días</option>
                                <option value="90">90 días</option>
                            </select>
                        </div>

                        <div className="flex flex-wrap gap-2 md:col-span-2 xl:col-span-4">
                            <button
                                type="submit"
                                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-emerald-900 px-4 text-sm font-semibold text-white transition hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 dark:bg-emerald-700 dark:hover:bg-emerald-600"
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
                                    Limpiar filtros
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
                                Registro de vencimientos
                            </h2>

                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                Consulta las fechas de inicio, vencimiento y
                                estado de cada vigencia.
                            </p>
                        </div>

                        <span className="w-fit rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            {vencimientos.total.toLocaleString('es-BO')} registros
                        </span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1250px] text-left text-sm">
                            <thead className="bg-slate-50 dark:bg-slate-950/70">
                                <tr className="border-b border-slate-200 dark:border-slate-800">
                                    <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Operación / titular
                                    </th>

                                    <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Servicio
                                    </th>

                                    <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Espacio
                                    </th>

                                    <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Inicio de vigencia
                                    </th>

                                    <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Fecha de vencimiento
                                    </th>

                                    <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Tiempo
                                    </th>

                                    <th className="px-5 py-3.5 text-center text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Estado
                                    </th>

                                    <th className="px-5 py-3.5 text-right text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Acción
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {vencimientos.data.length > 0 ? (
                                    vencimientos.data.map((item) => {
                                        const titular =
                                            item.operacion?.contribuyente;

                                        const nombreTitular = titular
                                            ? `${titular.nombres} ${titular.apellidos ?? ''}`.trim()
                                            : 'Sin titular';

                                        const nombreServicio =
                                            item.tipo_servicio?.nombre ??
                                            item.descripcion;

                                        const espacio = item.espacio
                                            ? `${item.espacio.sector?.nombre ?? 'Sector'} / ${item.espacio.codigo}`
                                            : 'No aplica';

                                        return (
                                            <tr
                                                key={item.id}
                                                className="transition-colors hover:bg-emerald-50/40 dark:hover:bg-emerald-950/20"
                                            >
                                                {/* Operación / titular */}
                                                <td className="px-5 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                                                            <FileClock className="size-4" />
                                                        </div>

                                                        <div className="min-w-0">
                                                            <p className="font-semibold text-slate-800 dark:text-slate-100">
                                                                {item.operacion?.numero_operacion ??
                                                                    'Sin operación'}
                                                            </p>

                                                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                                                {nombreTitular}
                                                            </p>

                                                            {titular?.numero_documento && (
                                                                <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">
                                                                    Doc.:{' '}
                                                                    {titular.numero_documento}
                                                                </p>
                                                            )}

                                                            <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">
                                                                Registro #
                                                                {item.id}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* Servicio */}
                                                <td className="px-5 py-4">
                                                    <p className="font-medium text-slate-800 dark:text-slate-100">
                                                        {nombreServicio}
                                                    </p>

                                                    {item.tipo_servicio && (
                                                        <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">
                                                            {item.tipo_servicio.genera_vigencia
                                                                ? 'Genera vigencia'
                                                                : 'Servicio registrado'}
                                                        </p>
                                                    )}
                                                </td>

                                                {/* Espacio */}
                                                <td className="px-5 py-4">
                                                    <p className="text-slate-700 dark:text-slate-300">
                                                        {espacio}
                                                    </p>
                                                </td>

                                                {/* Inicio */}
                                                <td className="whitespace-nowrap px-5 py-4">
                                                    <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                                                        <CalendarDays className="size-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
                                                        {formatDate(
                                                            item.fecha_inicio_vigencia,
                                                        )}
                                                    </div>
                                                </td>

                                                {/* Vencimiento */}
                                                <td className="whitespace-nowrap px-5 py-4">
                                                    <div className="flex items-center gap-2 font-medium text-slate-800 dark:text-slate-100">
                                                        <Clock3 className="size-4 shrink-0 text-slate-400" />
                                                        {formatDate(
                                                            item.fecha_fin_vigencia,
                                                        )}
                                                    </div>
                                                </td>

                                                {/* Días restantes */}
                                                <td className="px-5 py-4">
                                                    <DiasRestantes
                                                        dias={item.dias_restantes}
                                                        estado={item.estado_vigencia}
                                                    />
                                                </td>

                                                {/* Estado */}
                                                <td className="px-5 py-4 text-center">
                                                    <EstadoBadge
                                                        estado={item.estado_vigencia}
                                                    />
                                                </td>

                                                {/* Acción */}
                                                <td className="px-5 py-4 text-right">
                                                    {item.operacion && (
                                                        <Link
                                                            href={`/operaciones/${item.operacion.id}`}
                                                            className="inline-flex h-8 items-center justify-center rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-900 dark:border-slate-700 dark:text-slate-300 dark:hover:border-emerald-800 dark:hover:bg-emerald-950/50 dark:hover:text-emerald-300"
                                                        >
                                                            Ver operación
                                                        </Link>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={8}
                                            className="px-5 py-16 text-center"
                                        >
                                            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                                                <Search className="size-6" />
                                            </div>

                                            <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
                                                No se encontraron vencimientos
                                            </p>

                                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                                {hayFiltros
                                                    ? 'Prueba modificando los criterios de búsqueda.'
                                                    : 'No existen registros de vigencia para mostrar.'}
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
                                {vencimientos.from ?? 0}
                            </span>{' '}
                            a{' '}
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                                {vencimientos.to ?? 0}
                            </span>{' '}
                            de{' '}
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                                {vencimientos.total}
                            </span>{' '}
                            registros
                        </p>

                        {vencimientos.last_page > 1 && (
                            <nav
                                aria-label="Paginación de vencimientos"
                                className="flex flex-wrap items-center justify-center gap-1"
                            >
                                {vencimientos.links.map((link, position) => {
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

                                    const className = `inline-flex h-8 min-w-8 items-center justify-center rounded-lg border px-2.5 text-xs font-semibold transition ${link.active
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
                        El control de vencimientos permite realizar el
                        seguimiento de las vigencias registradas en las
                        operaciones del Cementerio General de Viacha. Las
                        fechas de inicio y finalización deben conservarse
                        conforme a las condiciones registradas en cada
                        operación.
                    </p>
                </div>
            </div>
        </>
    );
}
