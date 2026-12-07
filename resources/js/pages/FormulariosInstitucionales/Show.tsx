
import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

import {
    ArrowLeft,
    CalendarDays,
    Download,
    FileText,
    Printer,
} from 'lucide-react';

interface Contribuyente {
    id: number;
    nombres: string;
    apellidos: string | null;
    numero_documento: string;
    telefono?: string | null;
    direccion?: string | null;
}

interface TipoServicio {
    id: number;
    nombre: string;
    codigo?: string;
}

interface Espacio {
    id: number;
    codigo: string;
    fila?: string | null;
    numero?: string | null;
    sector?: {
        nombre: string;
    } | null;
}

interface Detalle {
    id: number;
    descripcion?: string | null;
    cantidad: number;
    precio_unitario: number | string;
    subtotal: number | string;
    tipo_servicio?: TipoServicio | null;
    espacio?: Espacio | null;
    fecha_inicio_vigencia?: string | null;
    fecha_fin_vigencia?: string | null;
    fecha_vencimiento?: string | null;
}

interface Operacion {
    id: number;
    numero_operacion: string;
    fecha_operacion: string;
    observaciones?: string | null;
    importe_total: number | string;
    contribuyente: Contribuyente;
    detalles: Detalle[];
}

interface Emisor {
    id: number;
    name?: string | null;
    nombres?: string | null;
    apellidos?: string | null;
}

interface Formulario {
    id: number;
    codigo_formulario: string;
    numero: number;
    gestion: number | string;
    fecha_emision: string;
    importe_total: number | string;
    estado: string;
    operacion: Operacion;
    emisor?: Emisor | null;
}

