import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    AlertCircle,
    Ban,
    CalendarDays,
    CheckCircle2,
    ClipboardList,
    FileCheck,
    FileText,
    Printer,
    Receipt,
    UserRound,
    Wallet,
    Plus,
    MapPin,
    Clock3,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

import PagoForm from '@/components/Pagos/PagoForm';
import { Button } from '@/components/ui/button';

type Persona = {
    nombres: string;
    apellidos: string | null;
    numero_documento?: string | null;
};

type Detalle = {
    id: number;
    descripcion: string;
    cantidad: number;
    precio_unitario: number | string;
    subtotal: number | string;
    fecha_inicio_vigencia: string | null;
    fecha_fin_vigencia: string | null;
    tipo_servicio: {
        nombre: string;
        codigo: string;
    } | null;
    espacio: {
        codigo: string;
        sector?: {
            nombre: string;
        } | null;
    } | null;
};

type AplicacionPago = {
    id?: number;
    importe_aplicado: number | string;
    pago: {
        id?: number;
        numero_recibo: string;
        fecha_pago: string;
        estado: string;
        importe?: number | string;
        metodo_pago?: string;
    } | null;
};

type Operacion = {
    id: number;
    numero_operacion: string;
    fecha_operacion: string;
    estado: string;
    importe_total: number | string;
    observaciones: string | null;
    contribuyente: Persona;
    difunto: Persona | null;
    detalles: Detalle[];
    aplicaciones_pago: AplicacionPago[];
    formulario_institucional: {
        id: number;
        codigo_formulario: string;
        numero: number;
        gestion: number;
        fecha_emision: string;
        estado: string;
    } | null;
};

type SaldoOperacion = {
    operacion_id: number;
    numero_operacion: string;
    importe_total: string;
    importe_pagado: string;
    saldo_pendiente: string;
    estado_pago: 'pendiente' | 'parcial' | 'pagado';
};

type Props = {
    operacion: Operacion;
    saldo: SaldoOperacion;
};

