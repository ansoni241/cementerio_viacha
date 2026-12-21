
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { useState, type FormEvent } from 'react';

import {
    Search,
    Users,
    UserPlus,
    UserCheck,
    UserX,
    ShieldCheck,
    ShieldAlert,
    Pencil,
    Trash2,
    LockKeyhole,
    UnlockKeyhole,
    RefreshCw,
    ArrowLeft,
    ArrowRight,
    CircleAlert,
    Clock3,
    Mail,
    Phone,
    BriefcaseBusiness,
    X,
    SlidersHorizontal,
    KeyRound,
} from 'lucide-react';

import type { LucideIcon } from 'lucide-react';

interface Usuario {
    id: number;
    name: string;
    apellido: string | null;
    nombre_completo: string;
    email: string;
    telefono: string | null;
    cargo: string | null;
    estado: 'activo' | 'inactivo' | 'bloqueado';
    last_login_at: string | null;
    roles: string[];
    es_developer: boolean;
    es_administrador: boolean;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface Paginator<T> {
    data: T[];
    links: PaginationLink[];
    current_page: number;
    last_page: number;
    total: number;
    from: number | null;
    to: number | null;
}

interface Permisos {
    crear: boolean;
    editar: boolean;
    eliminar: boolean;
    cambiar_estado: boolean;
    es_developer: boolean;
}

interface Props {
    usuarios: Paginator<Usuario>;
    roles: string[];
    estadisticas: {
        total: number;
        activos: number;
        inactivos: number;
        bloqueados: number;
    };
    filtros: {
        buscar?: string;
        estado?: string;
        rol?: string;
    };
    permisos: Permisos;
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Administración',
        href: '#',
    },
    {
        title: 'Usuarios',
        href: '/usuarios',
    },
];

const estados = [
    { value: 'activo', label: 'Activo' },
    { value: 'inactivo', label: 'Inactivo' },
    { value: 'bloqueado', label: 'Bloqueado' },
];

const estadoEstilos: Record<string, string> = {
    activo:
        'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300',
    inactivo:
        'border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
    bloqueado:
        'border-red-200 bg-red-50 text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300',
};

const estadoEtiquetas: Record<string, string> = {
    activo: 'Activo',
    inactivo: 'Inactivo',
    bloqueado: 'Bloqueado',
};

const fechaHora = (valor: string | null) => {
    if (!valor) return 'Sin registros';

    const fechaLocal = new Date(valor.replace(' ', 'T'));

    if (Number.isNaN(fechaLocal.getTime())) return valor;

    return fechaLocal.toLocaleString('es-BO', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
    });
};

