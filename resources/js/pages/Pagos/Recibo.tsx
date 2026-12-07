
import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    CalendarDays,
    FileText,
    Printer,
    Receipt,
    Wallet,
} from 'lucide-react';

interface Contribuyente {
    nombres: string;
    apellidos?: string | null;
    numero_documento?: string | null;
}

interface Operacion {
    id: number;
    numero_operacion: string;
    contribuyente: Contribuyente;
}

interface Aplicacion {
    id?: number;
    importe_aplicado: string | number;
    operacion: Operacion;
}

interface Pago {
    numero_recibo: string;
    fecha_pago: string;
    importe: string | number;
    metodo_pago: string;
    referencia?: string | null;
    observaciones?: string | null;
    aplicaciones_pago: Aplicacion[];
}

interface Props {
    pago: Pago;
}

const moneda = (importe: string | number | null | undefined) => {
    const valor = Number(importe ?? 0);

    return new Intl.NumberFormat('es-BO', {
        style: 'currency',
        currency: 'BOB',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(Number.isFinite(valor) ? valor : 0);
};

const fecha = (valor: string | null | undefined) => {
    if (!valor) return '—';

    const fechaLocal = new Date(valor);

    if (Number.isNaN(fechaLocal.getTime())) {
        return valor;
    }

    return fechaLocal.toLocaleString('es-BO', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
    });
};

const nombreCompleto = (contribuyente?: Contribuyente | null) => {
    if (!contribuyente) return 'No registrado';

    return `${contribuyente.nombres ?? ''} ${contribuyente.apellidos ?? ''}`.trim()
        || 'No registrado';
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
        <div className="flex items-center gap-2 border-l-[3px] border-emerald-900 bg-slate-100 px-3 py-2">
            <span className="text-[9px] font-bold text-emerald-900">
                {numero}
            </span>

            <h2 className="text-[10px] font-extrabold uppercase tracking-wider text-slate-800">
                {titulo}
            </h2>
        </div>
    );
}

