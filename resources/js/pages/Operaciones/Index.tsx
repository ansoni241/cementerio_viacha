import { Head, Link, router, usePage } from '@inertiajs/react';
import { useEffect, useState, type FormEvent } from 'react';
import {
    ArrowLeft,
    ArrowRight,
    BadgeCheck,
    CalendarDays,
    ClipboardList,
    Clock3,
    Eye,
    FilePlus2,
    FileText,
    ReceiptText,
    Search,
    ShieldCheck,
    Users,
    X,
    XCircle,
} from 'lucide-react';

type Contribuyente = {
    nombres: string;
    apellidos: string | null;
    numero_documento: string | null;
};

type Detalle = {
    id: number;
    descripcion: string;
    subtotal: number | string;
};

type Operacion = {
    id: number;
    numero_operacion: string;
    fecha_operacion: string;
    estado: string;
    importe_total: number | string;
    contribuyente: Contribuyente | null;
    detalles: Detalle[];
};

type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

type Paginacion = {
    data: Operacion[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
    links: PaginationLink[];
};

type Estadisticas = {
    total: number;
    borrador: number;
    pendiente: number;
    pagado: number;
    anulado: number;
};

type Filtros = {
    buscar: string;
    estado: string;
    desde: string;
    hasta: string;
};

type AuthProps = {
    permissions?: string[];
    roles?: string[];
};

type Props = {
    operaciones: Paginacion;
    estadisticas: Estadisticas;
    filtros?: Filtros | null;
};

const rutaOperaciones = '/operaciones';

const moneda = new Intl.NumberFormat('es-BO', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
});

function formatCurrency(importe: number | string): string {
    return `Bs. ${moneda.format(Number(importe))}`;
}

