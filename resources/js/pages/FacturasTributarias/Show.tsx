import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';

type Factura = {
    id: number;
    operacion_id: number;
    modalidad: string | null;
    numero_factura: string | null;
    codigo_autorizacion: string | null;
    fecha_emision: string | null;
    fecha_vencimiento: string | null;
    importe: string | number;
    estado: string;
    referencia_externa: string | null;
    created_at: string;
    operacion: {
        numero_operacion: string;
        fecha_operacion: string;
        importe_total: string | number;
        contribuyente: {
            nombres: string;
            apellidos: string | null;
            numero_documento: string | null;
        } | null;
    };
    usuario_registro: {
        name: string;
    } | null;
};

type Props = {
    factura: Factura;
};

const moneda = (valor: string | number) =>
    new Intl.NumberFormat('es-BO', {
        style: 'currency',
        currency: 'BOB',
    }).format(Number(valor));

const fecha = (valor: string | null) => {
    if (!valor) return 'No registrada';

    return new Date(`${valor.slice(0, 10)}T12:00:00`).toLocaleDateString(
        'es-BO',
    );
};

function obtenerVigencia(fechaVencimiento: string | null) {
    if (!fechaVencimiento) {
        return {
            texto: 'Sin fecha de vencimiento',
            clases: 'border-slate-300 bg-slate-100 text-slate-700',
            descripcion:
                'No se ha registrado una fecha de vencimiento para esta factura.',
        };
    }

    const vencimiento = new Date(
        `${fechaVencimiento.slice(0, 10)}T00:00:00`,
    );
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    if (vencimiento < hoy) {
        return {
            texto: 'Vencida',
            clases: 'border-red-200 bg-red-50 text-red-700',
            descripcion: 'La fecha de vencimiento ya ha pasado.',
        };
    }

    return {
        texto: 'Vigente',
        clases: 'border-green-200 bg-green-50 text-green-800',
        descripcion: 'La fecha de vencimiento no ha pasado.',
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Facturas tributarias', href: '/facturas-tributarias' },
    { title: 'Detalle', href: '#' },
];

export default function Show({ factura }: Props) {
    const contribuyente = factura.operacion?.contribuyente;
    const vigencia = obtenerVigencia(factura.fecha_vencimiento);

    return (
        <>
            <Head
                title={`Factura ${factura.numero_factura || factura.id}`}
            />

            <AppLayout breadcrumbs={breadcrumbs}>
                <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-4 md:p-6">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                        <div>
                            <Link
                                href="/facturas-tributarias"
                                className="text-sm text-muted-foreground hover:text-foreground"
                            >
                                ← Volver a facturas
                            </Link>

                            <h1 className="mt-3 text-2xl font-semibold">
                                Factura{' '}
                                {factura.numero_factura || `#${factura.id}`}
                            </h1>

                            <p className="mt-1 text-sm text-muted-foreground">
                                Operación:{' '}
                                {factura.operacion?.numero_operacion ?? '—'}
                            </p>
                        </div>

                        <span className="w-fit rounded-full border px-3 py-1.5 text-sm font-medium">
                            Estado administrativo: {factura.estado}
                        </span>
                    </div>

                    <section className="rounded-xl border bg-card p-5 md:p-6">
                        <h2 className="font-semibold">Datos de la factura</h2>

                        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            <div>
                                <p className="text-sm text-muted-foreground">
                                    Número
                                </p>
                                <p className="mt-1 font-medium">
                                    {factura.numero_factura || 'No registrado'}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm text-muted-foreground">
                                    Modalidad
                                </p>
                                <p className="mt-1 font-medium">
                                    {factura.modalidad || 'No indicada'}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm text-muted-foreground">
                                    Fecha de emisión
                                </p>
                                <p className="mt-1 font-medium">
                                    {fecha(factura.fecha_emision)}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm text-muted-foreground">
                                    Fecha de vencimiento
                                </p>
                                <p className="mt-1 font-medium">
                                    {fecha(factura.fecha_vencimiento)}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm text-muted-foreground">
                                    Código de autorización
                                </p>
                                <p className="mt-1 break-words font-medium">
                                    {factura.codigo_autorizacion ||
                                        'No registrado'}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm text-muted-foreground">
                                    Importe
                                </p>
                                <p className="mt-1 text-xl font-semibold">
                                    {moneda(factura.importe)}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm text-muted-foreground">
                                    Referencia externa
                                </p>
                                <p className="mt-1 break-words font-medium">
                                    {factura.referencia_externa ||
                                        'Sin referencia'}
                                </p>
                            </div>
                        </div>
                    </section>

                    <section className="rounded-xl border bg-card p-5 md:p-6">
                        <h2 className="font-semibold">
                            Estado del vencimiento
                        </h2>

                        <div className="mt-4">
                            <span
                                className={`inline-flex rounded-full border px-3 py-1.5 text-sm font-semibold ${vigencia.clases}`}
                            >
                                {vigencia.texto}
                            </span>

                            <p className="mt-3 text-sm text-muted-foreground">
                                {vigencia.descripcion}
                            </p>
                        </div>
                    </section>

                    <section className="rounded-xl border bg-card p-5 md:p-6">
                        <h2 className="font-semibold">
                            Operación y contribuyente
                        </h2>

                        <div className="mt-4 grid gap-4 sm:grid-cols-2">
                            <div>
                                <p className="text-sm text-muted-foreground">
                                    N.º de operación
                                </p>
                                <p className="mt-1 font-medium">
                                    {factura.operacion?.numero_operacion ??
                                        '—'}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm text-muted-foreground">
                                    Fecha de operación
                                </p>
                                <p className="mt-1 font-medium">
                                    {fecha(
                                        factura.operacion?.fecha_operacion ??
                                            null,
                                    )}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm text-muted-foreground">
                                    Total de la operación
                                </p>
                                <p className="mt-1 font-medium">
                                    {moneda(
                                        factura.operacion?.importe_total ?? 0,
                                    )}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm text-muted-foreground">
                                    Contribuyente
                                </p>
                                <p className="mt-1 font-medium">
                                    {contribuyente
                                        ? `${contribuyente.nombres} ${contribuyente.apellidos ?? ''}`.trim()
                                        : 'No disponible'}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm text-muted-foreground">
                                    Documento
                                </p>
                                <p className="mt-1 font-medium">
                                    {contribuyente?.numero_documento ||
                                        'No registrado'}
                                </p>
                            </div>
                        </div>
                    </section>

                    <div className="flex justify-end">
                        <Link
                            href="/facturas-tributarias"
                            className="rounded-lg border px-4 py-2.5 text-sm font-medium hover:bg-muted"
                        >
                            Volver al listado
                        </Link>
                    </div>
                </div>
            </AppLayout>
        </>
    );
}