export default function Recibo({ pago }: Props) {
    const aplicaciones = pago.aplicaciones_pago ?? [];
    const operacionOrigen = aplicaciones[0]?.operacion;
    const contribuyente = operacionOrigen?.contribuyente;

    const imprimirDocumento = () => {
        window.print();
    };

    return (
        <>
            <Head title={`Comprobante de pago ${pago.numero_recibo}`} />

            <div className="min-h-screen space-y-6 bg-slate-50 p-4 dark:bg-slate-950 sm:p-6">
                {/* Encabezado y acciones */}
                <div className="mx-auto flex w-full max-w-[210mm] flex-col justify-between gap-4 sm:flex-row sm:items-center print:hidden">
                    <div>
                        <Link
                            href={
                                operacionOrigen
                                    ? `/operaciones/${operacionOrigen.id}`
                                    : '/operaciones'
                            }
                            className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-emerald-800 dark:text-slate-400 dark:hover:text-emerald-400"
                        >
                            <ArrowLeft className="h-4 w-4" />
                            Volver a la operación
                        </Link>

                        <div className="mt-4 flex items-center gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
                                <Receipt className="h-5 w-5" />
                            </div>

                            <div>
                                <h1 className="text-xl font-bold tracking-tight text-slate-950 dark:text-white">
                                    Comprobante de pago
                                </h1>

                                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                    Recibo N.º {pago.numero_recibo}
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
                            <FileText className="h-4 w-4" />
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

                {/* Comprobante institucional */}
                <article
                    id="recibo-documento"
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
                                        Cementerio General
                                    </p>

                                    <p className="mt-1 text-[9px] font-medium uppercase tracking-wider text-slate-500">
                                        Ciudad Industrial Verde
                                    </p>
                                </div>
                            </div>

                            <div className="shrink-0 border-l border-slate-300 pl-3 text-right sm:pl-4">
                                <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-emerald-900">
                                    Comprobante
                                </p>

                                <p className="text-sm font-extrabold uppercase tracking-wide text-slate-950">
                                    De pago
                                </p>

                                <p className="mt-1 text-[11px] font-bold text-slate-800">
                                    N.º {pago.numero_recibo}
                                </p>
                            </div>
                        </div>
                    </header>

                    {/* Fecha y hora */}
                    <div className="my-5 flex flex-wrap items-center justify-between gap-3 border border-slate-200 bg-slate-50 px-3 py-3">
                        <span className="inline-flex items-center gap-2 text-[9px] font-bold uppercase tracking-wide text-slate-500">
                            <CalendarDays className="h-3.5 w-3.5" />
                            Fecha y hora de pago
                        </span>

                        <span className="text-[11px] font-bold text-slate-950">
                            {fecha(pago.fecha_pago)}
                        </span>
                    </div>

                    {/* 1. Datos del contribuyente */}
                    <section className="mb-5">
                        <TituloSeccion
                            numero="01"
                            titulo="Datos del contribuyente"
                        />

                        <div className="mt-3 grid grid-cols-2 gap-x-5 gap-y-4">
                            <CampoDocumento
                                etiqueta="Nombre completo"
                                valor={nombreCompleto(contribuyente)}
                                destacado
                            />

                            <CampoDocumento
                                etiqueta="Documento de identidad"
                                valor={
                                    contribuyente?.numero_documento ||
                                    'No registrado'
                                }
                            />
                        </div>
                    </section>

                    {/* 2. Aplicaciones del pago */}
                    <section className="mb-5">
                        <TituloSeccion
                            numero="02"
                            titulo="Detalle de aplicación del pago"
                        />

                        <div className="mt-3 overflow-hidden border border-slate-300">
                            <table className="w-full border-collapse text-[9px]">
                                <thead>
                                    <tr className="bg-slate-100 text-slate-800">
                                        <th className="w-10 border-b border-slate-300 px-3 py-2 text-center font-extrabold">
                                            N.º
                                        </th>

                                        <th className="border-b border-slate-300 px-3 py-2 text-left font-extrabold">
                                            Número de operación
                                        </th>

                                        <th className="w-32 border-b border-slate-300 px-3 py-2 text-right font-extrabold">
                                            Importe aplicado
                                        </th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {aplicaciones.map((aplicacion, index) => (
                                        <tr
                                            key={
                                                aplicacion.id ??
                                                `${aplicacion.operacion.id}-${index}`
                                            }
                                        >
                                            <td className="border-b border-slate-200 px-3 py-3 text-center text-slate-500">
                                                {index + 1}
                                            </td>

                                            <td className="border-b border-slate-200 px-3 py-3 font-semibold text-slate-900">
                                                {aplicacion.operacion.numero_operacion}
                                            </td>

                                            <td className="whitespace-nowrap border-b border-slate-200 px-3 py-3 text-right font-bold tabular-nums text-slate-900">
                                                {moneda(aplicacion.importe_aplicado)}
                                            </td>
                                        </tr>
                                    ))}

                                    {aplicaciones.length === 0 && (
                                        <tr>
                                            <td
                                                colSpan={3}
                                                className="px-3 py-6 text-center text-slate-500"
                                            >
                                                Sin aplicaciones registradas.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        <p className="mt-2 text-right text-[9px] text-slate-500">
                            Total de operaciones vinculadas: {aplicaciones.length}
                        </p>
                    </section>

                    {/* 3. Información del pago */}
                    <section className="mb-5">
                        <TituloSeccion
                            numero="03"
                            titulo="Información del pago"
                        />

                        <div className="mt-3 grid grid-cols-2 gap-x-5 gap-y-4">
                            <CampoDocumento
                                etiqueta="Método de pago"
                                valor={pago.metodo_pago || 'No especificado'}
                            />

                            {pago.referencia && (
                                <CampoDocumento
                                    etiqueta="Referencia"
                                    valor={pago.referencia}
                                />
                            )}

                            {pago.observaciones && (
                                <CampoDocumento
                                    etiqueta="Observaciones"
                                    valor={pago.observaciones}
                                    className="col-span-2"
                                />
                            )}
                        </div>
                    </section>

                    {/* Total recibido */}
                    <section className="mt-6 border border-emerald-900/40">
                        <div className="flex flex-col justify-between gap-3 bg-emerald-50 px-4 py-4 sm:flex-row sm:items-center">
                            <div>
                                <p className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-950">
                                    Total recibido
                                </p>

                                <p className="mt-1 text-[9px] text-slate-600">
                                    Importe efectivamente recibido por caja
                                </p>
                            </div>

                            <p className="whitespace-nowrap text-xl font-extrabold tabular-nums text-emerald-950">
                                {moneda(pago.importe)}
                            </p>
                        </div>
                    </section>

                    {/* Firmas */}
                    <footer className="mt-14">
                        <div className="grid grid-cols-2 gap-8 text-center sm:gap-12">
                            <div className="px-1">
                                <div className="border-t border-slate-500 pt-2">
                                    <p className="break-words text-[9px] font-bold uppercase text-slate-900">
                                        {nombreCompleto(contribuyente)}
                                    </p>

                                    <p className="mt-1 text-[8px] text-slate-600">
                                        Firma del contribuyente
                                    </p>

                                    <p className="mt-1 text-[8px] text-slate-600">
                                        C.I. {contribuyente?.numero_documento || '—'}
                                    </p>
                                </div>
                            </div>

                            <div className="px-1">
                                <div className="border-t border-slate-500 pt-2">
                                    <p className="text-[9px] font-bold uppercase text-slate-900">
                                        Responsable de caja
                                    </p>

                                    <p className="mt-1 text-[8px] text-slate-600">
                                        Firma y sello
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Pie institucional */}
                        <div className="mt-8 border-t-2 border-emerald-900 pt-3 text-center">
                            <p className="text-[9px] font-extrabold uppercase tracking-wider text-emerald-950">
                                Gobierno Autónomo Municipal de Viacha
                            </p>

                            <p className="mt-1 text-[8px] text-slate-600">
                                Cementerio General · Ciudad Industrial Verde
                            </p>

                            <p className="mt-1 text-[8px] text-slate-500">
                                Documento de constancia del pago registrado.
                                Conserve este comprobante para futuras consultas.
                            </p>
                        </div>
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
                        margin: 0 !important;
                        padding: 0 !important;
                        background: #ffffff !important;
                        color: #111827 !important;
                        print-color-adjust: exact !important;
                        -webkit-print-color-adjust: exact !important;
                    }

                    body * {
                        visibility: hidden !important;
                    }

                    #recibo-documento,
                    #recibo-documento * {
                        visibility: visible !important;
                    }

                    #recibo-documento {
                        position: absolute !important;
                        top: 0 !important;
                        left: 0 !important;
                        width: 100% !important;
                        max-width: none !important;
                        margin: 0 !important;
                        padding: 0 !important;
                        border: 0 !important;
                        border-radius: 0 !important;
                        box-shadow: none !important;
                        background: #ffffff !important;
                    }

                    #recibo-documento header,
                    #recibo-documento section,
                    #recibo-documento footer,
                    #recibo-documento table,
                    #recibo-documento tr {
                        break-inside: avoid;
                        page-break-inside: avoid;
                    }

                    #recibo-documento img {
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
