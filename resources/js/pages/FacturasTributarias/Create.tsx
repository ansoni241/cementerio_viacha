import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import type { FormEvent } from 'react';

type Operacion = {
    id: number;
    numero_operacion: string;
    fecha_operacion: string;
    importe_total: string | number;
    contribuyente: {
        nombres: string;
        apellidos: string | null;
        numero_documento: string | null;
    } | null;
};

type Props = {
    operaciones: Operacion[];
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Facturas tributarias', href: '/facturas-tributarias' },
    { title: 'Registrar', href: '/facturas-tributarias/create' },
];

export default function Create({ operaciones }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        operacion_id: '',
        modalidad: '',
        numero_factura: '',
        codigo_autorizacion: '',
        fecha_emision: '',
        fecha_vencimiento: '',
        importe: '',
        referencia_externa: '',
    });

    function submit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        post('/facturas-tributarias');
    }

    const campo =
        'mt-1 w-full rounded-lg border bg-background px-3 py-2 text-sm';

    return (
        <>
            <Head title="Registrar factura tributaria" />
                <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 p-4 md:p-6">
                    <div>
                        <Link
                            href="/facturas-tributarias"
                            className="text-sm text-muted-foreground hover:text-foreground"
                        >
                            ← Volver a facturas
                        </Link>

                        <h1 className="mt-3 text-2xl font-semibold">
                            Registrar factura tributaria
                        </h1>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Introduce los datos que figuran en la factura externa.
                        </p>
                    </div>

                    <form
                        onSubmit={submit}
                        className="flex flex-col gap-5 rounded-xl border bg-card p-5 md:p-6"
                    >
                        <div>
                            <label
                                htmlFor="operacion_id"
                                className="text-sm font-medium"
                            >
                                Operación asociada *
                            </label>

                            <select
                                id="operacion_id"
                                required
                                value={data.operacion_id}
                                onChange={(e) =>
                                    setData('operacion_id', e.target.value)
                                }
                                className={campo}
                            >
                                <option value="">
                                    Selecciona una operación
                                </option>

                                {operaciones.map((operacion) => (
                                    <option
                                        key={operacion.id}
                                        value={operacion.id}
                                    >
                                        {operacion.numero_operacion} —{' '}
                                        {operacion.contribuyente
                                            ? `${operacion.contribuyente.nombres} ${operacion.contribuyente.apellidos ?? ''}`.trim()
                                            : 'Sin contribuyente'}{' '}
                                        — Total: Bs{' '}
                                        {Number(operacion.importe_total).toFixed(2)}
                                    </option>
                                ))}
                            </select>

                            {errors.operacion_id && (
                                <p className="mt-1 text-sm text-red-600">
                                    {errors.operacion_id}
                                </p>
                            )}

                            {operaciones.length === 0 && (
                                <p className="mt-1 text-sm text-amber-700">
                                    No existen operaciones registradas para asociar.
                                </p>
                            )}
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2">
                            <div>
                                <label
                                    htmlFor="modalidad"
                                    className="text-sm font-medium"
                                >
                                    Modalidad
                                </label>

                                <input
                                    id="modalidad"
                                    value={data.modalidad}
                                    onChange={(e) =>
                                        setData('modalidad', e.target.value)
                                    }
                                    maxLength={40}
                                    className={campo}
                                    placeholder="Modalidad de facturación"
                                />

                                {errors.modalidad && (
                                    <p className="mt-1 text-sm text-red-600">
                                        {errors.modalidad}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="numero_factura"
                                    className="text-sm font-medium"
                                >
                                    Número de factura
                                </label>

                                <input
                                    id="numero_factura"
                                    value={data.numero_factura}
                                    onChange={(e) =>
                                        setData('numero_factura', e.target.value)
                                    }
                                    maxLength={80}
                                    className={campo}
                                />

                                {errors.numero_factura && (
                                    <p className="mt-1 text-sm text-red-600">
                                        {errors.numero_factura}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="codigo_autorizacion"
                                    className="text-sm font-medium"
                                >
                                    Código de autorización
                                </label>

                                <input
                                    id="codigo_autorizacion"
                                    value={data.codigo_autorizacion}
                                    onChange={(e) =>
                                        setData(
                                            'codigo_autorizacion',
                                            e.target.value,
                                        )
                                    }
                                    maxLength={150}
                                    className={campo}
                                />

                                {errors.codigo_autorizacion && (
                                    <p className="mt-1 text-sm text-red-600">
                                        {errors.codigo_autorizacion}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="fecha_emision"
                                    className="text-sm font-medium"
                                >
                                    Fecha de emisión
                                </label>

                                <input
                                    id="fecha_emision"
                                    type="date"
                                    value={data.fecha_emision}
                                    onChange={(e) =>
                                        setData('fecha_emision', e.target.value)
                                    }
                                    max={data.fecha_vencimiento || undefined}
                                    className={campo}
                                />

                                {errors.fecha_emision && (
                                    <p className="mt-1 text-sm text-red-600">
                                        {errors.fecha_emision}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="fecha_vencimiento"
                                    className="text-sm font-medium"
                                >
                                    Fecha de vencimiento
                                </label>

                                <input
                                    id="fecha_vencimiento"
                                    type="date"
                                    value={data.fecha_vencimiento}
                                    onChange={(e) =>
                                        setData(
                                            'fecha_vencimiento',
                                            e.target.value,
                                        )
                                    }
                                    min={data.fecha_emision || undefined}
                                    className={campo}
                                />

                                {errors.fecha_vencimiento && (
                                    <p className="mt-1 text-sm text-red-600">
                                        {errors.fecha_vencimiento}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="importe"
                                    className="text-sm font-medium"
                                >
                                    Importe (Bs) *
                                </label>

                                <input
                                    id="importe"
                                    type="number"
                                    min="0.01"
                                    step="0.01"
                                    required
                                    value={data.importe}
                                    onChange={(e) =>
                                        setData('importe', e.target.value)
                                    }
                                    className={campo}
                                />

                                {errors.importe && (
                                    <p className="mt-1 text-sm text-red-600">
                                        {errors.importe}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="referencia_externa"
                                    className="text-sm font-medium"
                                >
                                    Referencia externa
                                </label>

                                <input
                                    id="referencia_externa"
                                    value={data.referencia_externa}
                                    onChange={(e) =>
                                        setData(
                                            'referencia_externa',
                                            e.target.value,
                                        )
                                    }
                                    maxLength={255}
                                    className={campo}
                                />

                                {errors.referencia_externa && (
                                    <p className="mt-1 text-sm text-red-600">
                                        {errors.referencia_externa}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="flex flex-col-reverse justify-end gap-3 border-t pt-5 sm:flex-row">
                            <Link
                                href="/facturas-tributarias"
                                className="rounded-lg border px-4 py-2.5 text-center text-sm font-medium hover:bg-muted"
                            >
                                Cancelar
                            </Link>

                            <button
                                type="submit"
                                disabled={
                                    processing || operaciones.length === 0
                                }
                                className="rounded-lg bg-green-800 px-4 py-2.5 text-sm font-medium text-white hover:bg-green-900 disabled:opacity-50"
                            >
                                {processing
                                    ? 'Guardando...'
                                    : 'Registrar factura'}
                            </button>
                        </div>
                    </form>
                </div>
        </>
    );
}