function EstadoBadge({ estado }: { estado: string }) {
    return (
        <span
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${estadoEstilos[estado] ??
                'border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
        >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {estadoEtiquetas[estado] ?? estado}
        </span>
    );
}

function Indicador({
    titulo,
    valor,
    descripcion,
    icon: Icon,
    variante,
}: {
    titulo: string;
    valor: number;
    descripcion: string;
    icon: LucideIcon;
    variante: 'slate' | 'emerald' | 'amber' | 'red';
}) {
    const estilos = {
        slate: {
            borde: 'border-slate-200 dark:border-slate-800',
            icono: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
            numero: 'text-slate-950 dark:text-slate-100',
        },
        emerald: {
            borde: 'border-emerald-200 dark:border-emerald-900/60',
            icono: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
            numero: 'text-emerald-900 dark:text-emerald-300',
        },
        amber: {
            borde: 'border-amber-200 dark:border-amber-900/60',
            icono: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
            numero: 'text-amber-900 dark:text-amber-300',
        },
        red: {
            borde: 'border-red-200 dark:border-red-900/60',
            icono: 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300',
            numero: 'text-red-900 dark:text-red-300',
        },
    };

    return (
        <div
            className={`rounded-2xl border bg-white p-5 shadow-sm dark:bg-slate-900 ${estilos[variante].borde}`}
        >
            <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                        {titulo}
                    </p>

                    <p
                        className={`mt-2 text-3xl font-bold tabular-nums ${estilos[variante].numero}`}
                    >
                        {valor.toLocaleString('es-BO')}
                    </p>
                </div>

                <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${estilos[variante].icono}`}
                >
                    <Icon className="h-6 w-6" />
                </div>
            </div>

            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                {descripcion}
            </p>
        </div>
    );
}

function Paginacion<T>({ data }: { data: Paginator<T> }) {
    if (data.last_page <= 1) return null;

    return (
        <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-500 dark:text-slate-400">
                Mostrando{' '}
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {data.from ?? 0}
                </span>{' '}
                a{' '}
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {data.to ?? 0}
                </span>{' '}
                de{' '}
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {data.total}
                </span>{' '}
                usuarios
            </p>

            <nav
                aria-label="Paginación de usuarios"
                className="flex flex-wrap items-center gap-1"
            >
                {data.links.map((link, index) => {
                    const anterior = index === 0;
                    const siguiente = index === data.links.length - 1;

                    const etiqueta = link.label
                        .replace(/<[^>]*>/g, '')
                        .replace(/&laquo;/g, '«')
                        .replace(/&raquo;/g, '»');

                    const contenido = anterior ? (
                        <ArrowLeft className="h-4 w-4" />
                    ) : siguiente ? (
                        <ArrowRight className="h-4 w-4" />
                    ) : (
                        etiqueta
                    );

                    const clases = `inline-flex h-9 min-w-9 items-center justify-center rounded-lg border px-3 text-sm font-medium transition ${link.active
                        ? 'border-emerald-900 bg-emerald-900 text-white dark:border-emerald-700 dark:bg-emerald-700'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-emerald-800 dark:hover:bg-emerald-950/40 dark:hover:text-emerald-300'
                        }`;

                    return link.url ? (
                        <Link
                            key={`${index}-${link.label}`}
                            href={link.url}
                            preserveScroll
                            className={clases}
                            aria-current={link.active ? 'page' : undefined}
                        >
                            {contenido}
                        </Link>
                    ) : (
                        <span
                            key={`${index}-${link.label}`}
                            className="inline-flex h-9 min-w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-300 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-600"
                        >
                            {contenido}
                        </span>
                    );
                })}
            </nav>
        </div>
    );
}

function Accion({
    icon: Icon,
    titulo,
    onClick,
    variante = 'normal',
}: {
    icon: LucideIcon;
    titulo: string;
    onClick: () => void;
    variante?: 'normal' | 'danger';
}) {
    const clases =
        variante === 'danger'
            ? 'border-red-200 text-red-700 hover:bg-red-50 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/40'
            : 'border-slate-200 text-slate-600 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-900 dark:border-slate-700 dark:text-slate-300 dark:hover:border-emerald-800 dark:hover:bg-emerald-950/40 dark:hover:text-emerald-300';

    return (
        <button
            type="button"
            title={titulo}
            aria-label={titulo}
            onClick={onClick}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition ${clases}`}
        >
            <Icon className="h-4 w-4" />
        </button>
    );
}

function EstadoVacio({
    buscar,
    icon: Icon,
}: {
    buscar: boolean;
    icon: LucideIcon;
}) {
    return (
        <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                <Icon className="h-7 w-7" />
            </div>

            <p className="mt-4 text-sm font-semibold text-slate-800 dark:text-slate-200">
                {buscar
                    ? 'No se encontraron usuarios'
                    : 'Todavía no hay usuarios registrados'}
            </p>

            <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {buscar
                    ? 'Prueba con otro término o modifica los filtros de búsqueda.'
                    : 'Los usuarios creados desde el módulo de administración aparecerán en este listado.'}
            </p>
        </div>
    );
}