const moneda = (importe: number | string) =>
    new Intl.NumberFormat('es-BO', {
        style: 'currency',
        currency: 'BOB',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(Number(importe) || 0);

const fecha = (valor: string | null) => {
    if (!valor) return '—';

    const fechaLocal = new Date(`${valor.slice(0, 10)}T12:00:00`);

    if (Number.isNaN(fechaLocal.getTime())) return '—';

    return fechaLocal.toLocaleDateString('es-BO', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    });
};

const estadoEtiquetas: Record<string, string> = {
    borrador: 'Borrador',
    pendiente: 'Pendiente',
    pagado: 'Pagado',
    anulado: 'Anulado',
    registrado: 'Registrado',
};

const estadoEstilos: Record<string, string> = {
    borrador:
        'border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
    pendiente:
        'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300',
    pagado:
        'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300',
    registrado:
        'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300',
    anulado:
        'border-red-300 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300',
};

function EstadoBadge({ estado }: { estado: string }) {
    return (
        <span
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${estadoEstilos[estado] ??
                'border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
        >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {estadoEtiquetas[estado] ?? estado}
        </span>
    );
}

function SeccionTitulo({
    icon: Icon,
    titulo,
    descripcion,
}: {
    icon: LucideIcon;
    titulo: string;
    descripcion?: string;
}) {
    return (
        <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                <Icon className="h-5 w-5" />
            </div>

            <div className="min-w-0">
                <h2 className="font-semibold text-slate-900 dark:text-slate-100">
                    {titulo}
                </h2>

                {descripcion && (
                    <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                        {descripcion}
                    </p>
                )}
            </div>
        </div>
    );
}

function CampoInformacion({
    etiqueta,
    valor,
    className = '',
}: {
    etiqueta: string;
    valor: string;
    className?: string;
}) {
    return (
        <div className={className}>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {etiqueta}
            </p>

            <p className="mt-1.5 break-words text-sm font-semibold text-slate-900 dark:text-slate-100">
                {valor}
            </p>
        </div>
    );
}

function MensajeEstado({
    icon: Icon,
    titulo,
    descripcion,
    variante,
}: {
    icon: LucideIcon;
    titulo: string;
    descripcion: string;
    variante: 'amber' | 'emerald' | 'red';
}) {
    const estilos = {
        amber: {
            contenedor:
                'border-amber-200 bg-amber-50/80 dark:border-amber-900/60 dark:bg-amber-950/20',
            icono: 'text-amber-700 dark:text-amber-400',
        },
        emerald: {
            contenedor:
                'border-emerald-200 bg-emerald-50/80 dark:border-emerald-900/60 dark:bg-emerald-950/20',
            icono: 'text-emerald-700 dark:text-emerald-400',
        },
        red: {
            contenedor:
                'border-red-200 bg-red-50/80 dark:border-red-900/60 dark:bg-red-950/20',
            icono: 'text-red-700 dark:text-red-400',
        },
    };

    return (
        <div
            className={`flex items-start gap-3 rounded-xl border p-4 ${estilos[variante].contenedor}`}
        >
            <Icon
                className={`mt-0.5 h-5 w-5 shrink-0 ${estilos[variante].icono}`}
            />

            <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {titulo}
                </p>

                <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {descripcion}
                </p>
            </div>
        </div>
    );
}

function TarjetaResumen({
    titulo,
    importe,
    descripcion,
    icon: Icon,
    variante,
}: {
    titulo: string;
    importe: number;
    descripcion: string;
    icon: LucideIcon;
    variante: 'slate' | 'emerald' | 'amber';
}) {
    const estilos = {
        slate: {
            borde: 'border-slate-200 dark:border-slate-800',
            icono: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
            importe: 'text-slate-950 dark:text-slate-100',
        },
        emerald: {
            borde: 'border-emerald-200 dark:border-emerald-900/60',
            icono: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
            importe: 'text-emerald-800 dark:text-emerald-400',
        },
        amber: {
            borde: 'border-amber-200 dark:border-amber-900/60',
            icono: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
            importe: 'text-amber-800 dark:text-amber-400',
        },
    };

    return (
        <div
            className={`rounded-xl border bg-white p-5 shadow-sm dark:bg-slate-900 ${estilos[variante].borde}`}
        >
            <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                    {titulo}
                </p>

                <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${estilos[variante].icono}`}
                >
                    <Icon className="h-5 w-5" />
                </div>
            </div>

            <p
                className={`mt-4 break-words text-2xl font-bold tracking-tight ${estilos[variante].importe}`}
            >
                {moneda(importe)}
            </p>

            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                {descripcion}
            </p>
        </div>
    );
}

function VigenciaDetalle({ detalle }: { detalle: Detalle }) {
    if (!detalle.fecha_inicio_vigencia && !detalle.fecha_fin_vigencia) {
        return (
            <span className="text-sm text-slate-400 dark:text-slate-500">
                No aplica
            </span>
        );
    }

    return (
        <div className="space-y-1 text-xs">
            {detalle.fecha_inicio_vigencia && (
                <p className="whitespace-nowrap text-slate-500 dark:text-slate-400">
                    Desde: {fecha(detalle.fecha_inicio_vigencia)}
                </p>
            )}

            {detalle.fecha_fin_vigencia && (
                <p className="whitespace-nowrap font-semibold text-slate-800 dark:text-slate-200">
                    Hasta: {fecha(detalle.fecha_fin_vigencia)}
                </p>
            )}
        </div>
    );
}

export default function Show({ operacion, saldo: resumenSaldo, }: Props) {
    const total = Number(resumenSaldo.importe_total) || 0;

    const pagado = Number(resumenSaldo.importe_pagado) || 0;

    const saldoPendiente = Number(resumenSaldo.saldo_pendiente) || 0;

    const confirmarOperacion = () => {
        if (
            !window.confirm(
                '¿Está seguro de confirmar esta operación? Los espacios reservados pasarán a estado ocupado.',
            )
        ) {
            return;
        }

        router.post(`/operaciones/${operacion.id}/confirmar`);
    };

    const anularOperacion = () => {
        if (
            window.confirm(
                '¿Está seguro de anular esta operación? Esta acción liberará los espacios asociados y no podrá deshacerse desde el sistema.',
            )
        ) {
            router.post(`/operaciones/${operacion.id}/anular`);
        }
    };

    const emitirFormulario = () => {
        if (
            window.confirm(
                '¿Desea emitir el formulario institucional de esta operación?',
            )
        ) {
            router.post(
                `/operaciones/${operacion.id}/formularios-institucionales`,
            );
        }
    };

    return (
        <>
            <Head title={`Operación ${operacion.numero_operacion}`} />

            <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 md:p-6">
                {/* Encabezado */}
                <div className="space-y-5">
                    <Link
                        href="/operaciones"
                        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-emerald-800 dark:text-slate-400 dark:hover:text-emerald-400"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Volver a operaciones
                    </Link>

                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        <div className="flex flex-col justify-between gap-5 p-5 md:flex-row md:items-center md:p-6">
                            <div className="min-w-0">
                                <div className="mb-3 flex flex-wrap items-center gap-2">
                                    <span className="inline-flex items-center rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
                                        Detalle de operación
                                    </span>

                                    <EstadoBadge estado={operacion.estado} />
                                </div>

                                <h1 className="break-words text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
                                    {operacion.numero_operacion}
                                </h1>

                                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-500 dark:text-slate-400">
                                    <span className="inline-flex items-center gap-2">
                                        <CalendarDays className="h-4 w-4" />
                                        Registrada el{' '}
                                        {fecha(operacion.fecha_operacion)}
                                    </span>

                                    <span className="inline-flex items-center gap-2">
                                        <ClipboardList className="h-4 w-4" />
                                        {operacion.detalles.length}{' '}
                                        {operacion.detalles.length === 1
                                            ? 'servicio'
                                            : 'servicios'}
                                    </span>
                                </div>
                            </div>

                            <div className="flex shrink-0 flex-wrap items-center gap-2">
                                {operacion.estado === 'borrador' && (
                                    <Button
                                        type="button"
                                        onClick={confirmarOperacion}
                                        className="bg-emerald-900 text-white shadow-sm hover:bg-emerald-800 dark:bg-emerald-700 dark:hover:bg-emerald-600"
                                    >
                                        <CheckCircle2 className="mr-2 h-4 w-4" />
                                        Confirmar operación
                                    </Button>
                                )}

                                {['borrador', 'pendiente'].includes(
                                    operacion.estado,
                                ) && (
                                        <Button
                                            type="button"
                                            variant="destructive"
                                            onClick={anularOperacion}
                                        >
                                            <Ban className="mr-2 h-4 w-4" />
                                            Anular operación
                                        </Button>
                                    )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Resumen financiero */}
                <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <TarjetaResumen
                        titulo="Importe total"
                        importe={total}
                        descripcion="Total de servicios registrados"
                        icon={ClipboardList}
                        variante="slate"
                    />

                    <TarjetaResumen
                        titulo="Pagos aplicados"
                        importe={pagado}
                        descripcion="Importe efectivamente registrado"
                        icon={Wallet}
                        variante="emerald"
                    />

                    <TarjetaResumen
                        titulo="Saldo pendiente"
                        importe={saldoPendiente}
                        descripcion="Importe restante por pagar"
                        icon={AlertCircle}
                        variante="amber"
                    />
                </section>

                {/* Estado de la operación */}
                {operacion.estado === 'borrador' && (
                    <MensajeEstado
                        icon={AlertCircle}
                        titulo="Operación en borrador"
                        descripcion="Confirme la operación para ocupar definitivamente los espacios reservados y habilitar el registro de pagos."
                        variante="amber"
                    />
                )}

                {operacion.estado === 'pagado' && (
                    <MensajeEstado
                        icon={CheckCircle2}
                        titulo="Operación pagada"
                        descripcion="La operación se encuentra pagada en su totalidad."
                        variante="emerald"
                    />
                )}

                {operacion.estado === 'anulado' && (
                    <MensajeEstado
                        icon={Ban}
                        titulo="Operación anulada"
                        descripcion="Esta operación se encuentra anulada. No es posible continuar con el registro de pagos."
                        variante="red"
                    />
                )}

                {/* Datos del contribuyente */}
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:p-6">
                    <SeccionTitulo
                        icon={UserRound}
                        titulo="Datos del contribuyente"
                        descripcion="Información de la persona asociada a la operación."
                    />

                    <div className="mt-6 grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
                        <CampoInformacion
                            etiqueta="Nombre completo"
                            valor={`${operacion.contribuyente.nombres} ${operacion.contribuyente.apellidos ?? ''}`.trim()}
                        />

                        <CampoInformacion
                            etiqueta="Documento de identidad"
                            valor={
                                operacion.contribuyente.numero_documento ||
                                'No registrado'
                            }
                        />

                        <CampoInformacion
                            etiqueta="Difunto asociado"
                            valor={
                                operacion.difunto
                                    ? `${operacion.difunto.nombres} ${operacion.difunto.apellidos ?? ''}`.trim()
                                    : 'No corresponde'
                            }
                        />

                        <div>
                            <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                Observaciones
                            </p>

                            <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                                {operacion.observaciones ||
                                    'Sin observaciones'}
                            </p>
                        </div>
                    </div>
                </section>

                {/* Detalle de servicios */}
                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="border-b border-slate-200 p-5 dark:border-slate-800 md:p-6">
                        <SeccionTitulo
                            icon={ClipboardList}
                            titulo="Detalle de servicios"
                            descripcion={`${operacion.detalles.length} servicio(s) registrado(s) en esta operación.`}
                        />
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[850px] text-left text-sm">
                            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-950/70 dark:text-slate-400">
                                <tr>
                                    <th className="px-5 py-4 font-semibold">
                                        Servicio
                                    </th>
                                    <th className="px-5 py-4 font-semibold">
                                        Espacio
                                    </th>
                                    <th className="px-5 py-4 text-right font-semibold">
                                        Cantidad
                                    </th>
                                    <th className="px-5 py-4 text-right font-semibold">
                                        Precio unitario
                                    </th>
                                    <th className="px-5 py-4 text-right font-semibold">
                                        Subtotal
                                    </th>
                                    <th className="px-5 py-4 font-semibold">
                                        Vigencia
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {operacion.detalles.map((detalle) => (
                                    <tr
                                        key={detalle.id}
                                        className="transition-colors hover:bg-emerald-50/40 dark:hover:bg-emerald-950/10"
                                    >
                                        <td className="px-5 py-4">
                                            <p className="font-semibold text-slate-900 dark:text-slate-100">
                                                {detalle.tipo_servicio?.nombre ??
                                                    detalle.descripcion}
                                            </p>

                                            {detalle.tipo_servicio?.codigo && (
                                                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                                    Código:{' '}
                                                    {detalle.tipo_servicio.codigo}
                                                </p>
                                            )}

                                            {detalle.tipo_servicio?.nombre &&
                                                detalle.descripcion &&
                                                detalle.descripcion !==
                                                detalle.tipo_servicio.nombre && (
                                                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                                        {detalle.descripcion}
                                                    </p>
                                                )}
                                        </td>

                                        <td className="px-5 py-4">
                                            {detalle.espacio ? (
                                                <div className="flex items-start gap-2">
                                                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" />

                                                    <div>
                                                        <p className="font-semibold text-slate-800 dark:text-slate-200">
                                                            {detalle.espacio.codigo}
                                                        </p>

                                                        {detalle.espacio.sector && (
                                                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                                                {
                                                                    detalle.espacio
                                                                        .sector.nombre
                                                                }
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            ) : (
                                                <span className="text-slate-400 dark:text-slate-500">
                                                    No aplica
                                                </span>
                                            )}
                                        </td>

                                        <td className="px-5 py-4 text-right tabular-nums text-slate-700 dark:text-slate-300">
                                            {detalle.cantidad}
                                        </td>

                                        <td className="whitespace-nowrap px-5 py-4 text-right tabular-nums text-slate-700 dark:text-slate-300">
                                            {moneda(detalle.precio_unitario)}
                                        </td>

                                        <td className="whitespace-nowrap px-5 py-4 text-right font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                                            {moneda(detalle.subtotal)}
                                        </td>

                                        <td className="px-5 py-4">
                                            <VigenciaDetalle detalle={detalle} />
                                        </td>
                                    </tr>
                                ))}

                                {operacion.detalles.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="px-5 py-12 text-center"
                                        >
                                            <ClipboardList className="mx-auto h-8 w-8 text-slate-300 dark:text-slate-600" />

                                            <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-300">
                                                No existen servicios registrados
                                            </p>

                                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                                No se encontraron detalles para esta operación.
                                            </p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>

                            <tfoot>
                                <tr className="border-t border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950/70">
                                    <td
                                        colSpan={4}
                                        className="px-5 py-4 text-right font-semibold text-slate-700 dark:text-slate-300"
                                    >
                                        Total de la operación
                                    </td>

                                    <td className="whitespace-nowrap px-5 py-4 text-right text-base font-bold text-emerald-800 dark:text-emerald-400">
                                        {moneda(total)}
                                    </td>

                                    <td />
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                </section>

                {/* Registro de pagos */}
                {operacion.estado === 'pendiente' && saldoPendiente > 0 && (
                    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:p-6">
                        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                            <SeccionTitulo
                                icon={Wallet}
                                titulo="Registro de pagos"
                                descripcion="Registre un pago total o parcial de esta operación."
                            />

                            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 dark:border-amber-900/60 dark:bg-amber-950/20">
                                <p className="text-xs font-medium text-amber-800 dark:text-amber-300">
                                    Saldo pendiente
                                </p>

                                <p className="mt-1 text-lg font-bold text-amber-900 dark:text-amber-200">
                                    {moneda(saldoPendiente)}
                                </p>
                            </div>
                        </div>

                        <div className="border-t border-slate-100 pt-5 dark:border-slate-800">
                            <PagoForm
                                operacionId={operacion.id}
                                saldoPendiente={saldoPendiente}
                            />
                        </div>
                    </section>
                )}

                {/* Historial de pagos */}
                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="border-b border-slate-200 p-5 dark:border-slate-800 md:p-6">
                        <SeccionTitulo
                            icon={Receipt}
                            titulo="Historial de pagos"
                            descripcion="Pagos registrados y aplicados a esta operación."
                        />
                    </div>

                    {operacion.aplicaciones_pago.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[700px] text-left text-sm">
                                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-950/70 dark:text-slate-400">
                                    <tr>
                                        <th className="px-5 py-4 font-semibold">
                                            Número de recibo
                                        </th>

                                        <th className="px-5 py-4 font-semibold">
                                            Fecha
                                        </th>

                                        <th className="px-5 py-4 text-right font-semibold">
                                            Importe aplicado
                                        </th>

                                        <th className="px-5 py-4 font-semibold">
                                            Estado
                                        </th>

                                        <th className="px-5 py-4 text-center font-semibold">
                                            Acción
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                    {operacion.aplicaciones_pago.map(
                                        (aplicacion, indice) => (
                                            <tr
                                                key={
                                                    aplicacion.id ?? indice
                                                }
                                                className="transition-colors hover:bg-emerald-50/40 dark:hover:bg-emerald-950/10"
                                            >
                                                <td className="px-5 py-4">
                                                    <div className="font-semibold text-slate-900 dark:text-slate-100">
                                                        {aplicacion.pago
                                                            ?.numero_recibo ??
                                                            '—'}
                                                    </div>
                                                </td>

                                                <td className="whitespace-nowrap px-5 py-4 text-slate-600 dark:text-slate-400">
                                                    {aplicacion.pago
                                                        ? fecha(
                                                            aplicacion.pago
                                                                .fecha_pago,
                                                        )
                                                        : '—'}
                                                </td>

                                                <td className="whitespace-nowrap px-5 py-4 text-right font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                                                    {moneda(
                                                        aplicacion.importe_aplicado,
                                                    )}
                                                </td>

                                                <td className="px-5 py-4">
                                                    {aplicacion.pago?.estado ? (
                                                        <EstadoBadge
                                                            estado={
                                                                aplicacion.pago
                                                                    .estado
                                                            }
                                                        />
                                                    ) : (
                                                        <span className="text-slate-400">
                                                            —
                                                        </span>
                                                    )}
                                                </td>

                                                <td className="px-5 py-4 text-center">
                                                    {aplicacion.pago?.id ? (
                                                        <Link
                                                            href={`/pagos/${aplicacion.pago.id}/recibo`}
                                                            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-emerald-800 dark:hover:bg-emerald-950/40 dark:hover:text-emerald-300"
                                                        >
                                                            <Printer className="h-3.5 w-3.5" />
                                                            Ver recibo
                                                        </Link>
                                                    ) : (
                                                        <span className="text-slate-400">
                                                            —
                                                        </span>
                                                    )}
                                                </td>
                                            </tr>
                                        ),
                                    )}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
                            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                                <Receipt className="h-7 w-7" />
                            </div>

                            <p className="mt-4 text-sm font-semibold text-slate-800 dark:text-slate-200">
                                Sin pagos registrados
                            </p>

                            <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                                Los pagos realizados y aplicados a esta operación aparecerán en este historial.
                            </p>
                        </div>
                    )}
                </section>

                {/* Formulario institucional */}
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:p-6">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <SeccionTitulo
                            icon={FileCheck}
                            titulo="Formulario institucional"
                            descripcion="Documento institucional asociado a esta operación."
                        />

                        {!operacion.formulario_institucional &&
                            ['pendiente', 'pagado'].includes(
                                operacion.estado,
                            ) && (
                                <Button
                                    type="button"
                                    onClick={emitirFormulario}
                                    className="bg-emerald-900 text-white shadow-sm hover:bg-emerald-800 dark:bg-emerald-700 dark:hover:bg-emerald-600"
                                >
                                    <Plus className="mr-2 h-4 w-4" />
                                    Emitir formulario
                                </Button>
                            )}
                    </div>

                    {operacion.formulario_institucional ? (
                        <>
                            <div className="mt-6 grid gap-5 rounded-xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-950/40 sm:grid-cols-3">
                                <CampoInformacion
                                    etiqueta="Código"
                                    valor={
                                        operacion.formulario_institucional
                                            .codigo_formulario
                                    }
                                />

                                <CampoInformacion
                                    etiqueta="Número de formulario"
                                    valor={`${operacion.formulario_institucional.numero}/${operacion.formulario_institucional.gestion}`}
                                />

                                <CampoInformacion
                                    etiqueta="Fecha de emisión"
                                    valor={fecha(
                                        operacion.formulario_institucional
                                            .fecha_emision,
                                    )}
                                />
                            </div>

                            <div className="mt-5 flex flex-col justify-between gap-3 border-t border-slate-100 pt-5 dark:border-slate-800 sm:flex-row sm:items-center">
                                <div>
                                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                                        Documento emitido
                                    </p>

                                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                        El formulario está asociado a esta operación.
                                    </p>
                                </div>

                                <Link
                                    href={`/formularios-institucionales/${operacion.formulario_institucional.id}`}
                                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-900 transition hover:bg-emerald-100 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300 dark:hover:bg-emerald-950"
                                >
                                    <FileText className="h-4 w-4" />
                                    Ver e imprimir formulario
                                </Link>
                            </div>
                        </>
                    ) : (
                        <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-slate-50/50 px-5 py-10 text-center dark:border-slate-700 dark:bg-slate-950/30">
                            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                                <FileText className="h-6 w-6" />
                            </div>

                            <p className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-200">
                                Formulario no emitido
                            </p>

                            <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                                Todavía no se ha generado el formulario institucional para esta operación.
                            </p>
                        </div>
                    )}

                    <div className="mt-5 flex items-start gap-2 rounded-lg bg-slate-50 px-4 py-3 dark:bg-slate-950/50">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400" />

                        <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                            El formulario institucional no constituye por sí mismo un comprobante de pago ni una factura tributaria.
                        </p>
                    </div>
                </section>
            </div>
        </>
    );
}