function formatDate(valor: string | null): string {
    if (!valor) {
        return '—';
    }

    const partes = valor.substring(0, 10).split('-');

    if (partes.length !== 3) {
        return valor;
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
    string,
    {
        texto: string;
        clase: string;
        icono: typeof BadgeCheck;
    }
> = {
    borrador: {
        texto: 'Borrador',
        clase:
            'border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
        icono: FileText,
    },
    pendiente: {
        texto: 'Pendiente',
        clase:
            'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/60 dark:text-amber-300',
        icono: Clock3,
    },
    pagado: {
        texto: 'Pagado',
        clase:
            'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
        icono: BadgeCheck,
    },
    anulado: {
        texto: 'Anulado',
        clase:
            'border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300',
        icono: XCircle,
    },
};

function EstadoBadge({ estado }: { estado: string }) {
    const configuracion = estados[estado] ?? {
        texto: estado,
        clase:
            'border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
        icono: FileText,
    };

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

export default function Index({
    operaciones,
    estadisticas,
    filtros,
}: Props) {
    const { auth } = usePage().props as unknown as {
        auth?: AuthProps;
    };

    const permisos = auth?.permissions ?? [];
    const roles = auth?.roles ?? [];

    const esDeveloper = roles.includes('Developer');

    const puedeCrear =
        esDeveloper || permisos.includes('operaciones.create');

    const buscarInicial = filtros?.buscar ?? '';
    const estadoInicial = filtros?.estado ?? '';
    const desdeInicial = filtros?.desde ?? '';
    const hastaInicial = filtros?.hasta ?? '';

    const [buscar, setBuscar] = useState(buscarInicial);
    const [estado, setEstado] = useState(estadoInicial);
    const [desde, setDesde] = useState(desdeInicial);
    const [hasta, setHasta] = useState(hastaInicial);

    useEffect(() => {
        setBuscar(buscarInicial);
        setEstado(estadoInicial);
        setDesde(desdeInicial);
        setHasta(hastaInicial);
    }, [
        buscarInicial,
        estadoInicial,
        desdeInicial,
        hastaInicial,
    ]);

    const hayFiltros = Boolean(
        buscar.trim() || estado || desde || hasta,
    );

    function aplicarFiltros(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        router.get(
            rutaOperaciones,
            {
                buscar: buscar.trim() || undefined,
                estado: estado || undefined,
                desde: desde || undefined,
                hasta: hasta || undefined,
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
        setDesde('');
        setHasta('');

        router.get(
            rutaOperaciones,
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
            titulo: 'Total de operaciones',
            valor: estadisticas.total,
            descripcion: 'Registros en todo el sistema',
            icono: ReceiptText,
            color: 'text-emerald-800 dark:text-emerald-300',
            fondo: 'bg-emerald-50 dark:bg-emerald-950',
        },
        {
            titulo: 'Borradores',
            valor: estadisticas.borrador,
            descripcion: 'Operaciones sin confirmar',
            icono: FileText,
            color: 'text-slate-600 dark:text-slate-300',
            fondo: 'bg-slate-100 dark:bg-slate-800',
        },
        {
            titulo: 'Pendientes',
            valor: estadisticas.pendiente,
            descripcion: 'Operaciones por completar',
            icono: Clock3,
            color: 'text-amber-700 dark:text-amber-300',
            fondo: 'bg-amber-50 dark:bg-amber-950',
        },
        {
            titulo: 'Pagadas',
            valor: estadisticas.pagado,
            descripcion: 'Operaciones con pago completo',
            icono: BadgeCheck,
            color: 'text-emerald-700 dark:text-emerald-400',
            fondo: 'bg-emerald-50 dark:bg-emerald-950',
        },
        {
            titulo: 'Anuladas',
            valor: estadisticas.anulado,
            descripcion: 'Operaciones anuladas',
            icono: XCircle,
            color: 'text-red-700 dark:text-red-300',
            fondo: 'bg-red-50 dark:bg-red-950',
        },
    ];

    return (
        <>
            <Head title="Administración de operaciones" />

            <div className="flex flex-col gap-6 p-4 sm:p-6">
                {/* Encabezado */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex items-start gap-3">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-950 text-white shadow-sm dark:bg-emerald-900">
                            <ClipboardList className="size-6" />
                        </div>

                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                                    Operaciones
                                </h1>

                                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                                    Gestión
                                </span>
                            </div>

                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                Registro, seguimiento y consulta de las
                                operaciones del Cementerio General de Viacha.
                            </p>
                        </div>
                    </div>

                    {puedeCrear && (
                        <Link
                            href="/operaciones/create"
                            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-emerald-900 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 dark:bg-emerald-700 dark:hover:bg-emerald-600"
                        >
                            <FilePlus2 className="size-4" />
                            Nueva operación
                        </Link>
                    )}
                </div>

                {/* Estadísticas globales */}
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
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

                {/* Buscador y filtros */}
                <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex items-center gap-3 border-b border-slate-200 p-4 dark:border-slate-800">
                        <div className="flex size-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                            <Search className="size-4" />
                        </div>

                        <div>
                            <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                                Buscar y filtrar operaciones
                            </h2>

                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Busca por número de operación, titular,
                                documento o servicio. También puedes filtrar
                                por estado y período.
                            </p>
                        </div>
                    </div>

                    <form
                        onSubmit={aplicarFiltros}
                        className="grid gap-3 p-4 md:grid-cols-2 xl:grid-cols-4"
                    >
                        {/* Búsqueda */}
                        <div className="flex flex-col gap-1.5 md:col-span-2">
                            <label
                                htmlFor="buscar"
                                className="text-xs font-semibold text-slate-600 dark:text-slate-300"
                            >
                                Búsqueda general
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
                                    maxLength={150}
                                    placeholder="N.º operación, titular, documento o servicio..."
                                    className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500"
                                />
                            </div>
                        </div>

                        {/* Estado */}
                        <div className="flex flex-col gap-1.5">
                            <label
                                htmlFor="estado"
                                className="text-xs font-semibold text-slate-600 dark:text-slate-300"
                            >
                                Estado de operación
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
                                <option value="borrador">Borradores</option>
                                <option value="pendiente">Pendientes</option>
                                <option value="pagado">Pagadas</option>
                                <option value="anulado">Anuladas</option>
                            </select>
                        </div>

                        {/* Fecha desde */}
                        <div className="flex flex-col gap-1.5">
                            <label
                                htmlFor="desde"
                                className="text-xs font-semibold text-slate-600 dark:text-slate-300"
                            >
                                Fecha desde
                            </label>

                            <input
                                id="desde"
                                type="date"
                                value={desde}
                                max={hasta || undefined}
                                onChange={(event) =>
                                    setDesde(event.target.value)
                                }
                                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-emerald-500"
                            />
                        </div>

                        {/* Fecha hasta */}
                        <div className="flex flex-col gap-1.5">
                            <label
                                htmlFor="hasta"
                                className="text-xs font-semibold text-slate-600 dark:text-slate-300"
                            >
                                Fecha hasta
                            </label>

                            <input
                                id="hasta"
                                type="date"
                                value={hasta}
                                min={desde || undefined}
                                onChange={(event) =>
                                    setHasta(event.target.value)
                                }
                                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-emerald-500"
                            />
                        </div>

                        {/* Acciones de filtros */}
                        <div className="flex flex-wrap items-end gap-2 md:col-span-2 xl:col-span-4">
                            <button
                                type="submit"
                                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-emerald-900 px-4 text-sm font-semibold text-white transition hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 dark:bg-emerald-700 dark:hover:bg-emerald-600"
                            >
                                <Search className="size-4" />
                                Buscar operaciones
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

                {/* Historial */}
                <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex flex-col justify-between gap-2 border-b border-slate-200 p-4 dark:border-slate-800 sm:flex-row sm:items-center">
                        <div>
                            <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                                Historial de operaciones
                            </h2>

                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                Consulta los trámites, importes y estados
                                de las operaciones registradas.
                            </p>
                        </div>

                        <span className="w-fit rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            {operaciones.total.toLocaleString('es-BO')} resultados
                        </span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1150px] text-left text-sm">
                            <thead className="bg-slate-50 dark:bg-slate-950/70">
                                <tr className="border-b border-slate-200 dark:border-slate-800">
                                    <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        N.º operación
                                    </th>

                                    <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Fecha
                                    </th>

                                    <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Contribuyente
                                    </th>

                                    <th className="px-5 py-3.5 text-center text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Servicios
                                    </th>

                                    <th className="px-5 py-3.5 text-right text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Importe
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
                                {operaciones.data.length > 0 ? (
                                    operaciones.data.map((operacion) => {
                                        const contribuyente =
                                            operacion.contribuyente;

                                        const nombreContribuyente =
                                            contribuyente
                                                ? `${contribuyente.nombres} ${contribuyente.apellidos ?? ''}`.trim()
                                                : 'Sin contribuyente';

                                        return (
                                            <tr
                                                key={operacion.id}
                                                className="transition-colors hover:bg-emerald-50/40 dark:hover:bg-emerald-950/20"
                                            >
                                                {/* Operación */}
                                                <td className="whitespace-nowrap px-5 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                                                            <ReceiptText className="size-4" />
                                                        </div>

                                                        <div>
                                                            <p className="font-semibold text-slate-800 dark:text-slate-100">
                                                                {operacion.numero_operacion}
                                                            </p>

                                                            <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">
                                                                Registro #{operacion.id}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* Fecha */}
                                                <td className="whitespace-nowrap px-5 py-4">
                                                    <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                                                        <CalendarDays className="size-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
                                                        {formatDate(
                                                            operacion.fecha_operacion,
                                                        )}
                                                    </div>
                                                </td>

                                                {/* Contribuyente */}
                                                <td className="px-5 py-4">
                                                    <p className="font-semibold text-slate-800 dark:text-slate-100">
                                                        {nombreContribuyente}
                                                    </p>

                                                    <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">
                                                        {contribuyente?.numero_documento
                                                            ? `Doc.: ${contribuyente.numero_documento}`
                                                            : 'Sin documento'}
                                                    </p>
                                                </td>

                                                {/* Servicios */}
                                                <td className="px-5 py-4 text-center">
                                                    <span className="inline-flex min-w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                                        {operacion.detalles.length}
                                                    </span>
                                                </td>

                                                {/* Importe */}
                                                <td className="whitespace-nowrap px-5 py-4 text-right">
                                                    <p className="font-bold tabular-nums text-slate-900 dark:text-slate-100">
                                                        {formatCurrency(
                                                            operacion.importe_total,
                                                        )}
                                                    </p>
                                                </td>

                                                {/* Estado */}
                                                <td className="px-5 py-4 text-center">
                                                    <EstadoBadge
                                                        estado={operacion.estado}
                                                    />
                                                </td>

                                                {/* Acción */}
                                                <td className="whitespace-nowrap px-5 py-4 text-right">
                                                    <Link
                                                        href={`/operaciones/${operacion.id}`}
                                                        className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-900 dark:border-slate-700 dark:text-slate-300 dark:hover:border-emerald-800 dark:hover:bg-emerald-950/50 dark:hover:text-emerald-300"
                                                    >
                                                        <Eye className="size-3.5" />
                                                        Ver detalle
                                                    </Link>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={7}
                                            className="px-5 py-16 text-center"
                                        >
                                            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                                                <Search className="size-6" />
                                            </div>

                                            <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
                                                No se encontraron operaciones
                                            </p>

                                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                                {hayFiltros
                                                    ? 'Prueba modificando los criterios de búsqueda.'
                                                    : 'Todavía no existen operaciones registradas.'}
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
                                                    href="/operaciones/create"
                                                    className="mt-4 inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-emerald-900 px-4 text-xs font-semibold text-white transition hover:bg-emerald-800 dark:bg-emerald-700 dark:hover:bg-emerald-600"
                                                >
                                                    <FilePlus2 className="size-4" />
                                                    Registrar primera operación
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
                                {operaciones.from ?? 0}
                            </span>{' '}
                            a{' '}
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                                {operaciones.to ?? 0}
                            </span>{' '}
                            de{' '}
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                                {operaciones.total}
                            </span>{' '}
                            operaciones
                        </p>

                        {operaciones.last_page > 1 && (
                            <nav
                                aria-label="Paginación de operaciones"
                                className="flex flex-wrap items-center justify-center gap-1"
                            >
                                {operaciones.links.map((link, position) => {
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
                                        <ArrowLeft className="size-4" />
                                    ) : siguiente ? (
                                        <ArrowRight className="size-4" />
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
                        Las operaciones registran los servicios y movimientos
                        económicos del Cementerio General de Viacha. Su
                        consulta, confirmación, anulación y pagos deben
                        realizarse conforme a los permisos asignados,
                        conservando la trazabilidad de los registros.
                    </p>
                </div>
            </div>
        </>
    );
}
