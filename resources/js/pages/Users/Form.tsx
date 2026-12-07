
import { Link, useForm } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';

import {
    ArrowLeft,
    Eye,
    EyeOff,
    LockKeyhole,
    Save,
    ShieldCheck,
    UserRound,
    Mail,
    Phone,
    BriefcaseBusiness,
    CircleAlert,
} from 'lucide-react';

export interface RoleOption {
    id: number;
    name: string;
}

export interface UsuarioForm {
    id: number;
    name: string;
    apellido: string | null;
    email: string;
    telefono: string | null;
    cargo: string | null;
    estado: string;
    role_id: number | null;
    role: string | null;
    last_login_at: string | null;
}

interface FormProps {
    mode: 'create' | 'edit';
    roles: RoleOption[];
    usuario?: UsuarioForm;
    puedeCambiarRol?: boolean;
}

interface DatosFormulario {
    name: string;
    apellido: string;
    email: string;
    telefono: string;
    cargo: string;
    password: string;
    password_confirmation: string;
    role_id: string;
}

const inputClasses =
    'h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500 dark:disabled:bg-slate-800';

const labelClasses =
    'mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300';

function ErrorMessage({ message }: { message?: string }) {
    if (!message) return null;

    return (
        <p className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
            {message}
        </p>
    );
}

function SeccionTitulo({
    icon: Icon,
    titulo,
    descripcion,
}: {
    icon: typeof UserRound;
    titulo: string;
    descripcion: string;
}) {
    return (
        <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
                <Icon className="h-5 w-5" />
            </div>

            <div>
                <h2 className="font-semibold text-slate-900 dark:text-slate-100">
                    {titulo}
                </h2>

                <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    {descripcion}
                </p>
            </div>
        </div>
    );
}

