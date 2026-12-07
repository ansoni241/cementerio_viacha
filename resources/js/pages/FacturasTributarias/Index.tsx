import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';

type Persona = {
    nombres: string;
    apellidos: string | null;
    numero_documento: string | null;
};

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
    operacion: {
        numero_operacion: string;
        contribuyente: Persona | null;
    };
};

type Paginacion = {
    data: Factura[];
    current_page: number;
    last_page: number;
    links: { url: string | null; label: string; active: boolean }[];
};

type Props = {
    facturas: Paginacion;
    filtros: { buscar: string };
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Facturas tributarias', href: '/facturas-tributarias' },
];

const moneda = (valor: string | number) =>
    new Intl.NumberFormat('es-BO', {
        style: 'currency',
        currency: 'BOB',
    }).format(Number(valor));

const fecha = (valor: string | null) => {
    if (!valor) return '—';

    return new Date(`${valor.slice(0, 10)}T12:00:00`).toLocaleDateString(
        'es-BO',
    );
};

function estadoVencimiento(fechaVencimiento: string | null) {
    if (!fechaVencimiento) {
        return {
            texto: 'Sin fecha',
            clases: 'border-slate-300 bg-slate-100 text-slate-700',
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
        };
    }

    return {
        texto: 'Vigente',
        clases: 'border-green-200 bg-green-50 text-green-800',
    };
}

export default function Index({ facturas, filtros }: Props) {
    const [buscar, setBuscar] = useState(filtros.buscar);

    function buscarFacturas(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        router.get(
            '/facturas-tributarias',
            { buscar },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    }

    return (
        <>
            <Head title="Facturas tributarias" />


                <div className="flex flex-col gap-6 p-4 md:p-6">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-2xl font-semibold tracking-tight">
                                Facturas tributarias
                            </h1>

                            <p className="mt-1 text-sm text-muted-foreground">
                                Registro, consulta y control de vencimientos de
                                facturas asociadas a operaciones.
                            </p>
                        </div>

                        <Link
                            href="/facturas-tributarias/create"
                            className="inline-flex w-fit items-center rounded-lg bg-green-800 px-4 py-2.5 text-sm font-medium text-white hover:bg-green-900"
                        >
                            Registrar factura
                        </Link>
                    </div>

                    <form
                        onSubmit={buscarFacturas}
                        className="flex flex-col gap-3 sm:flex-row"
                    >
                        <input
                            value={buscar}
                            onChange={(e) => setBuscar(e.target.value)}
                            placeholder="N.º factura, operación, autorización o contribuyente"
                            className="min-w-0 flex-1 rounded-lg border bg-background px-3 py-2 text-sm"
                        />

                        <button
                            type="submit"
                            className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-muted"
                        >
                            Buscar
                        </button>

                        <Link
                            href="/facturas-tributarias"
                            className="rounded-lg border px-4 py-2 text-center text-sm hover:bg-muted"
                        >
                            Limpiar
                        </Link>
                    </form>

                    <div className="overflow-hidden rounded-xl border">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="bg-muted/50">
                                    <tr className="text-left">
                                        <th className="px-4 py-3">Factura</th>
                                        <th className="px-4 py-3">Operación</th>
                                        <th className="px-4 py-3">
                                            Contribuyente
                                        </th>
                                        <th className="px-4 py-3">Emisión</th>
                                        <th className="px-4 py-3">
                                            Vencimiento
                                        </th>
                                        <th className="px-4 py-3 text-right">
                                            Importe
                                        </th>
                                        <th className="px-4 py-3">
                                            Vigencia
                                        </th>
                                        <th className="px-4 py-3">Estado</th>
                                        <th className="px-4 py-3">Acción</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y">
                                    {facturas.data.map((factura) => {
                                        const vigencia = estadoVencimiento(
                                            factura.fecha_vencimiento,
                                        );

                                        return (
                                            <tr
                                                key={factura.id}
                                                className="hover:bg-muted/30"
                                            >
                                                <td className="px-4 py-3">
                                                    {factura.numero_factura ||
                                                        'Sin número'}

                                                    <p className="text-xs text-muted-foreground">
                                                        {factura.modalidad ||
                                                            'Modalidad no indicada'}
                                                    </p>
                                                </td>

                                                <td className="px-4 py-3">
                                                    {factura.operacion
                                                        ?.numero_operacion ??
                                                        '—'}
                                                </td>

                                                <td className="px-4 py-3">
                                                    {factura.operacion
                                                        ?.contribuyente
                                                        ? `${factura.operacion.contribuyente.nombres} ${factura.operacion.contribuyente.apellidos ?? ''}`.trim()
                                                        : '—'}
                                                </td>

                                                <td className="px-4 py-3 whitespace-nowrap">
                                                    {fecha(
                                                        factura.fecha_emision,
                                                    )}
                                                </td>

                                                <td className="px-4 py-3 whitespace-nowrap">
                                                    {fecha(
                                                        factura.fecha_vencimiento,
                                                    )}
                                                </td>

                                                <td className="px-4 py-3 text-right font-medium whitespace-nowrap">
                                                    {moneda(factura.importe)}
                                                </td>

                                                <td className="px-4 py-3">
                                                    <span
                                                        className={`inline-flex whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium ${vigencia.clases}`}
                                                    >
                                                        {vigencia.texto}
                                                    </span>
                                                </td>

                                                <td className="px-4 py-3">
                                                    <span className="rounded-full border px-2.5 py-1 text-xs">
                                                        {factura.estado}
                                                    </span>
                                                </td>

                                                <td className="px-4 py-3">
                                                    <Link
                                                        href={`/facturas-tributarias/${factura.id}`}
                                                        className="font-medium text-green-800 underline underline-offset-4"
                                                    >
                                                        Ver detalle
                                                    </Link>
                                                </td>
                                            </tr>
                                        );
                                    })}

                                    {facturas.data.length === 0 && (
                                        <tr>
                                            <td
                                                colSpan={9}
                                                className="px-4 py-10 text-center text-muted-foreground"
                                            >
                                                No se encontraron facturas
                                                tributarias.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 border-t p-4">
                            <p className="text-sm text-muted-foreground">
                                Página {facturas.current_page} de{' '}
                                {facturas.last_page}
                            </p>

                            <div className="flex flex-wrap gap-1">
                                {facturas.links.map((link, index) => (
                                    <button
                                        key={`${index}-${link.label}`}
                                        type="button"
                                        disabled={!link.url}
                                        onClick={() =>
                                            link.url &&
                                            router.visit(link.url)
                                        }
                                        className={`rounded-md border px-3 py-1.5 text-sm ${
                                            link.active
                                                ? 'bg-green-800 text-white'
                                                : 'hover:bg-muted'
                                        } disabled:cursor-not-allowed disabled:opacity-40`}
                                    >
                                        {link.label
                                            .replace('&laquo;', '«')
                                            .replace('&raquo;', '»')}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
        </>
    );
}