export default function Index({
    usuarios,
    roles,
    estadisticas,
    filtros,
    permisos,
}: Props) {
    const [buscar, setBuscar] = useState(filtros.buscar ?? '');
    const [estado, setEstado] = useState(filtros.estado ?? '');
    const [rol, setRol] = useState(filtros.rol ?? '');

    const cuentaProtegida = (usuario: Usuario): boolean => {
        return (
            usuario.es_developer ||
            (usuario.es_administrador && !permisos.es_developer)
        );
    };

    const hayFiltros = Boolean(
        filtros.buscar || filtros.estado || filtros.rol,
    );

    const buscarUsuarios = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        router.get(
            '/usuarios',
            {
                buscar: buscar.trim(),
                estado,
                rol,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const limpiarFiltros = () => {
        setBuscar('');
        setEstado('');
        setRol('');

        router.get(
            '/usuarios',
            {},
            {
                preserveState: false,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const cambiarEstado = (
        usuario: Usuario,
        nuevoEstado: 'activo' | 'inactivo' | 'bloqueado',
    ) => {
        if (cuentaProtegida(usuario)) return;

        let motivo = '';

        if (nuevoEstado === 'bloqueado') {
            const respuesta = window.prompt(
                `Indique el motivo del bloqueo de la cuenta de ${usuario.nombre_completo}:`,
            );

            if (respuesta === null) return;

            motivo = respuesta.trim();

            if (!motivo) {
                window.alert('Debe indicar un motivo para bloquear la cuenta.');
                return;
            }
        }

        const mensajes = {
            activo: `¿Desea habilitar el acceso al sistema para ${usuario.nombre_completo}?`,
            inactivo: `¿Desea desactivar el acceso al sistema para ${usuario.nombre_completo}?`,
            bloqueado: `¿Confirma el bloqueo de la cuenta de ${usuario.nombre_completo}?`,
        };

        if (!window.confirm(mensajes[nuevoEstado])) return;

        router.patch(
            `/usuarios/${usuario.id}/estado`,
            {
                estado: nuevoEstado,
                ...(nuevoEstado === 'bloqueado'
                    ? { motivo_bloqueo: motivo }
                    : {}),
            },
            {
                preserveScroll: true,
            },
        );
    };

    const eliminarUsuario = (usuario: Usuario) => {
        if (cuentaProtegida(usuario)) return;

        if (
            !window.confirm(
                `¿Está seguro de eliminar al usuario ${usuario.nombre_completo}? Esta acción no se podrá deshacer. Si tiene registros asociados, deberá desactivar su cuenta.`,
            )
        ) {
            return;
        }

        router.delete(`/usuarios/${usuario.id}`, {
            preserveScroll: true,
        });
    };

    return (
        <>
            <Head title="Administración de usuarios" />

            <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6 p-4 md:p-6">
                {/* Encabezado */}
                <section className="overflow-hidden rounded-2xl border border-emerald-900/20 bg-white shadow-sm dark:border-emerald-900/50 dark:bg-slate-900">
                    <div className="flex flex-col justify-between gap-5 bg-emerald-950 p-5 text-white sm:flex-row sm:items-center sm:p-6">
                        <div className="flex min-w-0 items-start gap-4">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10">
                                <Users className="h-6 w-6 text-emerald-100" />
                            </div>

                            <div className="min-w-0">
                                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-200">
                                    Gobierno Autónomo Municipal de Viacha
                                </p>

                                <h1 className="mt-1 text-xl font-bold tracking-tight sm:text-2xl">
                                    Administración de usuarios
                                </h1>

                                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-emerald-100/80">
                                    Gestión de cuentas, asignación de roles y control de acceso al sistema institucional.
                                </p>
                            </div>
                        </div>

                        {permisos.crear && (
                            <Link
                                href="/usuarios/create"
                                className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-emerald-950 shadow-sm transition hover:bg-emerald-50"
                            >
                                <UserPlus className="h-4 w-4" />
                                Nuevo usuario
                            </Link>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-slate-200 bg-slate-50 px-5 py-3 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
                        <span className="inline-flex items-center gap-2">
                            <Users className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
                            Gestión de cuentas
                        </span>

                        <span className="inline-flex items-center gap-2">
                            <ShieldCheck className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
                            Administración de roles
                        </span>

                        <span className="inline-flex items-center gap-2">
                            <LockKeyhole className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                            Control de acceso
                        </span>
                    </div>
                </section>

                {/* Indicadores */}
                <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <Indicador
                        titulo="Total de usuarios"
                        valor={estadisticas.total}
                        descripcion="Cuentas registradas en el sistema."
                        icon={Users}
                        variante="slate"
                    />

                    <Indicador
                        titulo="Usuarios activos"
                        valor={estadisticas.activos}
                        descripcion="Cuentas habilitadas para iniciar sesión."
                        icon={UserCheck}
                        variante="emerald"
                    />

                    <Indicador
                        titulo="Usuarios inactivos"
                        valor={estadisticas.inactivos}
                        descripcion="Cuentas con acceso deshabilitado."
                        icon={UserX}
                        variante="amber"
                    />

                    <Indicador
                        titulo="Usuarios bloqueados"
                        valor={estadisticas.bloqueados}
                        descripcion="Cuentas bloqueadas por administración."
                        icon={ShieldAlert}
                        variante="red"
                    />
                </section>

                {/* Filtros */}
                <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:p-5">
                    <div className="mb-4 flex items-center gap-2">
                        <SlidersHorizontal className="h-4 w-4 text-emerald-800 dark:text-emerald-400" />

                        <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                            Buscar y filtrar usuarios
                        </h2>
                    </div>

                    <form
                        onSubmit={buscarUsuarios}
                        className="flex flex-col gap-3 xl:flex-row"
                    >
                        <div className="relative min-w-0 flex-1">
                            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                            <input
                                type="search"
                                value={buscar}
                                onChange={(event) =>
                                    setBuscar(event.target.value)
                                }
                                placeholder="Buscar por nombre, apellido, correo, teléfono o cargo..."
                                className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500"
                            />
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2 xl:w-[390px]">
                            <select
                                value={estado}
                                onChange={(event) =>
                                    setEstado(event.target.value)
                                }
                                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:focus:border-emerald-500"
                            >
                                <option value="">Todos los estados</option>

                                {estados.map((item) => (
                                    <option
                                        key={item.value}
                                        value={item.value}
                                    >
                                        {item.label}
                                    </option>
                                ))}
                            </select>

                            <select
                                value={rol}
                                onChange={(event) =>
                                    setRol(event.target.value)
                                }
                                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:focus:border-emerald-500"
                            >
                                <option value="">Todos los roles</option>

                                {roles.map((nombreRol) => (
                                    <option
                                        key={nombreRol}
                                        value={nombreRol}
                                    >
                                        {nombreRol}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="flex flex-col gap-2 sm:flex-row">
                            <button
                                type="submit"
                                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-emerald-900 px-5 text-sm font-semibold text-white transition hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-700/30 focus:ring-offset-2 dark:bg-emerald-700 dark:hover:bg-emerald-600"
                            >
                                <Search className="h-4 w-4" />
                                Buscar
                            </button>

                            {hayFiltros && (
                                <button
                                    type="button"
                                    onClick={limpiarFiltros}
                                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                                >
                                    <X className="h-4 w-4" />
                                    Limpiar
                                </button>
                            )}
                        </div>
                    </form>

                    {hayFiltros && (
                        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                            <span className="text-xs text-slate-500 dark:text-slate-400">
                                Filtros aplicados:
                            </span>

                            {filtros.buscar && (
                                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300">
                                    {filtros.buscar}
                                </span>
                            )}

                            {filtros.estado && (
                                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                    {estadoEtiquetas[filtros.estado] ??
                                        filtros.estado}
                                </span>
                            )}

                            {filtros.rol && (
                                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                    {filtros.rol}
                                </span>
                            )}
                        </div>
                    )}
                </section>

                {/* Tabla de usuarios */}
                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex flex-col justify-between gap-3 border-b border-slate-200 p-5 dark:border-slate-800 sm:flex-row sm:items-center md:p-6">
                        <div className="flex min-w-0 items-center gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                                <Users className="h-5 w-5" />
                            </div>

                            <div>
                                <h2 className="font-bold text-slate-900 dark:text-slate-100">
                                    Usuarios registrados
                                </h2>

                                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                    Consulte y administre las cuentas del sistema.
                                </p>
                            </div>
                        </div>

                        <span className="w-fit rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300">
                            {usuarios.total.toLocaleString('es-BO')} registros
                        </span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1100px] text-left text-sm">
                            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-950/70 dark:text-slate-400">
                                <tr>
                                    <th className="px-5 py-4 font-semibold">
                                        Usuario
                                    </th>

                                    <th className="px-5 py-4 font-semibold">
                                        Información de contacto
                                    </th>

                                    <th className="px-5 py-4 font-semibold">
                                        Rol asignado
                                    </th>

                                    <th className="px-5 py-4 font-semibold">
                                        Estado
                                    </th>

                                    <th className="px-5 py-4 font-semibold">
                                        Último acceso
                                    </th>

                                    <th className="px-5 py-4 text-center font-semibold">
                                        Acciones
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {usuarios.data.length > 0 ? (
                                    usuarios.data.map((usuario) => (
                                        <tr
                                            key={usuario.id}
                                            className="transition-colors hover:bg-emerald-50/40 dark:hover:bg-emerald-950/10"
                                        >
                                            {/* Usuario */}
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div
                                                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${usuario.es_developer
                                                            ? 'bg-emerald-900 text-white dark:bg-emerald-700'
                                                            : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                                            }`}
                                                    >
                                                        {usuario.name
                                                            .charAt(0)
                                                            .toUpperCase()}
                                                    </div>

                                                    <div className="min-w-0">
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            <p className="font-semibold text-slate-900 dark:text-slate-100">
                                                                {usuario.nombre_completo}
                                                            </p>

                                                            {/* Identificación de la cuenta Developer */}
                                                            {usuario.es_developer && (
                                                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
                                                                    <ShieldCheck className="h-3 w-3" />
                                                                    Protegido
                                                                </span>
                                                            )}

                                                            {/* Identificación de la cuenta Administrador */}
                                                            {usuario.es_administrador && !permisos.es_developer && (
                                                                <span className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-indigo-800 dark:border-indigo-900/60 dark:bg-indigo-950/40 dark:text-indigo-300">
                                                                    <ShieldCheck className="h-3 w-3" />
                                                                    Cuenta protegida
                                                                </span>
                                                            )}
                                                        </div>

                                                        {usuario.cargo && (
                                                            <p className="mt-1 max-w-[200px] truncate text-xs text-slate-500 dark:text-slate-400">
                                                                {usuario.cargo}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Contacto */}
                                            <td className="px-5 py-4">
                                                <div className="space-y-1.5">
                                                    <p className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                                                        <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                                                        {usuario.email}
                                                    </p>

                                                    <p className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                                                        <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                                                        {usuario.telefono ||
                                                            'Sin teléfono'}
                                                    </p>
                                                </div>
                                            </td>

                                            {/* Rol */}
                                            <td className="px-5 py-4">
                                                <div className="flex flex-wrap gap-1.5">
                                                    {usuario.roles.length > 0 ? (
                                                        usuario.roles.map(
                                                            (nombreRol) => (
                                                                <span
                                                                    key={nombreRol}
                                                                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${nombreRol ===
                                                                        'Developer'
                                                                        ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300'
                                                                        : nombreRol ===
                                                                            'Administrador'
                                                                            ? 'border-indigo-200 bg-indigo-50 text-indigo-800 dark:border-indigo-900/60 dark:bg-indigo-950/40 dark:text-indigo-300'
                                                                            : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                                                        }`}
                                                                >
                                                                    <KeyRound className="h-3 w-3" />
                                                                    {nombreRol}
                                                                </span>
                                                            ),
                                                        )
                                                    ) : (
                                                        <span className="text-xs text-slate-400">
                                                            Sin rol asignado
                                                        </span>
                                                    )}
                                                </div>
                                            </td>

                                            {/* Estado */}
                                            <td className="px-5 py-4">
                                                <EstadoBadge
                                                    estado={usuario.estado}
                                                />
                                            </td>

                                            {/* Último acceso */}
                                            <td className="px-5 py-4">
                                                <div className="flex items-start gap-2">
                                                    <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />

                                                    <span className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                                                        {fechaHora(
                                                            usuario.last_login_at,
                                                        )}
                                                    </span>
                                                </div>
                                            </td>

                                            {/* Acciones */}
                                            <td className="px-5 py-4">
                                                <div className="flex items-center justify-center gap-1.5">
                                                    {cuentaProtegida(usuario) ? (
                                                        <span
                                                            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold ${usuario.es_developer
                                                                ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300'
                                                                : 'border-indigo-200 bg-indigo-50 text-indigo-900 dark:border-indigo-900/60 dark:bg-indigo-950/40 dark:text-indigo-300'
                                                                }`}
                                                        >
                                                            <LockKeyhole className="h-3.5 w-3.5" />

                                                            {usuario.es_developer
                                                                ? 'Developer protegido'
                                                                : 'Administrador protegido'}
                                                        </span>
                                                    ) : (
                                                        <>
                                                            {permisos.editar && (
                                                                <Link
                                                                    href={`/usuarios/${usuario.id}/edit`}
                                                                    title="Editar usuario"
                                                                    aria-label={`Editar ${usuario.nombre_completo}`}
                                                                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-900 dark:border-slate-700 dark:text-slate-300 dark:hover:border-emerald-800 dark:hover:bg-emerald-950/40 dark:hover:text-emerald-300"
                                                                >
                                                                    <Pencil className="h-4 w-4" />
                                                                </Link>
                                                            )}

                                                            {permisos.cambiar_estado &&
                                                                usuario.estado === 'activo' && (
                                                                    <>
                                                                        <Accion
                                                                            icon={LockKeyhole}
                                                                            titulo="Desactivar cuenta"
                                                                            onClick={() =>
                                                                                cambiarEstado(usuario, 'inactivo')
                                                                            }
                                                                        />

                                                                        <Accion
                                                                            icon={ShieldAlert}
                                                                            titulo="Bloquear cuenta"
                                                                            variante="danger"
                                                                            onClick={() =>
                                                                                cambiarEstado(usuario, 'bloqueado')
                                                                            }
                                                                        />
                                                                    </>
                                                                )}

                                                            {permisos.cambiar_estado &&
                                                                usuario.estado !== 'activo' && (
                                                                    <Accion
                                                                        icon={UnlockKeyhole}
                                                                        titulo="Activar cuenta"
                                                                        onClick={() =>
                                                                            cambiarEstado(usuario, 'activo')
                                                                        }
                                                                    />
                                                                )}

                                                            {permisos.eliminar && (
                                                                <Accion
                                                                    icon={Trash2}
                                                                    titulo="Eliminar usuario"
                                                                    variante="danger"
                                                                    onClick={() => eliminarUsuario(usuario)}
                                                                />
                                                            )}
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={6}>
                                            <EstadoVacio
                                                buscar={Boolean(hayFiltros)}
                                                icon={Users}
                                            />
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <Paginacion data={usuarios} />
                </section>

                {/* Nota institucional */}
                <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/60">
                    <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400" />

                    <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                            Seguridad de cuentas:
                        </span>{' '}
                        las cuentas inactivas o bloqueadas no pueden acceder al sistema.
                        Developer es una cuenta protegida y la cuenta Administrador
                        solamente puede ser administrada por Developer.
                    </p>
                </div>
            </div>
        </>
    );
}