export default function Form({
    mode,
    roles,
    usuario,
    puedeCambiarRol = true,
}: FormProps) {
    const [mostrarPassword, setMostrarPassword] = useState(false);
    const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false);

    const esEdicion = mode === 'edit';

    const form = useForm<DatosFormulario>({
        name: usuario?.name ?? '',
        apellido: usuario?.apellido ?? '',
        email: usuario?.email ?? '',
        telefono: usuario?.telefono ?? '',
        cargo: usuario?.cargo ?? '',
        password: '',
        password_confirmation: '',
        role_id: usuario?.role_id ? String(usuario.role_id) : '',
    });

    // Conservar el rol actual aunque no esté disponible para nuevas asignaciones.
    // Esto permite editar los datos de un Administrador sin cambiar su rol.
    const opcionesRoles = [...roles];

    if (
        esEdicion &&
        usuario?.role_id &&
        usuario.role &&
        !opcionesRoles.some((role) => role.id === usuario.role_id)
    ) {
        opcionesRoles.unshift({
            id: usuario.role_id,
            name: usuario.role,
        });
    }

    const enviarFormulario = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!form.data.role_id) {
            return;
        }

        if (esEdicion && usuario) {
            form.put(`/usuarios/${usuario.id}`, {
                preserveScroll: true,
            });
        } else {
            form.post('/usuarios', {
                preserveScroll: true,
            });
        }
    };

    const mostrarError = (campo: keyof DatosFormulario) => {
        return form.errors[campo];
    };

    const puedeEnviar =
        !form.processing &&
        opcionesRoles.length > 0 &&
        Boolean(form.data.role_id);

    return (
        <form onSubmit={enviarFormulario} className="space-y-6">
            {/* Datos personales */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:p-6">
                <SeccionTitulo
                    icon={UserRound}
                    titulo="Información personal"
                    descripcion="Datos de identificación y contacto del usuario institucional."
                />

                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                    <div>
                        <label htmlFor="name" className={labelClasses}>
                            Nombre(s) <span className="text-red-500">*</span>
                        </label>

                        <input
                            id="name"
                            type="text"
                            value={form.data.name}
                            onChange={(event) =>
                                form.setData('name', event.target.value)
                            }
                            className={inputClasses}
                            placeholder="Ingrese el nombre"
                            autoComplete="given-name"
                            maxLength={255}
                            required
                        />

                        <ErrorMessage message={mostrarError('name')} />
                    </div>

                    <div>
                        <label htmlFor="apellido" className={labelClasses}>
                            Apellido(s)
                        </label>

                        <input
                            id="apellido"
                            type="text"
                            value={form.data.apellido}
                            onChange={(event) =>
                                form.setData('apellido', event.target.value)
                            }
                            className={inputClasses}
                            placeholder="Ingrese los apellidos"
                            autoComplete="family-name"
                            maxLength={100}
                        />

                        <ErrorMessage message={mostrarError('apellido')} />
                    </div>

                    <div>
                        <label htmlFor="email" className={labelClasses}>
                            Correo electrónico{' '}
                            <span className="text-red-500">*</span>
                        </label>

                        <div className="relative">
                            <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                            <input
                                id="email"
                                type="email"
                                value={form.data.email}
                                onChange={(event) =>
                                    form.setData('email', event.target.value)
                                }
                                className={`${inputClasses} pl-10`}
                                placeholder="usuario@viacha.gob.bo"
                                autoComplete="email"
                                maxLength={255}
                                required
                            />
                        </div>

                        <ErrorMessage message={mostrarError('email')} />
                    </div>

                    <div>
                        <label htmlFor="telefono" className={labelClasses}>
                            Teléfono
                        </label>

                        <div className="relative">
                            <Phone className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                            <input
                                id="telefono"
                                type="text"
                                value={form.data.telefono}
                                onChange={(event) =>
                                    form.setData('telefono', event.target.value)
                                }
                                className={`${inputClasses} pl-10`}
                                placeholder="Número de contacto"
                                autoComplete="tel"
                                maxLength={30}
                            />
                        </div>

                        <ErrorMessage message={mostrarError('telefono')} />
                    </div>

                    <div className="sm:col-span-2">
                        <label htmlFor="cargo" className={labelClasses}>
                            Cargo institucional
                        </label>

                        <div className="relative">
                            <BriefcaseBusiness className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                            <input
                                id="cargo"
                                type="text"
                                value={form.data.cargo}
                                onChange={(event) =>
                                    form.setData('cargo', event.target.value)
                                }
                                className={`${inputClasses} pl-10`}
                                placeholder="Ej. Responsable de recaudaciones"
                                maxLength={120}
                            />
                        </div>

                        <ErrorMessage message={mostrarError('cargo')} />
                    </div>
                </div>
            </section>

            {/* Rol y permisos */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:p-6">
                <SeccionTitulo
                    icon={ShieldCheck}
                    titulo="Asignación de rol"
                    descripcion="Seleccione el rol que determinará los permisos del usuario dentro del sistema."
                />

                <div className="mt-6">
                    <label htmlFor="role_id" className={labelClasses}>
                        Rol del usuario{' '}
                        <span className="text-red-500">*</span>
                    </label>

                    <select
                        id="role_id"
                        value={form.data.role_id}
                        onChange={(event) =>
                            form.setData('role_id', event.target.value)
                        }
                        disabled={esEdicion && !puedeCambiarRol}
                        className={inputClasses}
                        required
                    >
                        <option value="">Seleccione un rol</option>

                        {opcionesRoles.map((role) => (
                            <option key={role.id} value={role.id}>
                                {role.name}
                            </option>
                        ))}
                    </select>

                    <ErrorMessage message={mostrarError('role_id')} />

                    {esEdicion && !puedeCambiarRol && (
                        <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 dark:border-amber-900/60 dark:bg-amber-950/20">
                            <LockKeyhole className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" />

                            <p className="text-xs leading-relaxed text-amber-900 dark:text-amber-300">
                                La asignación de este rol está protegida.
                                Puedes actualizar los datos personales del
                                usuario, pero no modificar su rol.
                            </p>
                        </div>
                    )}

                    {opcionesRoles.length === 0 && (
                        <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 dark:border-amber-900/60 dark:bg-amber-950/20">
                            <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" />

                            <p className="text-xs leading-relaxed text-amber-900 dark:text-amber-300">
                                No hay roles disponibles para asignar.
                                Primero debe existir un rol habilitado para
                                este usuario.
                            </p>
                        </div>
                    )}

                    <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                        Los permisos se determinan automáticamente según el
                        rol seleccionado. La cuenta Developer está reservada
                        exclusivamente para el sistema.
                    </p>
                </div>
            </section>

            {/* Credenciales */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:p-6">
                <SeccionTitulo
                    icon={LockKeyhole}
                    titulo="Credenciales de acceso"
                    descripcion={
                        esEdicion
                            ? 'Actualice la contraseña solamente cuando sea necesario.'
                            : 'Configure la contraseña inicial para el acceso al sistema.'
                    }
                />

                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                    <div>
                        <label htmlFor="password" className={labelClasses}>
                            {esEdicion ? 'Nueva contraseña' : 'Contraseña'}{' '}
                            {!esEdicion && (
                                <span className="text-red-500">*</span>
                            )}
                        </label>

                        <div className="relative">
                            <input
                                id="password"
                                type={mostrarPassword ? 'text' : 'password'}
                                value={form.data.password}
                                onChange={(event) =>
                                    form.setData('password', event.target.value)
                                }
                                className={`${inputClasses} pr-11`}
                                placeholder={
                                    esEdicion
                                        ? 'Dejar vacío para conservarla'
                                        : 'Ingrese una contraseña segura'
                                }
                                autoComplete="new-password"
                                required={!esEdicion}
                            />

                            <button
                                type="button"
                                onClick={() =>
                                    setMostrarPassword(!mostrarPassword)
                                }
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-emerald-700 dark:hover:text-emerald-400"
                                aria-label={
                                    mostrarPassword
                                        ? 'Ocultar contraseña'
                                        : 'Mostrar contraseña'
                                }
                            >
                                {mostrarPassword ? (
                                    <EyeOff className="h-4 w-4" />
                                ) : (
                                    <Eye className="h-4 w-4" />
                                )}
                            </button>
                        </div>

                        <ErrorMessage message={mostrarError('password')} />

                        {!esEdicion && (
                            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                                Debe cumplir los requisitos de seguridad
                                configurados en Laravel.
                            </p>
                        )}
                    </div>

                    <div>
                        <label
                            htmlFor="password_confirmation"
                            className={labelClasses}
                        >
                            Confirmar contraseña
                            {!esEdicion && (
                                <span className="text-red-500"> *</span>
                            )}
                        </label>

                        <div className="relative">
                            <input
                                id="password_confirmation"
                                type={
                                    mostrarConfirmacion ? 'text' : 'password'
                                }
                                value={form.data.password_confirmation}
                                onChange={(event) =>
                                    form.setData(
                                        'password_confirmation',
                                        event.target.value,
                                    )
                                }
                                className={`${inputClasses} pr-11`}
                                placeholder="Repita la contraseña"
                                autoComplete="new-password"
                                required={
                                    !esEdicion ||
                                    Boolean(form.data.password)
                                }
                            />

                            <button
                                type="button"
                                onClick={() =>
                                    setMostrarConfirmacion(
                                        !mostrarConfirmacion,
                                    )
                                }
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-emerald-700 dark:hover:text-emerald-400"
                                aria-label={
                                    mostrarConfirmacion
                                        ? 'Ocultar confirmación'
                                        : 'Mostrar confirmación'
                                }
                            >
                                {mostrarConfirmacion ? (
                                    <EyeOff className="h-4 w-4" />
                                ) : (
                                    <Eye className="h-4 w-4" />
                                )}
                            </button>
                        </div>

                        <ErrorMessage
                            message={mostrarError('password_confirmation')}
                        />
                    </div>
                </div>

                {esEdicion && (
                    <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-950/50">
                        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                            Si no deseas cambiar la contraseña, deja ambos
                            campos vacíos. La contraseña actual se conservará.
                        </p>
                    </div>
                )}
            </section>

            {/* Errores */}
            {form.hasErrors && (
                <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-900/60 dark:bg-red-950/20"
                >
                    <div className="flex items-start gap-3">
                        <CircleAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-400" />

                        <div>
                            <p className="text-sm font-semibold text-red-800 dark:text-red-300">
                                No se pudo guardar la información
                            </p>

                            <p className="mt-1 text-xs leading-relaxed text-red-700 dark:text-red-400">
                                Revisa los campos señalados y vuelve a
                                intentarlo.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Acciones */}
            <div className="flex flex-col-reverse justify-between gap-3 sm:flex-row sm:items-center">
                <Link
                    href="/usuarios"
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Cancelar
                </Link>

                <button
                    type="submit"
                    disabled={!puedeEnviar}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-emerald-900 px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-700/30 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-700 dark:hover:bg-emerald-600"
                >
                    <Save className="h-4 w-4" />

                    {form.processing
                        ? 'Guardando...'
                        : esEdicion
                          ? 'Guardar cambios'
                          : 'Crear usuario'}
                </button>
            </div>
        </form>
    );
}
