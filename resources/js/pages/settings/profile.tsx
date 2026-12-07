import { Head, Link, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    CheckCircle2,
    LockKeyhole,
    Mail,
    ShieldCheck,
    UserRound,
} from 'lucide-react';

import Heading from '@/components/heading';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { edit } from '@/routes/profile';
import { send } from '@/routes/verification';
import type { Auth } from '@/types';

type PageProps = {
    auth: Auth;
};

type ProfileProps = {
    mustVerifyEmail: boolean;
    status?: string;
};

export default function Profile({
    mustVerifyEmail,
    status,
}: ProfileProps) {
    const { auth } = usePage<PageProps>().props;

    const emailNoVerificado =
        mustVerifyEmail && auth.user.email_verified_at === null;

    return (
        <>
            <Head title="Configuración del perfil" />

            <div className="space-y-8">
                <Heading
                    variant="small"
                    title="Perfil personal"
                    description="Consulta la información personal asociada a tu cuenta institucional."
                />

                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    {/* Encabezado */}
                    <div className="flex items-center gap-3 border-b border-slate-200 bg-slate-50/70 px-5 py-4 dark:border-slate-800 dark:bg-slate-900/70">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400">
                            <UserRound className="size-5" />
                        </div>

                        <div>
                            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                Información de la cuenta
                            </h2>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Datos registrados en el sistema
                            </p>
                        </div>
                    </div>

                    {/* Datos personales */}
                    <div className="space-y-6 p-5 sm:p-6">
                        <div className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/50">
                            <LockKeyhole className="mt-0.5 size-4 shrink-0 text-slate-500 dark:text-slate-400" />

                            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                                La información de tu cuenta es administrada
                                institucionalmente. No puedes modificar tu
                                nombre ni tu correo electrónico desde esta
                                sección.
                            </p>
                        </div>

                        {/* Nombre */}
                        <div className="grid gap-2">
                            <Label
                                htmlFor="name"
                                className="text-sm font-medium text-slate-700 dark:text-slate-300"
                            >
                                Nombre completo
                            </Label>

                            <div className="relative">
                                <UserRound className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />

                                <Input
                                    id="name"
                                    value={auth.user.name ?? ''}
                                    readOnly
                                    aria-readonly="true"
                                    className="h-11 rounded-xl border-slate-200 bg-slate-100 pl-10 pr-10 text-slate-600 shadow-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                                />

                                <LockKeyhole className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                            </div>
                        </div>

                        {/* Correo electrónico */}
                        <div className="grid gap-2">
                            <Label
                                htmlFor="email"
                                className="text-sm font-medium text-slate-700 dark:text-slate-300"
                            >
                                Correo electrónico
                            </Label>

                            <div className="relative">
                                <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />

                                <Input
                                    id="email"
                                    type="email"
                                    value={auth.user.email ?? ''}
                                    readOnly
                                    aria-readonly="true"
                                    className="h-11 rounded-xl border-slate-200 bg-slate-100 pl-10 pr-10 text-slate-600 shadow-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                                />

                                <LockKeyhole className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                            </div>

                            {/* Verificación de correo */}
                            {emailNoVerificado ? (
                                <div className="mt-2 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900/60 dark:bg-amber-950/30">
                                    <div className="flex items-start gap-3">
                                        <AlertCircle className="mt-0.5 size-5 shrink-0 text-amber-600 dark:text-amber-400" />

                                        <div className="min-w-0 flex-1">
                                            <p className="text-sm font-semibold text-amber-900 dark:text-amber-300">
                                                Correo electrónico sin verificar
                                            </p>

                                            <p className="mt-1 text-sm leading-relaxed text-amber-800 dark:text-amber-400">
                                                Tu dirección de correo
                                                electrónico todavía no ha sido
                                                verificada.
                                            </p>

                                            <Link
                                                href={send()}
                                                as="button"
                                                className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-amber-900 underline decoration-amber-400 underline-offset-4 hover:text-amber-700 dark:text-amber-300 dark:hover:text-amber-200"
                                            >
                                                <Mail className="size-4" />
                                                Reenviar correo de verificación
                                            </Link>

                                            {status ===
                                                'verification-link-sent' && (
                                                <div className="mt-3 flex items-center gap-2 rounded-lg bg-emerald-100 px-3 py-2 text-sm font-medium text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                                                    <CheckCircle2 className="size-4 shrink-0" />
                                                    Se ha enviado un nuevo
                                                    enlace de verificación.
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="mt-1 flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400">
                                    <ShieldCheck className="size-4" />
                                    <span>
                                        Correo electrónico verificado.
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

Profile.layout = {
    breadcrumbs: [
        {
            title: 'Configuración del perfil',
            href: edit(),
        },
    ],
};
