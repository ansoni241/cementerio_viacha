
import { Form, Head } from '@inertiajs/react';

import { LoaderCircle } from 'lucide-react';

import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

import { login } from '@/routes';
import { email } from '@/routes/password';

import {
    ArrowLeft,
    ArrowRight,
    Building2,
    CheckCircle2,
    KeyRound,
    Mail,
    ShieldCheck,
} from 'lucide-react';

export default function ForgotPassword({
    status,
}: {
    status?: string;
}) {
    return (
        <>
            <Head title="Recuperar contraseña" />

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
                                    Recuperación de cuenta
                                </span>
                            </div>

                            <h1 className="text-4xl font-extrabold leading-[1.2] tracking-tight text-white xl:text-5xl 2xl:text-6xl">
                                Recupera el
                                <span className="block text-emerald-300">
                                    acceso a tu sistema.
                                </span>
                            </h1>

                            <p className="mt-7 max-w-xl text-base leading-8 text-emerald-100/80 xl:text-lg">
                                Te ayudamos a recuperar el acceso a tu cuenta
                                institucional mediante un enlace de
                                restablecimiento enviado a tu correo electrónico.
                            </p>

                            {/* Características */}
                            <div className="mt-12 space-y-5">
                                <div className="flex items-start gap-3">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/10">
                                        <Mail className="h-5 w-5 text-emerald-300" />
                                    </div>

                                    <div>
                                        <p className="text-sm font-bold text-white">
                                            Recuperación por correo
                                        </p>

                                        <p className="mt-1 text-xs leading-relaxed text-emerald-100/60">
                                            Recibe las instrucciones en tu
                                            dirección de correo registrada.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/10">
                                        <ShieldCheck className="h-5 w-5 text-emerald-300" />
                                    </div>

                                    <div>
                                        <p className="text-sm font-bold text-white">
                                            Proceso protegido
                                        </p>

                                        <p className="mt-1 text-xs leading-relaxed text-emerald-100/60">
                                            El enlace permite establecer una
                                            nueva contraseña para tu cuenta.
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

                    {/* PANEL DE RECUPERACIÓN */}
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

                        {/* Formulario centrado */}
                        <div className="mx-auto flex w-full max-w-[460px] flex-1 flex-col justify-center py-10">

                            {/* Título */}
                            <div className="mb-9">
                                <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
                                    <KeyRound className="h-7 w-7" />
                                </div>

                                <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-800 dark:text-emerald-400">
                                    Asistencia de acceso
                                </p>

                                <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white xl:text-4xl">
                                    ¿Olvidaste tu contraseña?
                                </h2>

                                <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                                    Ingresa el correo electrónico asociado a
                                    tu cuenta. Te enviaremos las instrucciones
                                    para establecer una nueva contraseña.
                                </p>
                            </div>

                            {/* Confirmación */}
                            {status && (
                                <div
                                    role="status"
                                    className="mb-6 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/30"
                                >
                                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400" />

                                    <div>
                                        <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-300">
                                            Solicitud procesada
                                        </p>

                                        <p className="mt-1 text-xs leading-relaxed text-emerald-800 dark:text-emerald-400">
                                            {status}
                                        </p>
                                    </div>
                                </div>
                            )}

                            {/* Formulario */}
                            <Form
                                {...email.form()}
                                className="space-y-5"
                            >
                                {({ processing, errors }) => (
                                    <>
                                        <div>
                                            <Label
                                                htmlFor="email"
                                                className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300"
                                            >
                                                Correo electrónico
                                            </Label>

                                            <div className="relative">
                                                <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                                                <Input
                                                    id="email"
                                                    type="email"
                                                    name="email"
                                                    required
                                                    autoComplete="email"
                                                    autoFocus
                                                    placeholder="usuario@viacha.gob.bo"
                                                    className="h-12 rounded-xl border-slate-200 bg-slate-50 pl-11 text-sm transition placeholder:text-slate-400 focus-visible:border-emerald-700 focus-visible:bg-white focus-visible:ring-emerald-700/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus-visible:border-emerald-500 dark:focus-visible:bg-slate-950"
                                                />
                                            </div>

                                            <InputError
                                                message={errors.email}
                                                className="mt-1.5"
                                            />
                                        </div>

                                        {/* Información */}
                                        <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
                                            <div className="flex items-start gap-2.5">
                                                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" />

                                                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                                                    Utiliza el correo electrónico
                                                    registrado en el sistema.
                                                    Revisa también la carpeta
                                                    de correo no deseado.
                                                </p>
                                            </div>
                                        </div>

                                        {/* Botón */}
                                        <Button
                                            type="submit"
                                            className="h-12 w-full rounded-xl bg-emerald-950 text-sm font-bold text-white shadow-lg shadow-emerald-950/10 transition hover:bg-emerald-900 focus-visible:ring-emerald-700/30 disabled:opacity-60 dark:bg-emerald-700 dark:hover:bg-emerald-600"
                                            disabled={processing}
                                            data-test="email-password-reset-link-button"
                                        >
                                            {processing ? (
                                                <>
                                                    <LoaderCircle className="h-4 w-4 animate-spin" />
                                                    Enviando solicitud...
                                                </>
                                            ) : (
                                                <>
                                                    Enviar enlace de recuperación
                                                    <ArrowRight className="ml-2 h-4 w-4" />
                                                </>
                                            )}
                                        </Button>
                                    </>
                                )}
                            </Form>

                            {/* Volver al login */}
                            <div className="mt-8 border-t border-slate-200 pt-6 dark:border-slate-800">
                                <TextLink
                                    href={login()}
                                    className="inline-flex items-center justify-center gap-2 text-sm font-semibold text-emerald-800 transition hover:text-emerald-950 hover:underline dark:text-emerald-400 dark:hover:text-emerald-300"
                                >
                                    <ArrowLeft className="h-4 w-4" />
                                    Volver al inicio de sesión
                                </TextLink>
                            </div>
                        </div>

                        {/* Pie */}
                        <footer className="mx-auto w-full max-w-[460px] border-t border-slate-200 pt-5 text-center dark:border-slate-800">
                            <div className="flex items-center justify-center gap-2">
                                <ShieldCheck className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />

                                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                                    Recuperación segura de cuenta institucional.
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

ForgotPassword.layout = {
    title: 'Recuperar contraseña',
    description: 'Ingresa tu correo electrónico para recibir instrucciones de recuperación.',
};
