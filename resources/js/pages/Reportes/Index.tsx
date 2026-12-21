import { Head, Link, router } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import {
    ArrowRight,
    Banknote,
    CalendarDays,
    ChartColumnIncreasing,
    ClipboardList,
    FileDown,
    FileSpreadsheet,
    FileText,
    Filter,
    ReceiptText,
    Search,
    Wallet,
    X,
} from 'lucide-react';

type Contribuyente = {
    nombres: string;
    apellidos: string;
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
    desde: string;
    hasta: string;
    metodo_pago: string;
};

type ReportesProps = {
    filtros: Filtros;

    resumen: {
        total_pagos: number;
        importe_recaudado: number;
        total_operaciones: number;
    };

    metodosPago: {
        metodo_pago: string;
        cantidad: number;
        importe_total: number;
    }[];

    recaudacionDiaria: {
        fecha: string;
        cantidad: number;
        importe_total: number;
    }[];

    operacionesPorEstado: {
        estado: string;
        cantidad: number;
        importe_total: number;
    }[];

    servicios: {
        tipo_servicio_id: number;
        codigo: string;
        nombre: string;
        categoria: string;
        cantidad: number;
        importe_servicios: number;
    }[];

    metodosDisponibles: string[];

    pagos: PaginatedData<PagoItem>;

    puedeVerRecibos: boolean;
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

function formatNumber(value: number): string {
    return new Intl.NumberFormat('es-BO').format(value);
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

function getNombreContribuyente(
    contribuyente: Contribuyente | null,
): string {
    if (!contribuyente) {
        return 'Sin contribuyente';
    }

    return `${contribuyente.nombres} ${contribuyente.apellidos}`.trim();
}

function getEstadoClass(estado: string): string {
    switch (estado) {
        case 'pagado':
        case 'registrado':
            return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400';

        case 'pendiente':
            return 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400';

        case 'borrador':
            return 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400';

        case 'anulado':
            return 'bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400';

        default:
            return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';
    }
}

/*
|--------------------------------------------------------------------------
| Componente de tarjeta
|--------------------------------------------------------------------------
*/

function MetricCard({
    title,
    value,
    description,
    icon: Icon,
    colorClass,
}: {
    title: string;
    value: string;
    description: string;
    icon: typeof Banknote;
    colorClass: string;
}) {
    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                        {title}
                    </p>

                    <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
                        {value}
                    </p>
                </div>

                <div
                    className={`flex size-11 items-center justify-center rounded-xl ${colorClass}`}
                >
                    <Icon className="size-5" />
                </div>
            </div>

            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                {description}
            </p>
        </div>
    );
}

/*
|--------------------------------------------------------------------------
| Página de reportes
|--------------------------------------------------------------------------
*/

export default function ReportesIndex({
    filtros,
    resumen,
    metodosPago,
    recaudacionDiaria,
    operacionesPorEstado,
    servicios,
    metodosDisponibles,
    pagos,
    puedeVerRecibos,
}: ReportesProps) {
    const [desde, setDesde] = useState(filtros.desde);
    const [hasta, setHasta] = useState(filtros.hasta);
    const [metodoPago, setMetodoPago] = useState(filtros.metodo_pago);

    const parametrosExportacion = new URLSearchParams({
        desde: filtros.desde,
        hasta: filtros.hasta,
        metodo_pago: filtros.metodo_pago,
    }).toString();

    function aplicarFiltros(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        router.get(
            '/reportes',
            {
                desde,
                hasta,
                metodo_pago: metodoPago,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    }

    function limpiarFiltros() {
        setDesde('');
        setHasta('');
        setMetodoPago('');

        router.get(
            '/reportes',
            {},
            {
                preserveState: false,
                preserveScroll: true,
            },
        );
    }

    return (
        <>
            <Head title="Reportes institucionales" />

            <div className="mx-auto w-full max-w-[1600px] space-y-6 p-4 sm:p-6 lg:p-8">
                {/* Encabezado */}
                <section className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-400">
                            <ChartColumnIncreasing className="size-5" />
                        </div>

                        <div>
                            <h1 className="text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
                                Reportes institucionales
                            </h1>

                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                Consulta la actividad operativa y la recaudación del cementerio.
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <a
                            href={`/reportes/excel?${parametrosExportacion}`}
                            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-white px-4 text-sm font-semibold text-emerald-700 transition-colors hover:bg-emerald-50 dark:border-emerald-900 dark:bg-slate-900 dark:text-emerald-400 dark:hover:bg-emerald-950/40"
                        >
                            <FileSpreadsheet className="size-4" />
                            Excel
                        </a>

                        <a
                            href={`/reportes/pdf?${parametrosExportacion}`}
                            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-emerald-800"
                        >
                            <FileDown className="size-4" />
                            PDF
                        </a>
                    </div>
                </section>

                {/* Filtros */}
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
                    <div className="mb-5 flex items-center gap-2">
                        <Filter className="size-4 text-emerald-700 dark:text-emerald-400" />

                        <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                            Parámetros del reporte
                        </h2>
                    </div>

                    <form onSubmit={aplicarFiltros} className="space-y-4">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                            <div>
                                <label
                                    htmlFor="desde"
                                    className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300"
                                >
                                    Fecha inicial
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
                                        required
                                        className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                                    />
                                </div>
                            </div>

                            <div>
                                <label
                                    htmlFor="hasta"
                                    className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300"
                                >
                                    Fecha final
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
                                        required
                                        min={desde || undefined}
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

                                <select
                                    id="metodo_pago"
                                    value={metodoPago}
                                    onChange={(event) =>
                                        setMetodoPago(event.target.value)
                                    }
                                    className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                                >
                                    <option value="">Todos los métodos</option>

                                    {metodosDisponibles.map((metodo) => (
                                        <option key={metodo} value={metodo}>
                                            {formatLabel(metodo)}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="flex flex-col gap-2 border-t border-slate-100 pt-4 dark:border-slate-800 sm:flex-row sm:justify-end">
                            <button
                                type="button"
                                onClick={limpiarFiltros}
                                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                            >
                                <X className="size-4" />
                                Restablecer
                            </button>

                            <button
                                type="submit"
                                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800"
                            >
                                <Search className="size-4" />
                                Generar reporte
                            </button>
                        </div>
                    </form>
                </section>

                {/* Resumen general */}
                <section className="space-y-4">
                    <div>
                        <h2 className="text-base font-bold text-slate-900 dark:text-white">
                            Resumen del periodo
                        </h2>

                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            Resultados correspondientes a las fechas seleccionadas.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        <MetricCard
                            title="Recaudación registrada"
                            value={formatCurrency(resumen.importe_recaudado)}
                            description="Pagos registrados durante el periodo"
                            icon={Banknote}
                            colorClass="bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-400"
                        />

                        <MetricCard
                            title="Cantidad de pagos"
                            value={formatNumber(resumen.total_pagos)}
                            description="Pagos registrados en el periodo"
                            icon={Wallet}
                            colorClass="bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-400"
                        />

                        <MetricCard
                            title="Operaciones"
                            value={formatNumber(resumen.total_operaciones)}
                            description="Operaciones con fecha dentro del periodo"
                            icon={ClipboardList}
                            colorClass="bg-amber-50 text-amber-700 dark:bg-amber-950/70 dark:text-amber-400"
                        />
                    </div>
                </section>

                {/* Recaudación por método */}
                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="border-b border-slate-100 p-5 dark:border-slate-800 sm:px-6">
                        <h2 className="text-base font-bold text-slate-900 dark:text-white">
                            Recaudación por método de pago
                        </h2>

                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            Distribución de los pagos registrados según su método.
                        </p>
                    </div>

                    {metodosPago.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[500px] text-left">
                                <thead>
                                    <tr className="bg-slate-50 dark:bg-slate-800/60">
                                        <th className="px-5 py-3 text-xs font-semibold uppercase text-slate-500 dark:text-slate-400 sm:px-6">
                                            Método de pago
                                        </th>

                                        <th className="px-5 py-3 text-right text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
                                            Cantidad
                                        </th>

                                        <th className="px-5 py-3 text-right text-xs font-semibold uppercase text-slate-500 dark:text-slate-400 sm:px-6">
                                            Importe recaudado
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                    {metodosPago.map((metodo) => (
                                        <tr key={metodo.metodo_pago}>
                                            <td className="px-5 py-4 text-sm font-medium text-slate-800 dark:text-slate-200 sm:px-6">
                                                {formatLabel(metodo.metodo_pago)}
                                            </td>

                                            <td className="px-5 py-4 text-right text-sm text-slate-600 dark:text-slate-300">
                                                {formatNumber(metodo.cantidad)}
                                            </td>

                                            <td className="px-5 py-4 text-right text-sm font-bold text-slate-900 dark:text-white sm:px-6">
                                                {formatCurrency(metodo.importe_total)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <EmptyState message="No hay pagos registrados para este periodo y método de pago." />
                    )}
                </section>

                {/* Recaudación diaria */}
                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="border-b border-slate-100 p-5 dark:border-slate-800 sm:px-6">
                        <h2 className="text-base font-bold text-slate-900 dark:text-white">
                            Recaudación diaria
                        </h2>

                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            Evolución de los ingresos registrados por fecha de pago.
                        </p>
                    </div>

                    {recaudacionDiaria.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[500px] text-left">
                                <thead>
                                    <tr className="bg-slate-50 dark:bg-slate-800/60">
                                        <th className="px-5 py-3 text-xs font-semibold uppercase text-slate-500 dark:text-slate-400 sm:px-6">
                                            Fecha
                                        </th>

                                        <th className="px-5 py-3 text-right text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
                                            Pagos
                                        </th>

                                        <th className="px-5 py-3 text-right text-xs font-semibold uppercase text-slate-500 dark:text-slate-400 sm:px-6">
                                            Recaudación
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                    {recaudacionDiaria.map((dia) => (
                                        <tr key={dia.fecha}>
                                            <td className="px-5 py-4 text-sm text-slate-700 dark:text-slate-300 sm:px-6">
                                                {formatDate(dia.fecha)}
                                            </td>

                                            <td className="px-5 py-4 text-right text-sm text-slate-600 dark:text-slate-300">
                                                {formatNumber(dia.cantidad)}
                                            </td>

                                            <td className="px-5 py-4 text-right text-sm font-bold text-slate-900 dark:text-white sm:px-6">
                                                {formatCurrency(dia.importe_total)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <EmptyState message="No hay movimientos de recaudación en las fechas seleccionadas." />
                    )}
                </section>

                {/* Operaciones por estado */}
                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="border-b border-slate-100 p-5 dark:border-slate-800 sm:px-6">
                        <h2 className="text-base font-bold text-slate-900 dark:text-white">
                            Operaciones por estado
                        </h2>

                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            Cantidad e importes de las operaciones por estado.
                        </p>
                    </div>

                    {operacionesPorEstado.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[500px] text-left">
                                <thead>
                                    <tr className="bg-slate-50 dark:bg-slate-800/60">
                                        <th className="px-5 py-3 text-xs font-semibold uppercase text-slate-500 dark:text-slate-400 sm:px-6">
                                            Estado
                                        </th>

                                        <th className="px-5 py-3 text-right text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
                                            Cantidad
                                        </th>

                                        <th className="px-5 py-3 text-right text-xs font-semibold uppercase text-slate-500 dark:text-slate-400 sm:px-6">
                                            Importe de operaciones
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                    {operacionesPorEstado.map((operacion) => (
                                        <tr key={operacion.estado}>
                                            <td className="px-5 py-4 sm:px-6">
                                                <span
                                                    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${getEstadoClass(operacion.estado)}`}
                                                >
                                                    {formatLabel(operacion.estado)}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4 text-right text-sm text-slate-600 dark:text-slate-300">
                                                {formatNumber(operacion.cantidad)}
                                            </td>

                                            <td className="px-5 py-4 text-right text-sm font-bold text-slate-900 dark:text-white sm:px-6">
                                                {formatCurrency(operacion.importe_total)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <EmptyState message="No hay operaciones registradas en las fechas seleccionadas." />
                    )}
                </section>

                {/* Servicios por tipo */}
                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="border-b border-slate-100 p-5 dark:border-slate-800 sm:px-6">
                        <h2 className="text-base font-bold text-slate-900 dark:text-white">
                            Servicios incluidos en las operaciones
                        </h2>

                        <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                            Cantidad e importe de los detalles registrados por tipo de servicio.
                            Estos importes no representan necesariamente dinero ya recaudado.
                        </p>
                    </div>

                    {servicios.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[650px] text-left">
                                <thead>
                                    <tr className="bg-slate-50 dark:bg-slate-800/60">
                                        <th className="px-5 py-3 text-xs font-semibold uppercase text-slate-500 dark:text-slate-400 sm:px-6">
                                            Servicio
                                        </th>

                                        <th className="px-5 py-3 text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
                                            Categoría
                                        </th>

                                        <th className="px-5 py-3 text-right text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
                                            Cantidad
                                        </th>

                                        <th className="px-5 py-3 text-right text-xs font-semibold uppercase text-slate-500 dark:text-slate-400 sm:px-6">
                                            Importe
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                    {servicios.map((servicio) => (
                                        <tr key={servicio.tipo_servicio_id}>
                                            <td className="px-5 py-4 sm:px-6">
                                                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                                                    {servicio.nombre}
                                                </p>

                                                {servicio.codigo && (
                                                    <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                                                        {servicio.codigo}
                                                    </p>
                                                )}
                                            </td>

                                            <td className="px-5 py-4 text-sm text-slate-600 dark:text-slate-300">
                                                {servicio.categoria}
                                            </td>

                                            <td className="px-5 py-4 text-right text-sm text-slate-600 dark:text-slate-300">
                                                {formatNumber(servicio.cantidad)}
                                            </td>

                                            <td className="px-5 py-4 text-right text-sm font-bold text-slate-900 dark:text-white sm:px-6">
                                                {formatCurrency(servicio.importe_servicios)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <EmptyState message="No hay servicios incluidos en las operaciones del periodo." />
                    )}
                </section>

                {/* Detalle de pagos */}
                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex flex-col gap-2 border-b border-slate-100 p-5 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                        <div>
                            <h2 className="text-base font-bold text-slate-900 dark:text-white">
                                Detalle de recaudación
                            </h2>

                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                Pagos registrados que forman parte del reporte.
                            </p>
                        </div>

                        <span className="text-xs text-slate-500 dark:text-slate-400">
                            {formatNumber(pagos.total)} registros
                        </span>
                    </div>

                    {pagos.data.length > 0 ? (
                        <>
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[850px] text-left">
                                    <thead>
                                        <tr className="bg-slate-50 dark:bg-slate-800/60">
                                            <th className="px-5 py-3 text-xs font-semibold uppercase text-slate-500 dark:text-slate-400 sm:px-6">
                                                Recibo
                                            </th>

                                            <th className="px-5 py-3 text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
                                                Fecha
                                            </th>

                                            <th className="px-5 py-3 text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
                                                Operación / contribuyente
                                            </th>

                                            <th className="px-5 py-3 text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
                                                Método
                                            </th>

                                            <th className="px-5 py-3 text-right text-xs font-semibold uppercase text-slate-500 dark:text-slate-400 sm:px-6">
                                                Importe
                                            </th>

                                            {puedeVerRecibos && (
                                                <th className="px-5 py-3 text-center text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
                                                    Recibo
                                                </th>
                                            )}
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                        {pagos.data.map((pago) => (
                                            <tr key={pago.id}>
                                                <td className="px-5 py-4 sm:px-6">
                                                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                                                        {pago.numero_recibo}
                                                    </p>
                                                </td>

                                                <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600 dark:text-slate-300">
                                                    {formatDate(pago.fecha_pago)}
                                                </td>

                                                <td className="px-5 py-4">
                                                    {pago.aplicaciones_pago.map(
                                                        (aplicacion) => (
                                                            <div
                                                                key={aplicacion.id}
                                                                className="mb-2 last:mb-0"
                                                            >
                                                                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                                                                    {aplicacion.operacion?.numero_operacion ??
                                                                        'Sin operación'}
                                                                </p>

                                                                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                                                    {getNombreContribuyente(
                                                                        aplicacion.operacion?.contribuyente ??
                                                                        null,
                                                                    )}
                                                                </p>
                                                            </div>
                                                        ),
                                                    )}
                                                </td>

                                                <td className="px-5 py-4 text-sm text-slate-600 dark:text-slate-300">
                                                    {formatLabel(pago.metodo_pago)}
                                                </td>

                                                <td className="whitespace-nowrap px-5 py-4 text-right text-sm font-bold text-slate-900 dark:text-white sm:px-6">
                                                    {formatCurrency(pago.importe)}
                                                </td>

                                                {puedeVerRecibos && (
                                                    <td className="px-5 py-4 text-center">
                                                        <Link
                                                            href={`/pagos/${pago.id}/recibo`}
                                                            className="inline-flex size-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 dark:border-slate-700 dark:text-slate-300 dark:hover:border-emerald-800 dark:hover:bg-emerald-950/50 dark:hover:text-emerald-400"
                                                            title="Ver recibo"
                                                            aria-label={`Ver recibo ${pago.numero_recibo}`}
                                                        >
                                                            <ReceiptText className="size-4" />
                                                        </Link>
                                                    </td>
                                                )}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Paginación */}
                            <div className="flex flex-col gap-4 border-t border-slate-100 px-5 py-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    Mostrando{' '}
                                    <strong className="text-slate-700 dark:text-slate-200">
                                        {pagos.from ?? 0} - {pagos.to ?? 0}
                                    </strong>{' '}
                                    de{' '}
                                    <strong className="text-slate-700 dark:text-slate-200">
                                        {pagos.total}
                                    </strong>{' '}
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
                        <EmptyState message="No hay pagos registrados que coincidan con los filtros seleccionados." />
                    )}
                </section>

                {/* Nota de interpretación */}
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60">
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        <strong className="text-slate-800 dark:text-slate-200">
                            Criterio del reporte:
                        </strong>{' '}
                        la recaudación considera únicamente pagos con estado
                        registrado y utiliza su fecha de pago. Las estadísticas
                        de operaciones y servicios utilizan la fecha de operación.
                        Por ello, sus importes no deben interpretarse como equivalentes
                        a la recaudación efectivamente recibida.
                    </p>
                </div>
            </div>
        </>
    );
}

/*
|--------------------------------------------------------------------------
| Estado vacío reutilizable
|--------------------------------------------------------------------------
*/

function EmptyState({ message }: { message: string }) {
    return (
        <div className="px-5 py-12 text-center">
            <FileText className="mx-auto size-9 text-slate-300 dark:text-slate-600" />

            <p className="mt-3 text-sm font-medium text-slate-700 dark:text-slate-300">
                Sin resultados
            </p>

            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {message}
            </p>
        </div>
    );
}
