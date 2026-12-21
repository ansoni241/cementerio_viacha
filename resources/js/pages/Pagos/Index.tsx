import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import {
    ArrowLeft,
    ArrowRight,
    Banknote,
    Ban,
    CalendarDays,
    FileText,
    Filter,
    ReceiptText,
    Search,
    X,
} from 'lucide-react';

type Contribuyente = {
    nombres: string;
    apellidos: string;
    numero_documento?: string | null;
};

type OperacionPago = {
    numero_operacion: string;
    contribuyente: Contribuyente | null;
};

type AplicacionPago = {
    id: number;
    importe_aplicado: number | string;
    operacion: OperacionPago | null;
};

type PagoItem = {
    id: number;
    numero_recibo: string;
    fecha_pago: string;
    importe: number | string;
    metodo_pago: string;
    referencia: string | null;
    estado: string;
    aplicaciones_pago: AplicacionPago[];
};

type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

type PaginatedData<T> = {
    data: T[];
    links: PaginationLink[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
};

type Filtros = {
    buscar: string;
    desde: string;
    hasta: string;
    metodo_pago: string;
    estado: string;
};

type PagoIndexProps = {
    pagos: PaginatedData<PagoItem>;
    filtros: Filtros;
    resumen: {
        total: number;
        importe_total: number;
    };
    canCancel: boolean;
};

/*
|--------------------------------------------------------------------------
| Funciones auxiliares
|--------------------------------------------------------------------------
*/

function formatCurrency(value: number | string): string {
    return new Intl.NumberFormat('es-BO', {
        style: 'currency',
        currency: 'BOB',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(Number(value));
}

function formatDate(value: string | null): string {
    if (!value) {
        return 'Sin fecha';
    }

    const fecha = new Date(value);

    if (Number.isNaN(fecha.getTime())) {
        return 'Sin fecha';
    }

    return new Intl.DateTimeFormat('es-BO', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    }).format(fecha);
}

function formatLabel(value: string): string {
    return value
        .replace(/[_-]/g, ' ')
        .replace(/\b\w/g, (character) => character.toUpperCase());
}

function getEstadoBadge(estado: string) {
    switch (estado) {
        case 'registrado':
            return 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/40 dark:text-emerald-400 dark:ring-emerald-500/20';

        case 'anulado':
            return 'bg-red-50 text-red-700 ring-red-600/20 dark:bg-red-950/40 dark:text-red-400 dark:ring-red-500/20';

        default:
            return 'bg-slate-100 text-slate-700 ring-slate-600/20 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-500/20';
    }
}

function getNombreContribuyente(
    contribuyente: Contribuyente | null,
): string {
    if (!contribuyente) {
        return 'Sin contribuyente';
    }

    return `${contribuyente.nombres} ${contribuyente.apellidos}`.trim();
}

/*
|--------------------------------------------------------------------------
| Página de historial de pagos
|--------------------------------------------------------------------------
*/

export default function PagosIndex({
    pagos,
    filtros,
    resumen,
    canCancel,
}: PagoIndexProps) {
    const [buscar, setBuscar] = useState(filtros.buscar);
    const [desde, setDesde] = useState(filtros.desde);
    const [hasta, setHasta] = useState(filtros.hasta);
    const [metodoPago, setMetodoPago] = useState(filtros.metodo_pago);
    const [estado, setEstado] = useState(filtros.estado);

    const [pagoSeleccionado, setPagoSeleccionado] =
        useState<PagoItem | null>(null);

    const {
        data,
        setData,
        post,
        processing,
        errors,
        reset,
        clearErrors,
    } = useForm({
        motivo_anulacion: '',
    });

    function abrirAnulacion(pago: PagoItem) {
        clearErrors();
        reset();
        setPagoSeleccionado(pago);
    }

    function cerrarAnulacion() {
        if (processing) return;

        setPagoSeleccionado(null);
        reset();
        clearErrors();
    }

    function confirmarAnulacion(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!pagoSeleccionado) return;

        post(`/pagos/${pagoSeleccionado.id}/anular`, {
            preserveScroll: true,
            onSuccess: () => {
                setPagoSeleccionado(null);
                reset();
                clearErrors();
            },
        });
    }

    /*
    |--------------------------------------------------------------------------
    | Aplicar filtros
    |--------------------------------------------------------------------------
    */

    function aplicarFiltros(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        router.get(
            '/pagos',
            {
                buscar,
                desde,
                hasta,
                metodo_pago: metodoPago,
                estado,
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
        setDesde('');
        setHasta('');
        setMetodoPago('');
        setEstado('');

        router.get(
            '/pagos',
            {},
            {
                preserveState: false,
                preserveScroll: true,
            },
        );
    }

    return (
        <>
            <Head title="Historial de pagos" />

            <div className="mx-auto w-full max-w-[1600px] space-y-6 p-4 sm:p-6 lg:p-8">
                {/* Encabezado */}
                <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex items-center gap-2">
                            <div className="flex size-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-400">
                                <ReceiptText className="size-5" />
                            </div>

                            <div>
                                <h1 className="text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
                                    Historial de pagos
                                </h1>

                                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                    Consulta los pagos registrados y sus recibos.
                                </p>
                            </div>
                        </div>
                    </div>

                    <Link
                        href="/operaciones"
                        className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 sm:self-auto"
                    >
                        <ArrowLeft className="size-4" />
                        Volver a operaciones
                    </Link>
                </section>

                {/* Resumen */}
                <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        <div className="flex items-center justify-between gap-3">
                            <div>
                                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                                    Pagos encontrados
                                </p>

                                <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
                                    {new Intl.NumberFormat('es-BO').format(
                                        resumen.total,
                                    )}
                                </p>
                            </div>

                            <div className="flex size-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-400">
                                <FileText className="size-5" />
                            </div>
                        </div>

                        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                            Cantidad de pagos que coinciden con los filtros.
                        </p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        <div className="flex items-center justify-between gap-3">
                            <div>
                                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                                    Importe de los resultados
                                </p>

                                <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
                                    {formatCurrency(resumen.importe_total)}
                                </p>
                            </div>

                            <div className="flex size-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400">
                                <Banknote className="size-5" />
                            </div>
                        </div>

                        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                            Suma de los importes de los pagos encontrados.
                        </p>
                    </div>
                </section>

                {/* Filtros */}
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
                    <div className="mb-5 flex items-center gap-2">
                        <Filter className="size-4 text-emerald-700 dark:text-emerald-400" />

                        <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                            Buscar y filtrar pagos
                        </h2>
                    </div>

                    <form onSubmit={aplicarFiltros} className="space-y-4">
                        <div>
                            <label
                                htmlFor="buscar"
                                className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300"
                            >
                                Buscar
                            </label>

                            <div className="relative">
                                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />

                                <input
                                    id="buscar"
                                    type="text"
                                    value={buscar}
                                    onChange={(event) =>
                                        setBuscar(event.target.value)
                                    }
                                    placeholder="Número de recibo, operación, contribuyente o documento..."
                                    className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                            <div>
                                <label
                                    htmlFor="desde"
                                    className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300"
                                >
                                    Fecha desde
                                </label>

                                <div className="relative">
                                    <CalendarDays className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />

                                    <input
                                        id="desde"
                                        type="date"
                                        value={desde}
                                        onChange={(event) =>
                                            setDesde(event.target.value)
                                        }
                                        className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                                    />
                                </div>
                            </div>

                            <div>
                                <label
                                    htmlFor="hasta"
                                    className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300"
                                >
                                    Fecha hasta
                                </label>

                                <div className="relative">
                                    <CalendarDays className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />

                                    <input
                                        id="hasta"
                                        type="date"
                                        value={hasta}
                                        onChange={(event) =>
                                            setHasta(event.target.value)
                                        }
                                        className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                                    />
                                </div>
                            </div>

                            <div>
                                <label
                                    htmlFor="metodo_pago"
                                    className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300"
                                >
                                    Método de pago
                                </label>

                                <input
                                    id="metodo_pago"
                                    type="text"
                                    value={metodoPago}
                                    onChange={(event) =>
                                        setMetodoPago(event.target.value)
                                    }
                                    placeholder="Ej. efectivo"
                                    className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="estado"
                                    className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300"
                                >
                                    Estado
                                </label>

                                <input
                                    id="estado"
                                    type="text"
                                    value={estado}
                                    onChange={(event) =>
                                        setEstado(event.target.value)
                                    }
                                    placeholder="Ej. registrado"
                                    className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                                />
                            </div>
                        </div>

                        <div className="flex flex-col gap-2 border-t border-slate-100 pt-4 dark:border-slate-800 sm:flex-row sm:justify-end">
                            <button
                                type="button"
                                onClick={limpiarFiltros}
                                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                            >
                                <X className="size-4" />
                                Limpiar filtros
                            </button>

                            <button
                                type="submit"
                                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800"
                            >
                                <Search className="size-4" />
                                Buscar pagos
                            </button>
                        </div>
                    </form>
                </section>

                {/* Tabla de pagos */}
                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex flex-col gap-2 border-b border-slate-100 p-5 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                        <div>
                            <h2 className="text-base font-bold text-slate-900 dark:text-white">
                                Registro de pagos
                            </h2>

                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                Consulta el detalle de los pagos y accede a sus recibos.
                            </p>
                        </div>

                        <span className="text-xs text-slate-500 dark:text-slate-400">
                            {pagos.total} resultados
                        </span>
                    </div>

                    {pagos.data.length > 0 ? (
                        <>
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[950px] border-collapse text-left">
                                    <thead>
                                        <tr className="bg-slate-50 dark:bg-slate-800/60">
                                            <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 sm:px-6">
                                                Recibo
                                            </th>

                                            <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                                Fecha
                                            </th>

                                            <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                                Operación / contribuyente
                                            </th>

                                            <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                                Método
                                            </th>

                                            <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                                Importe
                                            </th>

                                            <th className="px-5 py-3 text-center text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                                Estado
                                            </th>

                                            <th className="px-5 py-3 text-center text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                                Acción
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                        {pagos.data.map((pago) => (
                                            <tr
                                                key={pago.id}
                                                className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                                            >
                                                <td className="px-5 py-4 sm:px-6">
                                                    <div className="font-semibold text-slate-900 dark:text-white">
                                                        {pago.numero_recibo}
                                                    </div>

                                                    {pago.referencia && (
                                                        <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                                                            Ref. {pago.referencia}
                                                        </p>
                                                    )}
                                                </td>

                                                <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600 dark:text-slate-300">
                                                    {formatDate(pago.fecha_pago)}
                                                </td>

                                                <td className="px-5 py-4">
                                                    {pago.aplicaciones_pago.length > 0 ? (
                                                        <div className="space-y-2">
                                                            {pago.aplicaciones_pago.map(
                                                                (aplicacion) => (
                                                                    <div
                                                                        key={aplicacion.id}
                                                                        className="min-w-0"
                                                                    >
                                                                        <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                                                                            {aplicacion.operacion?.numero_operacion ??
                                                                                'Sin operación'}
                                                                        </p>

                                                                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                                                            {getNombreContribuyente(
                                                                                aplicacion.operacion?.contribuyente ??
                                                                                null,
                                                                            )}
                                                                        </p>

                                                                        <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">
                                                                            Aplicado:{' '}
                                                                            {formatCurrency(
                                                                                aplicacion.importe_aplicado,
                                                                            )}
                                                                        </p>
                                                                    </div>
                                                                ),
                                                            )}
                                                        </div>
                                                    ) : (
                                                        <span className="text-xs text-slate-400">
                                                            Sin aplicación
                                                        </span>
                                                    )}
                                                </td>

                                                <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600 dark:text-slate-300">
                                                    {formatLabel(pago.metodo_pago)}
                                                </td>

                                                <td className="whitespace-nowrap px-5 py-4 text-right text-sm font-bold text-slate-900 dark:text-white">
                                                    {formatCurrency(pago.importe)}
                                                </td>

                                                <td className="px-5 py-4 text-center">
                                                    <span
                                                        className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ring-1 ring-inset ${getEstadoBadge(pago.estado)}`}
                                                    >
                                                        {formatLabel(pago.estado)}
                                                    </span>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <div className="flex items-center justify-center gap-2">
                                                        <Link
                                                            href={`/pagos/${pago.id}/recibo`}
                                                            className="inline-flex size-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 dark:border-slate-700 dark:text-slate-300 dark:hover:border-emerald-800 dark:hover:bg-emerald-950/50 dark:hover:text-emerald-400"
                                                            title="Ver recibo"
                                                            aria-label={`Ver recibo ${pago.numero_recibo}`}
                                                        >
                                                            <ReceiptText className="size-4" />
                                                        </Link>

                                                        {canCancel && pago.estado === 'registrado' && (
                                                            <button
                                                                type="button"
                                                                onClick={() => abrirAnulacion(pago)}
                                                                className="inline-flex size-9 items-center justify-center rounded-lg border border-red-200 text-red-600 transition-colors hover:bg-red-50 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/40"
                                                                title="Anular pago"
                                                                aria-label={`Anular pago ${pago.numero_recibo}`}
                                                            >
                                                                <Ban className="size-4" />
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Paginación */}
                            <div className="flex flex-col gap-4 border-t border-slate-100 px-5 py-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    Mostrando{' '}
                                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                                        {pagos.from ?? 0} - {pagos.to ?? 0}
                                    </span>{' '}
                                    de{' '}
                                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                                        {pagos.total}
                                    </span>{' '}
                                    pagos
                                </p>

                                <div className="flex flex-wrap items-center gap-1">
                                    {pagos.links.map((link, index) => {
                                        const label =
                                            index === 0
                                                ? 'Anterior'
                                                : index === pagos.links.length - 1
                                                    ? 'Siguiente'
                                                    : link.label
                                                        .replace('&laquo;', '')
                                                        .replace('&raquo;', '')
                                                        .trim();

                                        if (!link.url) {
                                            return (
                                                <span
                                                    key={`${index}-${link.label}`}
                                                    className="inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-3 text-xs text-slate-300 dark:text-slate-600"
                                                >
                                                    {label}
                                                </span>
                                            );
                                        }

                                        return (
                                            <Link
                                                key={`${index}-${link.label}`}
                                                href={link.url}
                                                preserveScroll
                                                className={`inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-3 text-xs font-medium transition-colors ${link.active
                                                    ? 'bg-emerald-700 text-white'
                                                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                                                    }`}
                                            >
                                                {label}
                                            </Link>
                                        );
                                    })}
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="px-5 py-14 text-center">
                            <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                                <ReceiptText className="size-7" />
                            </div>

                            <h3 className="mt-4 text-sm font-semibold text-slate-800 dark:text-slate-200">
                                No se encontraron pagos
                            </h3>

                            <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                                No existen pagos que coincidan con los criterios
                                de búsqueda seleccionados.
                            </p>

                            <button
                                type="button"
                                onClick={limpiarFiltros}
                                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 hover:text-emerald-900 dark:text-emerald-400 dark:hover:text-emerald-300"
                            >
                                Limpiar filtros
                                <ArrowRight className="size-4" />
                            </button>
                        </div>
                    )}
                </section>
            </div>
            {pagoSeleccionado && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm">
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="anular-pago-titulo"
                        className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900"
                    >
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex items-center gap-3">
                                <div className="flex size-11 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400">
                                    <Ban className="size-5" />
                                </div>

                                <div>
                                    <h2
                                        id="anular-pago-titulo"
                                        className="text-lg font-bold text-slate-900 dark:text-white"
                                    >
                                        Anular pago
                                    </h2>

                                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                        Esta acción modificará el estado del pago.
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={cerrarAnulacion}
                                disabled={processing}
                                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50 dark:hover:bg-slate-800 dark:hover:text-white"
                                aria-label="Cerrar ventana"
                            >
                                <X className="size-5" />
                            </button>
                        </div>

                        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/50">
                            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                Número de recibo
                            </p>

                            <p className="mt-1 font-bold text-slate-900 dark:text-white">
                                {pagoSeleccionado.numero_recibo}
                            </p>

                            <p className="mt-3 text-xs font-medium text-slate-500 dark:text-slate-400">
                                Importe del pago
                            </p>

                            <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                                {formatCurrency(pagoSeleccionado.importe)}
                            </p>
                        </div>

                        <form onSubmit={confirmarAnulacion} className="mt-5 space-y-4">
                            <div>
                                <label
                                    htmlFor="motivo_anulacion"
                                    className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200"
                                >
                                    Motivo de la anulación
                                    <span className="ml-1 text-red-600">*</span>
                                </label>

                                <textarea
                                    id="motivo_anulacion"
                                    value={data.motivo_anulacion}
                                    onChange={(event) =>
                                        setData('motivo_anulacion', event.target.value)
                                    }
                                    rows={4}
                                    maxLength={1000}
                                    required
                                    placeholder="Describe por qué se solicita anular este pago..."
                                    className="w-full resize-none rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                                />

                                {errors.motivo_anulacion && (
                                    <p className="mt-2 text-xs font-medium text-red-600">
                                        {errors.motivo_anulacion}
                                    </p>
                                )}

                                <p className="mt-1 text-right text-xs text-slate-400">
                                    {data.motivo_anulacion.length}/1000 caracteres
                                </p>
                            </div>

                            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300">
                                El pago no será eliminado. Se conservará su recibo y
                                registro histórico, y se actualizará el saldo de la
                                operación.
                            </div>

                            <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={cerrarAnulacion}
                                    disabled={processing}
                                    className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                                >
                                    Cancelar
                                </button>

                                <button
                                    type="submit"
                                    disabled={
                                        processing ||
                                        data.motivo_anulacion.trim().length < 5
                                    }
                                    className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-red-600 px-5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    <Ban className="size-4" />
                                    {processing ? 'Anulando...' : 'Confirmar anulación'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}
