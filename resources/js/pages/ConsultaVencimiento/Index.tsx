import { Head, useForm } from '@inertiajs/react';
import { FormEvent } from 'react';

interface Resultado {
    numero_factura: string | null;
    fecha_vencimiento: string | null;
    estado: 'vigente' | 'vencida' | 'sin_fecha';
}

interface Props {
    resultado: Resultado | null;
    consultado: boolean;
}

export default function Index({ resultado, consultado }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        numero_factura: '',
        codigo_autorizacion: '',
    });

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        post('/consulta-vencimiento');
    }

    return (
        <>
            <Head title="Consulta de vencimiento de factura" />

            <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
                <section className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                    <div className="mb-8 text-center">
                        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="28"
                                height="28"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                            >
                                <rect x="5" y="3" width="14" height="18" rx="2" />
                                <path d="M9 8h6M9 12h6M9 16h3" />
                            </svg>
                        </div>

                        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                            Consulta de vencimiento
                        </h1>

                        <p className="mt-2 text-sm leading-6 text-slate-600">
                            Gobierno Autónomo Municipal de Viacha
                            <br />
                            Cementerio General
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="space-y-2">
                            <label
                                htmlFor="numero_factura"
                                className="block text-sm font-medium text-slate-700"
                            >
                                Número de factura
                            </label>

                            <input
                                id="numero_factura"
                                type="text"
                                value={data.numero_factura}
                                onChange={(event) =>
                                    setData('numero_factura', event.target.value)
                                }
                                maxLength={80}
                                required
                                autoComplete="off"
                                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20"
                                placeholder="Ingrese el número de factura"
                            />

                            {errors.numero_factura && (
                                <p className="text-sm text-red-600">
                                    {errors.numero_factura}
                                </p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <label
                                htmlFor="codigo_autorizacion"
                                className="block text-sm font-medium text-slate-700"
                            >
                                Código de autorización
                            </label>

                            <input
                                id="codigo_autorizacion"
                                type="text"
                                value={data.codigo_autorizacion}
                                onChange={(event) =>
                                    setData(
                                        'codigo_autorizacion',
                                        event.target.value,
                                    )
                                }
                                maxLength={150}
                                required
                                autoComplete="off"
                                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20"
                                placeholder="Ingrese el código de autorización"
                            />

                            {errors.codigo_autorizacion && (
                                <p className="text-sm text-red-600">
                                    {errors.codigo_autorizacion}
                                </p>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full rounded-lg bg-emerald-800 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {processing
                                ? 'Consultando...'
                                : 'Consultar vencimiento'}
                        </button>
                    </form>

                    {consultado && (
                        <div
                            aria-live="polite"
                            className="mt-6 rounded-xl border border-slate-200 p-4"
                        >
                            {!resultado ? (
                                <>
                                    <h2 className="font-semibold text-slate-900">
                                        No se encontró la factura
                                    </h2>
                                    <p className="mt-1 text-sm text-slate-600">
                                        Verifique los datos ingresados e intente
                                        nuevamente.
                                    </p>
                                </>
                            ) : resultado.estado === 'sin_fecha' ? (
                                <>
                                    <h2 className="font-semibold text-amber-800">
                                        Vencimiento no registrado
                                    </h2>
                                    <p className="mt-2 text-sm text-slate-600">
                                        La factura consultada no tiene una fecha
                                        de vencimiento registrada. Solicite
                                        información a la oficina administrativa
                                        del Cementerio General.
                                    </p>
                                </>
                            ) : (
                                <>
                                    <h2
                                        className={`font-semibold ${
                                            resultado.estado === 'vencida'
                                                ? 'text-red-700'
                                                : 'text-emerald-800'
                                        }`}
                                    >
                                        {resultado.estado === 'vencida'
                                            ? 'Factura vencida'
                                            : 'Factura vigente'}
                                    </h2>

                                    <dl className="mt-4 space-y-3 text-sm">
                                        <div>
                                            <dt className="text-slate-500">
                                                Número de factura
                                            </dt>
                                            <dd className="font-medium text-slate-900">
                                                {resultado.numero_factura}
                                            </dd>
                                        </div>

                                        <div>
                                            <dt className="text-slate-500">
                                                Fecha de vencimiento
                                            </dt>
                                            <dd className="font-semibold text-slate-900">
                                                {resultado.fecha_vencimiento}
                                            </dd>
                                        </div>
                                    </dl>
                                </>
                            )}
                        </div>
                    )}

                    <p className="mt-8 text-center text-xs leading-5 text-slate-500">
                        Consulta informativa del Cementerio General.
                        Para aclaraciones, acuda a la oficina administrativa.
                    </p>
                </section>
            </main>
        </>
    );
}
