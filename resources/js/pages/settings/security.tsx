import { Form, Head } from '@inertiajs/react';
import { useRef } from 'react';
import {
    Fingerprint,
    KeyRound,
    LockKeyhole,
    ShieldCheck,
} from 'lucide-react';

import SecurityController from '@/actions/App/Http/Controllers/Settings/SecurityController';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { edit } from '@/routes/security';
import type { Props as ManagePasskeysProps } from '@/components/manage-passkeys';
import ManagePasskeys from '@/components/manage-passkeys';
import type { Props as ManageTwoFactorProps } from '@/components/manage-two-factor';
import ManageTwoFactor from '@/components/manage-two-factor';

type Props = {
    passwordRules: string;
} & ManagePasskeysProps &
    ManageTwoFactorProps;

export default function Security(props: Props) {
    const passwordInput = useRef<HTMLInputElement>(null);
    const currentPasswordInput = useRef<HTMLInputElement>(null);

    return (
        <>
            <Head title="Configuración de seguridad" />

            <div className="space-y-8">
                {/* Encabezado */}
                <Heading
                    variant="small"
                    title="Seguridad de la cuenta"
                    description="Administra tu contraseña y los métodos de autenticación para proteger el acceso a tu cuenta."
                />

                {/* Cambio de contraseña */}
                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex items-center gap-3 border-b border-slate-200 bg-slate-50/70 px-5 py-4 dark:border-slate-800 dark:bg-slate-900/70">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400">
                            <KeyRound className="size-5" />
                        </div>

                        <div className="min-w-0">
                            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                Cambiar contraseña
                            </h2>

                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Actualiza tu contraseña de acceso al sistema.
                            </p>
                        </div>
                    </div>

                    <div className="p-5 sm:p-6">
                        <div className="mb-6 flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/50">
                            <LockKeyhole className="mt-0.5 size-5 shrink-0 text-emerald-700 dark:text-emerald-400" />

                            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                                Utiliza una contraseña segura que sea difícil
                                de adivinar. Evita compartirla con otras
                                personas y no reutilices contraseñas de otros
                                servicios.
                            </p>
                        </div>

                        <Form
                            {...SecurityController.update.form()}
                            options={{
                                preserveScroll: true,
                            }}
                            resetOnError={[
                                'password',
                                'password_confirmation',
                                'current_password',
                            ]}
                            resetOnSuccess
                            onError={(errors) => {
                                if (errors.password) {
                                    passwordInput.current?.focus();
                                }

                                if (errors.current_password) {
                                    currentPasswordInput.current?.focus();
                                }
                            }}
                            className="space-y-5"
                        >
                            {({ errors, processing }) => (
                                <>
                                    {/* Contraseña actual */}
                                    <div className="grid gap-2">
                                        <Label
                                            htmlFor="current_password"
                                            className="text-sm font-medium text-slate-700 dark:text-slate-300"
                                        >
                                            Contraseña actual
                                        </Label>

                                        <PasswordInput
                                            id="current_password"
                                            ref={currentPasswordInput}
                                            name="current_password"
                                            className="h-11 w-full rounded-xl border-slate-300 dark:border-slate-700 dark:bg-slate-950"
                                            autoComplete="current-password"
                                            placeholder="Ingresa tu contraseña actual"
                                        />

                                        <InputError
                                            message={errors.current_password}
                                        />
                                    </div>

                                    {/* Nueva contraseña */}
                                    <div className="grid gap-2">
                                        <Label
                                            htmlFor="password"
                                            className="text-sm font-medium text-slate-700 dark:text-slate-300"
                                        >
                                            Nueva contraseña
                                        </Label>

                                        <PasswordInput
                                            id="password"
                                            ref={passwordInput}
                                            name="password"
                                            className="h-11 w-full rounded-xl border-slate-300 dark:border-slate-700 dark:bg-slate-950"
                                            autoComplete="new-password"
                                            placeholder="Ingresa una nueva contraseña"
                                            passwordrules={props.passwordRules}
                                        />

                                        <InputError
                                            message={errors.password}
                                        />
                                    </div>

                                    {/* Confirmar contraseña */}
                                    <div className="grid gap-2">
                                        <Label
                                            htmlFor="password_confirmation"
                                            className="text-sm font-medium text-slate-700 dark:text-slate-300"
                                        >
                                            Confirmar nueva contraseña
                                        </Label>

                                        <PasswordInput
                                            id="password_confirmation"
                                            name="password_confirmation"
                                            className="h-11 w-full rounded-xl border-slate-300 dark:border-slate-700 dark:bg-slate-950"
                                            autoComplete="new-password"
                                            placeholder="Vuelve a ingresar la nueva contraseña"
                                            passwordrules={props.passwordRules}
                                        />

                                        <InputError
                                            message={errors.password_confirmation}
                                        />
                                    </div>

                                    {/* Guardar */}
                                    <div className="flex flex-col gap-3 border-t border-slate-200 pt-5 dark:border-slate-800 sm:flex-row sm:items-center">
                                        <Button
                                            type="submit"
                                            disabled={processing}
                                            data-test="update-password-button"
                                            className="h-10 gap-2 rounded-xl bg-emerald-800 px-5 text-white hover:bg-emerald-900 dark:bg-emerald-700 dark:hover:bg-emerald-600"
                                        >
                                            <ShieldCheck className="size-4" />
                                            {processing
                                                ? 'Actualizando contraseña...'
                                                : 'Actualizar contraseña'}
                                        </Button>
                                    </div>
                                </>
                            )}
                        </Form>
                    </div>
                </section>

                {/* Autenticación en dos pasos */}
                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex items-center gap-3 border-b border-slate-200 bg-slate-50/70 px-5 py-4 dark:border-slate-800 dark:bg-slate-900/70">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400">
                            <ShieldCheck className="size-5" />
                        </div>

                        <div className="min-w-0">
                            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                Autenticación en dos pasos
                            </h2>

                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Refuerza la protección de tu cuenta durante el
                                inicio de sesión.
                            </p>
                        </div>
                    </div>

                    <div className="p-5 sm:p-6">
                        <ManageTwoFactor
                            canManageTwoFactor={props.canManageTwoFactor}
                            requiresConfirmation={props.requiresConfirmation}
                            twoFactorEnabled={props.twoFactorEnabled}
                        />
                    </div>
                </section>

                {/* Llaves de acceso */}
                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex items-center gap-3 border-b border-slate-200 bg-slate-50/70 px-5 py-4 dark:border-slate-800 dark:bg-slate-900/70">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400">
                            <Fingerprint className="size-5" />
                        </div>

                        <div className="min-w-0">
                            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                Llaves de acceso
                            </h2>

                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Administra los métodos de autenticación
                                mediante Passkeys.
                            </p>
                        </div>
                    </div>

                    <div className="p-5 sm:p-6">
                        <ManagePasskeys
                            canManagePasskeys={props.canManagePasskeys}
                            passkeys={props.passkeys}
                        />
                    </div>
                </section>
            </div>
        </>
    );
}

Security.layout = {
    breadcrumbs: [
        {
            title: 'Configuración de seguridad',
            href: edit(),
        },
    ],
};
