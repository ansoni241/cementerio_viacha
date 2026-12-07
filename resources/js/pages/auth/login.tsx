
import { Form, Head } from '@inertiajs/react';

import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import PasskeyVerify from '@/components/passkey-verify';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';

import { store } from '@/routes/login';
import { request } from '@/routes/password';

import {
    ArrowRight,
    Building2,
    CheckCircle2,
    LockKeyhole,
    Mail,
    ShieldCheck,
} from 'lucide-react';

type Props = {
    status?: string;
    canResetPassword: boolean;
};

export default function Login({ status, canResetPassword }: Props) {
    return (
        <>
            <Head title="Acceso al sistema" />

            <main className="fixed inset-0 z-[100] min-h-[100dvh] w-screen overflow-y-auto bg-white text-slate-900 dark:bg-slate-950">
                <div className="grid min-h-[100dvh] lg:grid-cols-[1.1fr_0.9fr] xl:grid-cols-[1.15fr_0.85fr]">

                    {/* PANEL INSTITUCIONAL */}
                    <section className="relative hidden min-h-screen overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-900 to-slate-950 px-10 py-10 text-white lg:flex lg:flex-col lg:justify-between xl:px-16 2xl:px-24">

                        {/* Decoración de fondo */}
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
                                    Plataforma institucional
                                </span>
                            </div>

                            <h1 className="text-4xl font-extrabold leading-[1.2] tracking-tight text-white xl:text-5xl 2xl:text-6xl">
                                Una gestión
                                <span className="block text-emerald-300">
                                    organizada,
                                </span>
                                segura y digital.
                            </h1>

                            <p className="mt-7 max-w-xl text-base leading-8 text-emerald-100/80 xl:text-lg">
                                Accede a las herramientas institucionales
                                para administrar la información, los servicios
                                y los procesos del Cementerio General de Viacha.
                            </p>

                            {/* Características */}
                            <div className="mt-12 grid gap-5 sm:grid-cols-2">
                                <div className="flex items-start gap-3">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/10">
                                        <ShieldCheck className="h-5 w-5 text-emerald-300" />
                                    </div>

                                    <div>
                                        <p className="text-sm font-bold text-white">
                                            Acceso institucional
                                        </p>

                                        <p className="mt-1 text-xs leading-relaxed text-emerald-100/60">
                                            Cuentas y permisos administrados.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/10">
                                        <LockKeyhole className="h-5 w-5 text-emerald-300" />
                                    </div>

                                    <div>
                                        <p className="text-sm font-bold text-white">
                                            Protección de cuentas
                                        </p>

                                        <p className="mt-1 text-xs leading-relaxed text-emerald-100/60">
                                            Autenticación y control de acceso.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Pie del panel */}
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

                    {/* PANEL DE AUTENTICACIÓN */}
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
                                    <Building2 className="h-7 w-7" />
                                </div>

                                <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-800 dark:text-emerald-400">
                                    Bienvenido
                                </p>

                                <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white xl:text-4xl">
                                    Iniciar sesión
                                </h2>

                                <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                                    Ingresa tus credenciales institucionales
                                    para acceder a la plataforma.
                                </p>
                            </div>

                            {/* Mensaje de estado */}
                            {status && (
                                <div
                                    role="status"
                                    className="mb-5 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/30"
                                >
                                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400" />

                                    <p className="text-sm font-medium text-emerald-800 dark:text-emerald-300">
                                        {status}
                                    </p>
                                </div>
                            )}

                            {/* Autenticación mediante passkey */}
                            <div className="mb-6">
                                <PasskeyVerify />
                            </div>

                            {/* Separador */}
                            <div className="mb-6 flex items-center gap-4">
                                <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />

                                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                                    O ingresa con tu cuenta
                                </span>

                                <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
                            </div>

                            {/* Formulario */}
                            <Form
                                {...store.form()}
                                resetOnSuccess={['password']}
                                className="space-y-5"
                            >
                                {({ processing, errors }) => (
                                    <>
                                        {/* Correo */}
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
                                                    autoFocus
                                                    tabIndex={1}
                                                    autoComplete="username"
                                                    placeholder="usuario@viacha.gob.bo"
                                                    className="h-12 rounded-xl border-slate-200 bg-slate-50 pl-11 text-sm transition focus-visible:border-emerald-700 focus-visible:bg-white focus-visible:ring-emerald-700/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus-visible:border-emerald-500 dark:focus-visible:bg-slate-950"
                                                />
                                            </div>

                                            <InputError
                                                message={errors.email}
                                                className="mt-1.5"
                                            />
                                        </div>

                                        {/* Contraseña */}
                                        <div>
                                            <div className="mb-2 flex items-center justify-between gap-3">
                                                <Label
                                                    htmlFor="password"
                                                    className="text-sm font-semibold text-slate-700 dark:text-slate-300"
                                                >
                                                    Contraseña
                                                </Label>

                                                {canResetPassword && (
                                                    <TextLink
                                                        href={request()}
                                                        className="text-xs font-semibold text-emerald-800 transition hover:text-emerald-950 hover:underline dark:text-emerald-400 dark:hover:text-emerald-300"
                                                        tabIndex={5}
                                                    >
                                                        ¿Olvidaste tu contraseña?
                                                    </TextLink>
                                                )}
                                            </div>

                                            <div className="relative">
                                                <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-slate-400" />

                                                <PasswordInput
                                                    id="password"
                                                    name="password"
                                                    required
                                                    tabIndex={2}
                                                    autoComplete="current-password"
                                                    placeholder="Ingresa tu contraseña"
                                                    className="h-12 rounded-xl border-slate-200 bg-slate-50 pl-11 text-sm transition focus-visible:border-emerald-700 focus-visible:bg-white focus-visible:ring-emerald-700/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus-visible:border-emerald-500 dark:focus-visible:bg-slate-950"
                                                />
                                            </div>

                                            <InputError
                                                message={errors.password}
                                                className="mt-1.5"
                                            />
                                        </div>

                                        {/* Recordar sesión */}
                                        <div className="flex items-center justify-between gap-3 pt-1">
                                            <div className="flex items-center gap-2.5">
                                                <Checkbox
                                                    id="remember"
                                                    name="remember"
                                                    tabIndex={3}
                                                    className="border-slate-300 data-[state=checked]:border-emerald-800 data-[state=checked]:bg-emerald-800 dark:border-slate-600 dark:data-[state=checked]:border-emerald-600 dark:data-[state=checked]:bg-emerald-700"
                                                />

                                                <Label
                                                    htmlFor="remember"
                                                    className="cursor-pointer text-xs font-medium text-slate-600 dark:text-slate-400"
                                                >
                                                    Recordar mi sesión
                                                </Label>
                                            </div>

                                            <div className="flex items-center gap-1.5 text-[10px] font-semibold text-emerald-800 dark:text-emerald-400">
                                                <ShieldCheck className="h-4 w-4" />
                                                Acceso seguro
                                            </div>
                                        </div>

                                        {/* Acceso */}
                                        <Button
                                            type="submit"
                                            className="mt-3 h-12 w-full rounded-xl bg-emerald-950 text-sm font-bold text-white shadow-lg shadow-emerald-950/10 transition hover:bg-emerald-900 focus-visible:ring-emerald-700/30 disabled:opacity-60 dark:bg-emerald-700 dark:hover:bg-emerald-600"
                                            tabIndex={4}
                                            disabled={processing}
                                            data-test="login-button"
                                        >
                                            {processing ? (
                                                <>
                                                    <Spinner />
                                                    Verificando acceso...
                                                </>
                                            ) : (
                                                <>
                                                    Iniciar sesión
                                                    <ArrowRight className="ml-2 h-4 w-4" />
                                                </>
                                            )}
                                        </Button>
                                    </>
                                )}
                            </Form>
                        </div>

                        {/* Pie del formulario */}
                        <footer className="mx-auto w-full max-w-[460px] border-t border-slate-200 pt-5 text-center dark:border-slate-800">
                            <div className="flex items-center justify-center gap-2">
                                <ShieldCheck className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />

                                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                                    Plataforma de acceso exclusivo para usuarios autorizados.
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

Login.layout = {
    title: 'Acceso al sistema',
    description: 'Ingresa tus credenciales institucionales para continuar.',
};