interface Props {
    formulario: Formulario;
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Formularios institucionales',
        href: '/formularios-institucionales',
    },
    {
        title: 'Documento institucional',
        href: '#',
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

const nombreCompleto = (persona?: {
    nombres?: string | null;
    apellidos?: string | null;
} | null) => {
    if (!persona) return '—';

    return `${persona.nombres ?? ''} ${persona.apellidos ?? ''}`.trim() || '—';
};

const nombreEmisor = (emisor?: Emisor | null) => {
    if (!emisor) return 'Responsable emisor';

    const nombre = emisor.name?.trim();
    if (nombre) return nombre;

    const nombrePersonal = `${emisor.nombres ?? ''} ${emisor.apellidos ?? ''}`.trim();

    return nombrePersonal || 'Responsable emisor';
};

function CampoDocumento({
    etiqueta,
    valor,
    className = '',
    destacado = false,
}: {
    etiqueta: string;
    valor: string;
    className?: string;
    destacado?: boolean;
}) {
    return (
        <div className={className}>
            <p className="text-[9px] font-semibold uppercase tracking-wide text-slate-500">
                {etiqueta}
            </p>

            <p
                className={`mt-1 break-words text-[11px] ${
                    destacado
                        ? 'font-bold text-slate-950'
                        : 'font-medium text-slate-800'
                }`}
            >
                {valor || '—'}
            </p>
        </div>
    );
}

function TituloSeccion({
    numero,
    titulo,
}: {
    numero: string;
    titulo: string;
}) {
    return (
        <div className="flex items-center gap-2 border-l-[3px] border-emerald-800 bg-slate-100 px-3 py-2">
            <span className="text-[9px] font-bold text-emerald-900">
                {numero}
            </span>

            <h2 className="text-[10px] font-extrabold uppercase tracking-wider text-slate-800">
                {titulo}
            </h2>
        </div>
    );
}

function vigenciaDetalle(detalle: Detalle) {
    const fechaInicio = detalle.fecha_inicio_vigencia;
    const fechaFin =
        detalle.fecha_fin_vigencia ?? detalle.fecha_vencimiento;

    if (!fechaInicio && !fechaFin) return null;

    if (fechaInicio && fechaFin) {
        return `${fecha(fechaInicio)} al ${fecha(fechaFin)}`;
    }

    if (fechaInicio) return `Desde ${fecha(fechaInicio)}`;

    return `Hasta ${fecha(fechaFin)}`;
}

export default function Show({ formulario }: Props) {
    const operacion = formulario.operacion;
    const contribuyente = operacion.contribuyente;

    const imprimirDocumento = () => {
        window.print();
    };

    return (
        <>
            <Head
                title={`Formulario ${formulario.numero}/${formulario.gestion}`}
            />

            <div className="min-h-full space-y-6 bg-slate-50 p-4 dark:bg-slate-950 sm:p-6 print-document-root">
                {/* Encabezado de pantalla */}
                <div className="mx-auto flex w-full max-w-[210mm] flex-col justify-between gap-4 sm:flex-row sm:items-center print:hidden">
                    <div>
                        <Link
                            href="/formularios-institucionales"
                            className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-emerald-800 dark:text-slate-400 dark:hover:text-emerald-400"
                        >
                            <ArrowLeft className="h-4 w-4" />
                            Volver a formularios
                        </Link>

                        <div className="mt-4 flex items-center gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
                                <FileText className="h-5 w-5" />
                            </div>

                            <div>
                                <h1 className="text-xl font-bold tracking-tight text-slate-950 dark:text-white">
                                    Formulario institucional
                                </h1>

                                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                    Operación {operacion.numero_operacion}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col gap-2 sm:flex-row">
                        <button
                            type="button"
                            onClick={imprimirDocumento}
                            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-emerald-900 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-700/30 focus:ring-offset-2 dark:bg-emerald-700 dark:hover:bg-emerald-600"
                        >
                            <Download className="h-4 w-4" />
                            Guardar como PDF
                        </button>

                        <button
                            type="button"
                            onClick={imprimirDocumento}
                            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                            <Printer className="h-4 w-4" />
                            Imprimir
                        </button>
                    </div>
                </div>

                {/* Documento institucional */}
                <article
                    id="documento-institucional"
                    className="mx-auto w-full max-w-[210mm] border border-slate-300 bg-white px-5 py-6 text-slate-900 shadow-md sm:px-9 sm:py-8 print:max-w-none print:border-0 print:px-0 print:py-0 print:shadow-none"
                >
                    {/* Encabezado institucional */}
                    <header className="border-b-[3px] border-emerald-900 pb-4">
                        <div className="flex items-center justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-3">
                                <img
                                    src="/images/logo_sistema.webp"
                                    alt="Logo institucional del Gobierno Autónomo Municipal de Viacha"
                                    className="h-[68px] w-[68px] shrink-0 object-contain sm:h-[78px] sm:w-[78px]"
                                />

                                <div className="min-w-0">
                                    <h2 className="text-[12px] font-extrabold uppercase leading-tight tracking-wide text-slate-950 sm:text-sm">
                                        Gobierno Autónomo Municipal de Viacha
                                    </h2>

                                    <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-emerald-900">
                                        Ciudad Industrial Verde
                                    </p>

                                    <p className="mt-1 text-[10px] text-slate-600">
                                        Cementerio General de Viacha
                                    </p>
                                </div>
                            </div>

                            <div className="hidden shrink-0 text-right text-[9px] leading-relaxed text-slate-500 sm:block">
                                <p className="font-bold text-slate-800">
                                    GOBIERNO AUTÓNOMO MUNICIPAL
                                </p>
                                <p>Unidad Administrativa</p>
                                <p>Cementerio General</p>
                            </div>
                        </div>
                    </header>

                    {/* Identificación del documento */}
                    <div className="mt-5 grid gap-4 border-b border-slate-300 pb-4 sm:grid-cols-[1fr_auto] sm:items-center">
                        <div>
                            <h1 className="text-center text-base font-extrabold uppercase tracking-wide text-slate-950 sm:text-left sm:text-lg">
                                Formulario institucional
                            </h1>

                            <p className="mt-1 text-center text-[10px] text-slate-500 sm:text-left">
                                Constancia de servicios y trámites administrativos
                            </p>
                        </div>

                        <div className="border border-slate-400 px-4 py-2 text-center">
                            <p className="text-[8px] font-bold uppercase tracking-wider text-slate-500">
                                Código de formulario
                            </p>

                            <p className="mt-1 text-sm font-extrabold text-slate-950">
                                {formulario.codigo_formulario}
                            </p>

                            <p className="mt-0.5 text-[11px] font-bold text-slate-700">
                                N.º {formulario.numero}/{formulario.gestion}
                            </p>
                        </div>
                    </div>

                    {/* 1. Información del trámite */}
                    <section className="mt-5">
                        <TituloSeccion
                            numero="01"
                            titulo="Información del trámite"
                        />

                        <div className="mt-3 grid grid-cols-2 gap-x-5 gap-y-4 sm:grid-cols-3">
                            <CampoDocumento
                                etiqueta="Número de operación"
                                valor={operacion.numero_operacion}
                                destacado
                            />

                            <CampoDocumento
                                etiqueta="Fecha de operación"
                                valor={fecha(operacion.fecha_operacion)}
                            />

                            <CampoDocumento
                                etiqueta="Fecha de emisión"
                                valor={fecha(formulario.fecha_emision)}
                                className="col-span-2 sm:col-span-1"
                            />
                        </div>
                    </section>

                    {/* 2. Datos del contribuyente */}
                    <section className="mt-5">
                        <TituloSeccion
                            numero="02"
                            titulo="Datos del contribuyente"
                        />

                        <div className="mt-3 grid grid-cols-2 gap-x-5 gap-y-4 sm:grid-cols-3">
                            <CampoDocumento
                                etiqueta="Nombre completo"
                                valor={nombreCompleto(contribuyente)}
                                className="col-span-2 sm:col-span-2"
                                destacado
                            />

                            <CampoDocumento
                                etiqueta="Documento de identidad"
                                valor={contribuyente.numero_documento || '—'}
                            />

                            {contribuyente.telefono && (
                                <CampoDocumento
                                    etiqueta="Teléfono"
                                    valor={contribuyente.telefono}
                                />
                            )}

                            {contribuyente.direccion && (
                                <CampoDocumento
                                    etiqueta="Dirección"
                                    valor={contribuyente.direccion}
                                    className="col-span-2 sm:col-span-2"
                                />
                            )}
                        </div>
                    </section>

                    {/* 3. Detalle de servicios */}
                    <section className="mt-5">
                        <TituloSeccion
                            numero="03"
                            titulo="Detalle de servicios y trámites"
                        />

                        <div className="mt-3 overflow-hidden border border-slate-300">
                            <table className="w-full border-collapse text-left text-[9px]">
                                <thead>
                                    <tr className="bg-slate-100 text-slate-800">
                                        <th className="w-8 border-b border-slate-300 px-2 py-2 text-center font-extrabold">
                                            N.º
                                        </th>

                                        <th className="border-b border-slate-300 px-2 py-2 font-extrabold">
                                            Descripción del servicio
                                        </th>

                                        <th className="w-10 border-b border-slate-300 px-2 py-2 text-center font-extrabold">
                                            Cant.
                                        </th>

                                        <th className="w-20 border-b border-slate-300 px-2 py-2 text-right font-extrabold">
                                            Precio unit.
                                        </th>

                                        <th className="w-20 border-b border-slate-300 px-2 py-2 text-right font-extrabold">
                                            Subtotal
                                        </th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {operacion.detalles?.map((detalle, index) => {
                                        const vigencia = vigenciaDetalle(detalle);

                                        return (
                                            <tr key={detalle.id}>
                                                <td className="border-b border-slate-200 px-2 py-2 text-center align-top text-slate-600">
                                                    {index + 1}
                                                </td>

                                                <td className="border-b border-slate-200 px-2 py-2 align-top">
                                                    <p className="font-bold text-slate-900">
                                                        {detalle.tipo_servicio?.nombre ??
                                                            detalle.descripcion ??
                                                            'Servicio'}
                                                    </p>

                                                    {detalle.tipo_servicio?.codigo && (
                                                        <p className="mt-0.5 text-[8px] text-slate-500">
                                                            Código: {detalle.tipo_servicio.codigo}
                                                        </p>
                                                    )}

                                                    {detalle.descripcion &&
                                                        detalle.tipo_servicio?.nombre &&
                                                        detalle.descripcion !== detalle.tipo_servicio.nombre && (
                                                            <p className="mt-0.5 text-slate-600">
                                                                {detalle.descripcion}
                                                            </p>
                                                        )}

                                                    {detalle.espacio && (
                                                        <div className="mt-1 text-slate-600">
                                                            <p>
                                                                Espacio: {detalle.espacio.codigo}
                                                                {detalle.espacio.sector?.nombre
                                                                    ? ` - ${detalle.espacio.sector.nombre}`
                                                                    : ''}
                                                            </p>

                                                            {(detalle.espacio.fila ||
                                                                detalle.espacio.numero) && (
                                                                <p>
                                                                    {detalle.espacio.fila
                                                                        ? `Fila: ${detalle.espacio.fila}`
                                                                        : ''}
                                                                    {detalle.espacio.fila &&
                                                                    detalle.espacio.numero
                                                                        ? ' · '
                                                                        : ''}
                                                                    {detalle.espacio.numero
                                                                        ? `Número: ${detalle.espacio.numero}`
                                                                        : ''}
                                                                </p>
                                                            )}
                                                        </div>
                                                    )}

                                                    {vigencia && (
                                                        <p className="mt-1 text-[8px] text-slate-600">
                                                            Vigencia: {vigencia}
                                                        </p>
                                                    )}
                                                </td>

                                                <td className="border-b border-slate-200 px-2 py-2 text-center align-top tabular-nums">
                                                    {detalle.cantidad}
                                                </td>

                                                <td className="whitespace-nowrap border-b border-slate-200 px-2 py-2 text-right align-top tabular-nums">
                                                    {moneda(detalle.precio_unitario)}
                                                </td>

                                                <td className="whitespace-nowrap border-b border-slate-200 px-2 py-2 text-right align-top font-bold tabular-nums">
                                                    {moneda(detalle.subtotal)}
                                                </td>
                                            </tr>
                                        );
                                    })}

                                    {(!operacion.detalles ||
                                        operacion.detalles.length === 0) && (
                                        <tr>
                                            <td
                                                colSpan={5}
                                                className="px-3 py-6 text-center text-slate-500"
                                            >
                                                No existen detalles registrados.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Importe total */}
                        <div className="mt-3 flex justify-end">
                            <div className="w-full border border-slate-400 sm:w-64">
                                <div className="flex items-center justify-between gap-3 bg-slate-100 px-3 py-2">
                                    <span className="text-[10px] font-extrabold uppercase text-slate-800">
                                        Importe total
                                    </span>

                                    <span className="whitespace-nowrap text-sm font-extrabold text-slate-950">
                                        {moneda(formulario.importe_total)}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* 4. Observaciones */}
                    {operacion.observaciones && (
                        <section className="mt-5">
                            <TituloSeccion
                                numero="04"
                                titulo="Observaciones"
                            />

                            <p className="mt-3 whitespace-pre-line text-[10px] leading-relaxed text-slate-700">
                                {operacion.observaciones}
                            </p>
                        </section>
                    )}

                    {/* Constancia */}
                    <section className="mt-7">
                        <p className="text-justify text-[9px] leading-relaxed text-slate-700">
                            El presente formulario deja constancia de los servicios y trámites registrados en la operación indicada, así como del importe total correspondiente. Su emisión no constituye por sí misma un comprobante de pago ni una factura tributaria.
                        </p>
                    </section>

                    {/* Firmas */}
                    <section className="mt-12">
                        <div className="grid grid-cols-2 gap-8 text-center">
                            <div className="px-1">
                                <div className="border-t border-slate-500 pt-2">
                                    <p className="break-words text-[9px] font-bold uppercase text-slate-900">
                                        {nombreCompleto(contribuyente)}
                                    </p>

                                    <p className="mt-1 text-[8px] text-slate-600">
                                        Firma del contribuyente
                                    </p>

                                    <p className="mt-1 text-[8px] text-slate-600">
                                        C.I. {contribuyente.numero_documento}
                                    </p>
                                </div>
                            </div>

                            <div className="px-1">
                                <div className="border-t border-slate-500 pt-2">
                                    <p className="break-words text-[9px] font-bold uppercase text-slate-900">
                                        {nombreEmisor(formulario.emisor)}
                                    </p>

                                    <p className="mt-1 text-[8px] text-slate-600">
                                        Responsable emisor
                                    </p>

                                    <p className="mt-1 text-[8px] text-slate-600">
                                        Cementerio General de Viacha
                                    </p>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Pie institucional */}
                    <footer className="mt-8 border-t-2 border-emerald-900 pt-3 text-center">
                        <p className="text-[9px] font-extrabold uppercase tracking-wider text-emerald-950">
                            Gobierno Autónomo Municipal de Viacha
                        </p>

                        <p className="mt-1 text-[8px] text-slate-600">
                            Cementerio General de Viacha · Ciudad Industrial Verde
                        </p>

                        <p className="mt-1 text-[8px] text-slate-500">
                            Documento generado por el sistema institucional.
                        </p>
                    </footer>
                </article>
            </div>

            <style>{`
                @page {
                    size: A4 portrait;
                    margin: 10mm;
                }

                @media print {
                    html,
                    body {
                        width: 100%;
                        min-width: 0;
                        background: #ffffff !important;
                        color: #111827 !important;
                        print-color-adjust: exact !important;
                        -webkit-print-color-adjust: exact !important;
                    }

                    body * {
                        visibility: hidden !important;
                    }

                    #documento-institucional,
                    #documento-institucional * {
                        visibility: visible !important;
                    }

                    #documento-institucional {
                        position: absolute !important;
                        top: 0 !important;
                        left: 0 !important;
                        width: 100% !important;
                        max-width: none !important;
                        margin: 0 !important;
                        padding: 0 !important;
                        border: 0 !important;
                        box-shadow: none !important;
                        background: #ffffff !important;
                    }

                    #documento-institucional section,
                    #documento-institucional header,
                    #documento-institucional footer {
                        break-inside: avoid;
                        page-break-inside: avoid;
                    }

                    #documento-institucional table {
                        width: 100%;
                        border-collapse: collapse;
                    }

                    #documento-institucional tr {
                        break-inside: avoid;
                        page-break-inside: avoid;
                    }

                    #documento-institucional th,
                    #documento-institucional td {
                        print-color-adjust: exact !important;
                        -webkit-print-color-adjust: exact !important;
                    }

                    button,
                    nav,
                    aside,
                    .print\\:hidden {
                        display: none !important;
                    }
                }
            `}</style>
        </>
    );
}
