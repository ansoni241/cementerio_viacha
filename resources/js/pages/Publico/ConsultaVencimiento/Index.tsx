
import { Head, Link, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    CalendarClock,
    CheckCircle2,
    FileSearch,
    Search,
    ShieldCheck,
    TriangleAlert,
} from 'lucide-react';
import type { FormEvent } from 'react';

interface Resultado {
    numero_factura: string;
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

    const enviarConsulta = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        post('/consulta-vencimiento', {
            preserveScroll: true,
        });
    };

    return (
        <>
            <Head title="Consulta de vencimiento de facturas" />

            <div className="min-h-screen bg-slate-50 text-slate-800">
                <header className="border-b border-slate-200 bg-white">
                    <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
                        <Link href="/" className="flex items-center gap-3">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-800 text-white">
                                <ShieldCheck className="h-7 w-7" />
                            </div>

                            <div>
                                <p className="text-sm font-bold text-emerald-900 sm:text-base">
                                    Gobierno Autónomo Municipal de Viacha
                                </p>
                                <p className="text-xs text-slate-500 sm:text-sm">
                                    Cementerio General de Viacha
                                </p>
                            </div>
                        </Link>

                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-emerald-800"
                        >
                            <ArrowLeft className="h-4 w-4" />
                            <span className="hidden sm:inline">Volver al inicio</span>
                        </Link>
                    </div>
                </header>

                <main className="mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
                    <div className="mb-8 text-center">
                        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800">
                            <FileSearch className="h-8 w-8" />
                        </div>

                        <p className="mb-2 text-sm font-bold uppercase tracking-widest text-emerald-800">
                            Servicio de consulta pública
                        </p>

                        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                            Vencimiento de facturas
                        </h1>

                        <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">
                            Consulte la fecha de vencimiento registrada para su factura
                            tributaria ingresando el número de factura y el código de
                            autorización.
                        </p>
                    </div>

                    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <div className="h-1.5 bg-emerald-800" />

                        <form onSubmit={enviarConsulta} className="space-y-5 p-6 sm:p-8">
                            <div>
                                <label
                                    htmlFor="numero_factura"
                                    className="mb-2 block text-sm font-semibold text-slate-700"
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
                                    placeholder="Ingrese el número de factura"
                                    maxLength={80}
                                    autoComplete="off"
                                    required
                                    aria-invalid={Boolean(errors.numero_factura)}
                                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
                                />

                                {errors.numero_factura && (
                                    <p className="mt-2 text-sm text-red-700">
                                        {errors.numero_factura}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="codigo_autorizacion"
                                    className="mb-2 block text-sm font-semibold text-slate-700"
                                >
                                    Código de autorización
                                </label>

                                <input
                                    id="codigo_autorizacion"
                                    type="text"
                                    value={data.codigo_autorizacion}
                                    onChange={(event) =>
                                        setData('codigo_autorizacion', event.target.value)
                                    }
                                    placeholder="Ingrese el código de autorización"
                                    maxLength={150}
                                    autoComplete="off"
                                    required
                                    aria-invalid={Boolean(errors.codigo_autorizacion)}
                                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
                                />

                                {errors.codigo_autorizacion && (
                                    <p className="mt-2 text-sm text-red-700">
                                        {errors.codigo_autorizacion}
                                    </p>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-emerald-900 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                <Search className="h-4 w-4" />
                                {processing ? 'Consultando...' : 'Consultar vencimiento'}
                            </button>
                        </form>
                    </section>

                    {consultado && (
                        <section
                            aria-live="polite"
                            className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                        >
                            {resultado ? (
                                <>
                                    <div className="border-b border-slate-200 px-6 py-5 sm:px-8">
                                        <h2 className="text-lg font-bold text-slate-900">
                                            Resultado de la consulta
                                        </h2>
                                        <p className="mt-1 text-sm text-slate-500">
                                            Número de factura: {resultado.numero_factura}
                                        </p>
                                    </div>

                                    <div className="space-y-4 p-6 sm:p-8">
                                        {resultado.estado === 'vigente' && (
                                            <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                                                <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700" />
                                                <div>
                                                    <p className="font-bold text-emerald-900">
                                                        Fecha de vencimiento no superada
                                                    </p>
                                                    <p className="mt-1 text-sm text-emerald-800">
                                                        La fecha registrada es igual o posterior a la fecha actual.
                                                    </p>
                                                </div>
                                            </div>
                                        )}

                                        {resultado.estado === 'vencida' && (
                                            <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
                                                <TriangleAlert className="mt-0.5 h-6 w-6 shrink-0 text-red-700" />
                                                <div>
                                                    <p className="font-bold text-red-900">
                                                        Fecha de vencimiento superada
                                                    </p>
                                                    <p className="mt-1 text-sm text-red-800">
                                                        La fecha de vencimiento registrada ya pasó.
                                                    </p>
                                                </div>
                                            </div>
                                        )}

                                        {resultado.estado === 'sin_fecha' && (
                                            <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
                                                <TriangleAlert className="mt-0.5 h-6 w-6 shrink-0 text-amber-700" />
                                                <div>
                                                    <p className="font-bold text-amber-900">
                                                        Fecha no registrada
                                                    </p>
                                                    <p className="mt-1 text-sm text-amber-800">
                                                        No se registró una fecha de vencimiento para esta factura.
                                                    </p>
                                                </div>
                                            </div>
                                        )}

                                        <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-4">
                                            <CalendarClock className="h-6 w-6 shrink-0 text-slate-500" />
                                            <div>
                                                <p className="text-sm text-slate-500">
                                                    Fecha de vencimiento registrada
                                                </p>
                                                <p className="mt-1 font-bold text-slate-900">
                                                    {resultado.fecha_vencimiento ?? 'Sin fecha registrada'}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <div className="p-6 text-center sm:p-8">
                                    <FileSearch className="mx-auto h-10 w-10 text-slate-400" />
                                    <h2 className="mt-3 font-bold text-slate-900">
                                        No se encontraron resultados
                                    </h2>
                                    <p className="mt-2 text-sm leading-6 text-slate-600">
                                        Verifique el número de factura y el código de autorización
                                        e intente nuevamente.
                                    </p>
                                </div>
                            )}
                        </section>
                    )}

                    <p className="mt-6 text-center text-xs leading-5 text-slate-500">
                        La información mostrada corresponde a los datos registrados en el
                        sistema del Cementerio General de Viacha.
                    </p>
                </main>

                <footer className="border-t border-slate-200 bg-white">
                    <div className="mx-auto max-w-6xl px-5 py-6 text-center text-xs text-slate-500 sm:px-8">
                        Gobierno Autónomo Municipal de Viacha · Cementerio General de Viacha
                    </div>
                </footer>
            </div>
        </>
    );
}
