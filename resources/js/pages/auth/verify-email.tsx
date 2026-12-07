
import { Form, Head } from '@inertiajs/react';

import TextLink from '@/components/text-link';

import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';

import { logout } from '@/routes';
import { send } from '@/routes/verification';

import {
    ArrowRight,
    Building2,
    CheckCircle2,
    Mail,
    MailCheck,
    RefreshCw,
    ShieldCheck,
} from 'lucide-react';

export default function VerifyEmail({
    status,
}: {
    status?: string;
}) {
    const verificationSent = status === 'verification-link-sent';

    return (
        <>
            <Head title="Verificación de correo electrónico" />

            <main className="fixed inset-0 z-[100] min-h-[100dvh] w-screen overflow-y-auto bg-white text-slate-900 dark:bg-slate-950">
                <div className="grid min-h-[100dvh] lg:grid-cols-[1.1fr_0.9fr] xl:grid-cols-[1.15fr_0.85fr]">

                    {/* PANEL INSTITUCIONAL */}
                    <section className="relative hidden min-h-screen overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-900 to-slate-950 px-10 py-10 text-white lg:flex lg:flex-col lg:justify-between xl:px-16 2xl:px-24">

                        {/* Decoración */}
                        <div className="pointer-events-none absolute -right-40 -top-40 h-[550px] w-[550px] rounded-full border border-white/10" />

                        <div className="pointer-events-none absolute -right-20 -top-20 h-[350px] w-[350px] rounded-full border border-white/10" />

                        <div className="pointer-events-none absolute -bottom-64 -left-40 h-[650px] w-[650px] rounded-full border border-white/10" />

                        <div className="pointer-events-none absolute bottom-0 right-0 h-2/3 w-2/3 bg-gradient-to-tl from-emerald-500/10 to-transparent" />

                        {/* Identidad institucional */}
                        <div className="relative z-10 flex items-center gap-4">
                            <div className="flex h-[76px] w-[76px] shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white p-2 shadow-xl">
                                <img
                                    src="/images/logo_sistema.webp"
                                    alt="Gobierno Autónomo Municipal de Viacha"
                                    className="h-full w-full object-contain"
                                />
                            </div>

                            <div>
                                <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-200">
                                    Gobierno Autónomo Municipal
                                </p>

                                <h2 className="mt-1 text-xl font-extrabold tracking-wide text-white xl:text-2xl">
                                    VIACHA
                                </h2>

                                <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-200/80">
                                    Ciudad Industrial Verde
                                </p>
                            </div>
                        </div>

                        {/* Presentación */}
                        <div className="relative z-10 my-12 max-w-2xl">
                            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-400/10 px-4 py-2">
                                <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.8)]" />

                                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-200">
                                    Seguridad de acceso
                                </span>
                            </div>

                            <h1 className="text-4xl font-extrabold leading-[1.2] tracking-tight text-white xl:text-5xl 2xl:text-6xl">
                                Verifica tu
                                <span className="block text-emerald-300">
                                    identidad institucional.
                                </span>
                            </h1>

                            <p className="mt-7 max-w-xl text-base leading-8 text-emerald-100/80 xl:text-lg">
                                Confirma tu dirección de correo electrónico
                                para completar la verificación de tu cuenta
                                y continuar utilizando la plataforma institucional.
                            </p>

                            {/* Características */}
                            <div className="mt-12 space-y-5">
                                <div className="flex items-start gap-3">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/10">
                                        <MailCheck className="h-5 w-5 text-emerald-300" />
                                    </div>

                                    <div>
                                        <p className="text-sm font-bold text-white">
                                            Confirmación de correo
                                        </p>

                                        <p className="mt-1 text-xs leading-relaxed text-emerald-100/60">
                                            Verifica que la dirección registrada
                                            te pertenece.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/10">
                                        <ShieldCheck className="h-5 w-5 text-emerald-300" />
                                    </div>

                                    <div>
                                        <p className="text-sm font-bold text-white">
                                            Protección de cuenta
                                        </p>

                                        <p className="mt-1 text-xs leading-relaxed text-emerald-100/60">
                                            La verificación ayuda a proteger
                                            el acceso a tu cuenta institucional.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Pie institucional */}
                        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
                            <div>
                                <p className="text-xs font-semibold text-white">
                                    Gobierno Autónomo Municipal de Viacha
                                </p>

                                <p className="mt-1 text-[10px] text-emerald-100/50">
                                    Cementerio General de Viacha
                                </p>
                            </div>

                            <span className="text-[10px] font-medium uppercase tracking-widest text-emerald-200/60">
                                Sistema institucional
                            </span>
                        </div>
                    </section>

                    {/* PANEL DE VERIFICACIÓN */}
                    <section className="flex min-h-[100dvh] flex-col justify-between bg-white px-5 py-7 dark:bg-slate-950 sm:px-10 sm:py-10 lg:px-12 xl:px-16 2xl:px-24">

                        {/* Encabezado móvil */}
                        <div className="flex items-center gap-3 lg:invisible">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-950 p-1.5 dark:bg-emerald-800">
                                <img
                                    src="/images/logo_sistema.webp"
                                    alt="Logo GAMV"
                                    className="h-full w-full object-contain"
                                />
                            </div>

                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-400">
                                    Gobierno Autónomo Municipal
                                </p>

                                <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                                    VIACHA
                                </p>
                            </div>
                        </div>

                        {/* Contenido central */}
                        <div className="mx-auto flex w-full max-w-[460px] flex-1 flex-col justify-center py-10">

                            {/* Título */}
                            <div className="mb-9">
                                <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
                                    <Mail className="h-7 w-7" />
                                </div>

                                <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-800 dark:text-emerald-400">
                                    Verificación de cuenta
                                </p>

                                <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white xl:text-4xl">
                                    Verifica tu correo
                                </h2>

                                <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                                    Antes de continuar, confirma tu dirección
                                    de correo electrónico mediante el enlace
                                    que te enviamos. Revisa tu bandeja de entrada
                                    y la carpeta de correo no deseado.
                                </p>
                            </div>

                            {/* Estado de envío */}
                            {verificationSent && (
                                <div
                                    role="status"
                                    className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/30"
                                >
                                    <div className="flex items-start gap-3">
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">
                                            <CheckCircle2 className="h-5 w-5" />
                                        </div>

                                        <div>
                                            <p className="text-sm font-bold text-emerald-900 dark:text-emerald-300">
                                                Enlace enviado correctamente
                                            </p>

                                            <p className="mt-1 text-xs leading-relaxed text-emerald-800 dark:text-emerald-400">
                                                Hemos enviado un nuevo enlace
                                                de verificación a tu dirección
                                                de correo electrónico.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Información */}
                            <div className="mb-6 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
                                <div className="flex items-start gap-3">
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-emerald-800 shadow-sm dark:bg-slate-800 dark:text-emerald-400">
                                        <MailCheck className="h-5 w-5" />
                                    </div>

                                    <div>
                                        <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                                            ¿No recibiste el mensaje?
                                        </p>

                                        <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                                            Puedes solicitar que se envíe
                                            nuevamente el enlace de verificación.
                                            Comprueba también tu carpeta de
                                            correo no deseado.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Reenvío de verificación */}
                            <Form
                                {...send.form()}
                                className="space-y-5"
                            >
                                {({ processing }) => (
                                    <>
                                        <Button
                                            type="submit"
                                            disabled={processing}
                                            className="h-12 w-full rounded-xl bg-emerald-950 text-sm font-bold text-white shadow-lg shadow-emerald-950/10 transition hover:bg-emerald-900 focus-visible:ring-emerald-700/30 disabled:opacity-60 dark:bg-emerald-700 dark:hover:bg-emerald-600"
                                        >
                                            {processing ? (
                                                <>
                                                    <Spinner />
                                                    Enviando enlace...
                                                </>
                                            ) : (
                                                <>
                                                    <RefreshCw className="mr-2 h-4 w-4" />
                                                    Reenviar correo de verificación
                                                </>
                                            )}
                                        </Button>
                                    </>
                                )}
                            </Form>

                            {/* Cerrar sesión */}
                            <div className="mt-8 border-t border-slate-200 pt-6 dark:border-slate-800">
                                <p className="mb-4 text-center text-xs text-slate-500 dark:text-slate-400">
                                    ¿Necesitas ingresar con otra cuenta?
                                </p>

                                <TextLink
                                    href={logout()}
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                                >
                                    Cerrar sesión
                                </TextLink>
                            </div>
                        </div>

                        {/* Pie */}
                        <footer className="mx-auto w-full max-w-[460px] border-t border-slate-200 pt-5 text-center dark:border-slate-800">
                            <div className="flex items-center justify-center gap-2">
                                <ShieldCheck className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />

                                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                                    Verificación segura de cuenta institucional.
                                </p>
                            </div>

                            <p className="mt-3 text-[9px] font-semibold uppercase tracking-[0.16em] text-slate-400 dark:text-slate-600">
                                GAMV · Cementerio General de Viacha
                            </p>
                        </footer>
                    </section>
                </div>
            </main>
        </>
    );
}

VerifyEmail.layout = {
    title: 'Verificación de correo electrónico',
    description: 'Confirma tu dirección de correo electrónico para continuar.',
};
