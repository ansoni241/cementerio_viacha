import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { useState, type FormEvent } from 'react';

import {
    ArrowLeft,
    ArrowRight,
    CalendarDays,
    ClipboardList,
    FileCheck2,
    FilePlus2,
    FileText,
    Printer,
    Search,
    Users,
    X,
} from 'lucide-react';

interface Contribuyente {
    id: number;
    nombres: string;
    apellidos: string | null;
    numero_documento: string | null;
}

interface Operacion {
    id: number;
    numero_operacion: string;
    fecha_operacion: string;
    estado: string;
    importe_total: number | string;
    contribuyente: Contribuyente | null;
}

interface Formulario {
    id: number;
    codigo_formulario: string;
    numero: number;
    gestion: number | string;
    fecha_emision: string;
    importe_total: number | string;
    estado: string;
    operacion: Operacion | null;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface Paginator<T> {
    data: T[];
    links: PaginationLink[];
    current_page: number;
    last_page: number;
    total: number;
    from: number | null;
    to: number | null;
}

interface Props {
    operaciones: Paginator<Operacion>;
    formularios: Paginator<Formulario>;
    filtros: {
        buscar?: string;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Formularios institucionales',
        href: '/formularios-institucionales',
    },
];

const moneda = (valor: number | string | null | undefined) => {
    const importe = Number(valor ?? 0);

    return new Intl.NumberFormat('es-BO', {
        style: 'currency',
        currency: 'BOB',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(Number.isFinite(importe) ? importe : 0);
};

const fecha = (valor: string | null | undefined) => {
    if (!valor) return '—';

    const fechaLocal = new Date(`${valor.substring(0, 10)}T12:00:00`);

    if (Number.isNaN(fechaLocal.getTime())) return '—';

    return fechaLocal.toLocaleDateString('es-BO', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    });
};

const nombreContribuyente = (
    contribuyente?: Contribuyente | null,
) => {
    if (!contribuyente) return 'Sin contribuyente';

    return `${contribuyente.nombres ?? ''} ${contribuyente.apellidos ?? ''}`.trim()
        || 'Sin nombre registrado';
};

const documentoContribuyente = (
    contribuyente?: Contribuyente | null,
) => {
    return contribuyente?.numero_documento || 'Sin documento';
};

const estadoEtiquetas: Record<string, string> = {
    pendiente: 'Pendiente',
    pagado: 'Pagado',
    emitido: 'Emitido',
    anulado: 'Anulado',
    borrador: 'Borrador',
    registrado: 'Registrado',
};

const estadoEstilos: Record<string, string> = {
    pendiente:
        'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300',
    pagado:
        'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300',
    emitido:
        'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300',
    anulado:
        'border-red-200 bg-red-50 text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300',
    borrador:
        'border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
    registrado:
        'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300',
};

function EstadoBadge({ estado }: { estado: string }) {
    return (
        <span
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${
                estadoEstilos[estado] ??
                'border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }`}
        >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />

            {estadoEtiquetas[estado] ?? estado}
        </span>
    );
}

function Indicador({
    titulo,
    valor,
    descripcion,
    icon: Icon,
    variante,
}: {
    titulo: string;
    valor: number;
    descripcion: string;
    icon: typeof ClipboardList;
    variante: 'amber' | 'emerald';
}) {
    const estilos = {
        amber: {
            borde: 'border-amber-200 dark:border-amber-900/60',
            icono: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
            numero: 'text-amber-900 dark:text-amber-300',
        },
        emerald: {
            borde: 'border-emerald-200 dark:border-emerald-900/60',
            icono: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
            numero: 'text-emerald-900 dark:text-emerald-300',
        },
    };

    return (
        <div
            className={`rounded-2xl border bg-white p-5 shadow-sm dark:bg-slate-900 ${estilos[variante].borde}`}
        >
            <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                        {titulo}
                    </p>

                    <p
                        className={`mt-2 text-3xl font-bold tabular-nums ${estilos[variante].numero}`}
                    >
                        {valor.toLocaleString('es-BO')}
                    </p>
                </div>

                <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${estilos[variante].icono}`}
                >
                    <Icon className="h-6 w-6" />
                </div>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {descripcion}
            </p>
        </div>
    );
}

function EncabezadoSeccion({
    icon: Icon,
    titulo,
    descripcion,
    cantidad,
    variante,
}: {
    icon: typeof ClipboardList;
    titulo: string;
    descripcion: string;
    cantidad: number;
    variante: 'amber' | 'emerald';
}) {
    const estilos = {
        amber: {
            icono: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
            badge: 'bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300',
        },
        emerald: {
            icono: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
            badge: 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300',
        },
    };

    return (
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 p-5 dark:border-slate-800 md:flex-row md:items-center md:p-6">
            <div className="flex min-w-0 items-center gap-3">
                <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${estilos[variante].icono}`}
                >
                    <Icon className="h-5 w-5" />
                </div>

                <div className="min-w-0">
                    <h2 className="font-bold text-slate-900 dark:text-slate-100">
                        {titulo}
                    </h2>

                    <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                        {descripcion}
                    </p>
                </div>
            </div>

            <span
                className={`w-fit shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${estilos[variante].badge}`}
            >
                {cantidad.toLocaleString('es-BO')} registros
            </span>
        </div>
    );
}

function Pagination<T>({
    data,
}: {
    data: Paginator<T>;
}) {
    if (data.last_page <= 1) return null;

    return (
        <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-500 dark:text-slate-400">
                Mostrando{' '}
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {data.from ?? 0}
                </span>{' '}
                a{' '}
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {data.to ?? 0}
                </span>{' '}
                de{' '}
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {data.total}
                </span>{' '}
                registros
            </p>

            <nav
                aria-label="Paginación"
                className="flex flex-wrap items-center gap-1"
            >
                {data.links.map((link, index) => {
                    const anterior = index === 0;
                    const siguiente = index === data.links.length - 1;

                    const etiqueta = link.label
                        .replace(/<[^>]*>/g, '')
                        .replace(/&laquo;/g, '«')
                        .replace(/&raquo;/g, '»');

                    const contenido = anterior ? (
                        <ArrowLeft className="h-4 w-4" />
                    ) : siguiente ? (
                        <ArrowRight className="h-4 w-4" />
                    ) : (
                        etiqueta
                    );

                    const clases = `inline-flex h-9 min-w-9 items-center justify-center rounded-lg border px-3 text-sm font-medium transition ${
                        link.active
                            ? 'border-emerald-900 bg-emerald-900 text-white dark:border-emerald-700 dark:bg-emerald-700'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-emerald-800 dark:hover:bg-emerald-950/40 dark:hover:text-emerald-300'
                    }`;

                    return link.url ? (
                        <Link
                            key={`${index}-${link.label}`}
                            href={link.url}
                            preserveScroll
                            className={clases}
                            aria-current={link.active ? 'page' : undefined}
                            aria-label={
                                anterior
                                    ? 'Página anterior'
                                    : siguiente
                                      ? 'Página siguiente'
                                      : `Página ${etiqueta}`
                            }
                        >
                            {contenido}
                        </Link>
                    ) : (
                        <span
                            key={`${index}-${link.label}`}
                            className="inline-flex h-9 min-w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-300 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-600"
                        >
                            {contenido}
                        </span>
                    );
                })}
            </nav>
        </div>
    );
}

function EstadoVacio({
    icon: Icon,
    titulo,
    descripcion,
}: {
    icon: typeof ClipboardList;
    titulo: string;
    descripcion: string;
}) {
    return (
        <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                <Icon className="h-7 w-7" />
            </div>

            <p className="mt-4 text-sm font-semibold text-slate-800 dark:text-slate-200">
                {titulo}
            </p>

            <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {descripcion}
            </p>
        </div>
    );
}

export default function Index({
    operaciones,
    formularios,
    filtros,
}: Props) {
    const [buscar, setBuscar] = useState(filtros.buscar ?? '');

    const buscarRegistros = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        router.get(
            '/formularios-institucionales',
            {
                buscar: buscar.trim(),
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const limpiarBusqueda = () => {
        setBuscar('');

        router.get(
            '/formularios-institucionales',
            {},
            {
                preserveState: false,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const emitirFormulario = (operacion: Operacion) => {
        if (
            !window.confirm(
                `¿Desea emitir el formulario institucional de la operación ${operacion.numero_operacion}?`,
            )
        ) {
            return;
        }

        router.post(
            `/operaciones/${operacion.id}/formularios-institucionales`,
            {},
            {
                preserveScroll: true,
            },
        );
    };

    return (
        <>
            <Head title="Formularios institucionales" />

            <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6 p-4 md:p-6">
                {/* Encabezado */}
                <section className="overflow-hidden rounded-2xl border border-emerald-900/20 bg-white shadow-sm dark:border-emerald-900/50 dark:bg-slate-900">
                    <div className="flex flex-col justify-between gap-5 bg-emerald-950 p-5 text-white sm:flex-row sm:items-center sm:p-6">
                        <div className="flex min-w-0 items-start gap-4">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10">
                                <FileText className="h-6 w-6 text-emerald-100" />
                            </div>

                            <div className="min-w-0">
                                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-200">
                                    Gobierno Autónomo Municipal de Viacha
                                </p>

                                <h1 className="mt-1 text-xl font-bold tracking-tight sm:text-2xl">
                                    Formularios institucionales
                                </h1>

                                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-emerald-100/80">
                                    Gestión, emisión y consulta de documentos institucionales del Cementerio General de Viacha.
                                </p>
                            </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-3 rounded-xl border border-white/15 bg-white/10 px-4 py-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10">
                                <FileCheck2 className="h-5 w-5 text-emerald-100" />
                            </div>

                            <div>
                                <p className="text-xs text-emerald-100/80">
                                    Formularios emitidos
                                </p>

                                <p className="text-xl font-bold tabular-nums text-white">
                                    {formularios.total.toLocaleString('es-BO')}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-slate-200 bg-slate-50 px-5 py-3 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
                        <span className="inline-flex items-center gap-2">
                            <FilePlus2 className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                            Emisión de documentos
                        </span>

                        <span className="inline-flex items-center gap-2">
                            <Printer className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
                            Consulta e impresión
                        </span>

                        <span className="inline-flex items-center gap-2">
                            <Search className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                            Búsqueda de registros
                        </span>
                    </div>
                </section>

                {/* Indicadores */}
                <section className="grid gap-4 sm:grid-cols-2">
                    <Indicador
                        titulo="Operaciones pendientes de emisión"
                        valor={operaciones.total}
                        descripcion="Operaciones confirmadas que todavía no cuentan con un formulario institucional."
                        icon={FilePlus2}
                        variante="amber"
                    />

                    <Indicador
                        titulo="Formularios institucionales emitidos"
                        valor={formularios.total}
                        descripcion="Documentos institucionales registrados y disponibles para consulta e impresión."
                        icon={FileCheck2}
                        variante="emerald"
                    />
                </section>

                {/* Búsqueda */}
                <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:p-5">
                    <form
                        onSubmit={buscarRegistros}
                        className="flex flex-col gap-3 lg:flex-row"
                    >
                        <div className="relative min-w-0 flex-1">
                            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                            <input
                                type="search"
                                value={buscar}
                                onChange={(event) =>
                                    setBuscar(event.target.value)
                                }
                                placeholder="Buscar por operación, formulario, contribuyente o documento..."
                                className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500"
                            />
                        </div>

                        <div className="flex flex-col gap-2 sm:flex-row">
                            <button
                                type="submit"
                                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-emerald-900 px-5 text-sm font-semibold text-white transition hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-700/30 focus:ring-offset-2 dark:bg-emerald-700 dark:hover:bg-emerald-600"
                            >
                                <Search className="h-4 w-4" />
                                Buscar
                            </button>

                            {filtros.buscar && (
                                <button
                                    type="button"
                                    onClick={limpiarBusqueda}
                                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                                >
                                    <X className="h-4 w-4" />
                                    Limpiar
                                </button>
                            )}
                        </div>
                    </form>

                    {filtros.buscar && (
                        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                            <span className="text-xs text-slate-500 dark:text-slate-400">
                                Resultados para:
                            </span>

                            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300">
                                {filtros.buscar}
                            </span>
                        </div>
                    )}
                </section>

                {/* Operaciones sin formulario */}
                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <EncabezadoSeccion
                        icon={FilePlus2}
                        titulo="Operaciones pendientes de formulario"
                        descripcion="Emita el documento institucional de una operación confirmada."
                        cantidad={operaciones.total}
                        variante="amber"
                    />

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[850px] text-left text-sm">
                            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-950/70 dark:text-slate-400">
                                <tr>
                                    <th className="px-5 py-4 font-semibold">
                                        N.º operación
                                    </th>

                                    <th className="px-5 py-4 font-semibold">
                                        Contribuyente
                                    </th>

                                    <th className="px-5 py-4 font-semibold">
                                        Fecha
                                    </th>

                                    <th className="px-5 py-4 text-right font-semibold">
                                        Importe
                                    </th>

                                    <th className="px-5 py-4 text-center font-semibold">
                                        Estado
                                    </th>

                                    <th className="px-5 py-4 text-right font-semibold">
                                        Acción
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {operaciones.data.length > 0 ? (
                                    operaciones.data.map((operacion) => (
                                        <tr
                                            key={operacion.id}
                                            className="transition-colors hover:bg-emerald-50/40 dark:hover:bg-emerald-950/10"
                                        >
                                            <td className="whitespace-nowrap px-5 py-4">
                                                <Link
                                                    href={`/operaciones/${operacion.id}`}
                                                    className="font-semibold text-emerald-900 transition hover:underline dark:text-emerald-400"
                                                >
                                                    {operacion.numero_operacion}
                                                </Link>
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex items-start gap-2">
                                                    <Users className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />

                                                    <div>
                                                        <p className="font-semibold text-slate-900 dark:text-slate-100">
                                                            {nombreContribuyente(
                                                                operacion.contribuyente,
                                                            )}
                                                        </p>

                                                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                                            CI:{' '}
                                                            {documentoContribuyente(
                                                                operacion.contribuyente,
                                                            )}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="whitespace-nowrap px-5 py-4 text-slate-600 dark:text-slate-400">
                                                <span className="inline-flex items-center gap-2">
                                                    <CalendarDays className="h-4 w-4 text-slate-400" />
                                                    {fecha(
                                                        operacion.fecha_operacion,
                                                    )}
                                                </span>
                                            </td>

                                            <td className="whitespace-nowrap px-5 py-4 text-right font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                                                {moneda(operacion.importe_total)}
                                            </td>

                                            <td className="px-5 py-4 text-center">
                                                <EstadoBadge
                                                    estado={operacion.estado}
                                                />
                                            </td>

                                            <td className="px-5 py-4 text-right">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        emitirFormulario(
                                                            operacion,
                                                        )
                                                    }
                                                    className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-emerald-900 px-3.5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-700/30 focus:ring-offset-2 dark:bg-emerald-700 dark:hover:bg-emerald-600"
                                                >
                                                    <FilePlus2 className="h-4 w-4" />
                                                    Emitir formulario
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={6}>
                                            <EstadoVacio
                                                icon={FileCheck2}
                                                titulo="No hay operaciones pendientes de formulario"
                                                descripcion={
                                                    filtros.buscar
                                                        ? 'No se encontraron operaciones que coincidan con la búsqueda.'
                                                        : 'Las operaciones confirmadas sin formulario institucional aparecerán en este listado.'
                                                }
                                            />
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <Pagination data={operaciones} />
                </section>

                {/* Formularios emitidos */}
                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <EncabezadoSeccion
                        icon={FileCheck2}
                        titulo="Formularios institucionales emitidos"
                        descripcion="Consulte los documentos registrados y vuelva a imprimirlos cuando sea necesario."
                        cantidad={formularios.total}
                        variante="emerald"
                    />

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[950px] text-left text-sm">
                            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-950/70 dark:text-slate-400">
                                <tr>
                                    <th className="px-5 py-4 font-semibold">
                                        Formulario
                                    </th>

                                    <th className="px-5 py-4 font-semibold">
                                        Operación
                                    </th>

                                    <th className="px-5 py-4 font-semibold">
                                        Contribuyente
                                    </th>

                                    <th className="px-5 py-4 font-semibold">
                                        Fecha de emisión
                                    </th>

                                    <th className="px-5 py-4 text-right font-semibold">
                                        Importe
                                    </th>

                                    <th className="px-5 py-4 text-center font-semibold">
                                        Estado
                                    </th>

                                    <th className="px-5 py-4 text-right font-semibold">
                                        Documento
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {formularios.data.length > 0 ? (
                                    formularios.data.map((formulario) => (
                                        <tr
                                            key={formulario.id}
                                            className="transition-colors hover:bg-emerald-50/40 dark:hover:bg-emerald-950/10"
                                        >
                                            <td className="whitespace-nowrap px-5 py-4">
                                                <p className="font-bold text-slate-900 dark:text-slate-100">
                                                    {formulario.codigo_formulario}
                                                </p>

                                                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                                    N.º {formulario.numero}/
                                                    {formulario.gestion}
                                                </p>
                                            </td>

                                            <td className="whitespace-nowrap px-5 py-4">
                                                {formulario.operacion ? (
                                                    <Link
                                                        href={`/operaciones/${formulario.operacion.id}`}
                                                        className="font-semibold text-emerald-900 transition hover:underline dark:text-emerald-400"
                                                    >
                                                        {
                                                            formulario.operacion
                                                                .numero_operacion
                                                        }
                                                    </Link>
                                                ) : (
                                                    <span className="text-slate-400">
                                                        —
                                                    </span>
                                                )}
                                            </td>

                                            <td className="px-5 py-4">
                                                <p className="font-medium text-slate-900 dark:text-slate-100">
                                                    {nombreContribuyente(
                                                        formulario.operacion
                                                            ?.contribuyente,
                                                    )}
                                                </p>

                                                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                                    CI:{' '}
                                                    {documentoContribuyente(
                                                        formulario.operacion
                                                            ?.contribuyente,
                                                    )}
                                                </p>
                                            </td>

                                            <td className="whitespace-nowrap px-5 py-4 text-slate-600 dark:text-slate-400">
                                                {fecha(formulario.fecha_emision)}
                                            </td>

                                            <td className="whitespace-nowrap px-5 py-4 text-right font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                                                {moneda(formulario.importe_total)}
                                            </td>

                                            <td className="px-5 py-4 text-center">
                                                <EstadoBadge
                                                    estado={formulario.estado}
                                                />
                                            </td>

                                            <td className="px-5 py-4 text-right">
                                                <Link
                                                    href={`/formularios-institucionales/${formulario.id}`}
                                                    className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-900 transition hover:border-emerald-300 hover:bg-emerald-100 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300 dark:hover:bg-emerald-950"
                                                >
                                                    <Printer className="h-4 w-4" />
                                                    Ver e imprimir
                                                </Link>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={7}>
                                            <EstadoVacio
                                                icon={FileText}
                                                titulo="No existen formularios emitidos"
                                                descripcion={
                                                    filtros.buscar
                                                        ? 'No se encontraron formularios que coincidan con la búsqueda.'
                                                        : 'Los documentos institucionales emitidos aparecerán en este listado.'
                                                }
                                            />
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <Pagination data={formularios} />
                </section>

                {/* Nota institucional */}
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/60">
                    <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                            Importante:
                        </span>{' '}
                        el formulario institucional es un documento administrativo asociado a una operación del Cementerio General de Viacha. No constituye por sí mismo un comprobante de pago ni una factura tributaria.
                    </p>
                </div>
            </div>
        </>
    );
}
