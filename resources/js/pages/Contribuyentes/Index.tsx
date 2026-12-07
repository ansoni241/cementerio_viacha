
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import {
    CheckCircle2,
    CircleUserRound,
    FilePlus2,
    Filter,
    MapPin,
    Pencil,
    Search,
    ShieldCheck,
    UserRound,
    UsersRound,
    X,
} from 'lucide-react';

import AppLayout from '@/layouts/app-layout';
import { index, create, edit } from '@/routes/contribuyentes';

import type { BreadcrumbItem } from '@/types';

interface Contribuyente {
    id: number;
    tipo_documento: string;
    numero_documento: string;
    nombres: string;
    apellidos: string;
    telefono: string | null;
    direccion: string | null;
    email: string | null;
    activo: boolean;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface Props {
    contribuyentes: {
        data: Contribuyente[];
        links: PaginationLink[];
        current_page: number;
        last_page: number;
        per_page: number;
        from: number | null;
        to: number | null;
        total: number;
    };
    filtros?: {
        buscar?: string;
        estado?: string;
    };
}

type Permission = string | { name?: string };

interface AuthProps {
    permissions?: Permission[];
    user?: {
        permissions?: Permission[];
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Contribuyentes',
        href: index().url,
    },
];

function getPermissions(value: unknown): string[] {
    if (!Array.isArray(value)) {
        return [];
    }

    return value
        .map((item) => {
            if (typeof item === 'string') {
                return item;
            }

            if (
                item &&
                typeof item === 'object' &&
                'name' in item &&
                typeof item.name === 'string'
            ) {
                return item.name;
            }

            return null;
        })
        .filter((item): item is string => item !== null);
}

function paginationLabel(label: string): string {
    return label
        .replace(/&laquo;|&#171;/g, '«')
        .replace(/&raquo;|&#187;/g, '»')
        .replace(/<[^>]*>/g, '')
        .trim();
}

export default function Index({ contribuyentes, filtros }: Props) {
    const page = usePage();

    const auth = (page.props as typeof page.props & {
        auth?: AuthProps;
    }).auth;

    const permissions = getPermissions(
        auth?.permissions ?? auth?.user?.permissions,
    );

    const puedeCrear = permissions.includes('contribuyentes.create');
    const puedeEditar = permissions.includes('contribuyentes.edit');

    const [buscar, setBuscar] = useState(filtros?.buscar ?? '');
    const [estado, setEstado] = useState(filtros?.estado ?? '');

    const aplicarFiltros = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        router.get(
            index().url,
            {
                buscar: buscar.trim() || undefined,
                estado: estado || undefined,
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

        router.get(
            index().url,
            {},
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const hayFiltros = Boolean(buscar || estado);

    return (
        <>
            <Head title="Contribuyentes" />

            <div className="flex flex-col gap-6 p-4 sm:p-6">
                {/* Encabezado */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex items-start gap-3">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-950 text-white shadow-sm dark:bg-emerald-900">
                            <UsersRound className="size-6" />
                        </div>

                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                                    Contribuyentes
                                </h1>

                                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                                    Registro
                                </span>
                            </div>

                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                Administración del registro de titulares del
                                Cementerio General de Viacha.
                            </p>
                        </div>
                    </div>

                    {puedeCrear && (
                        <Link
                            href={create().url}
                            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-emerald-900 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 dark:bg-emerald-700 dark:hover:bg-emerald-600"
                        >
                            <FilePlus2 className="size-4" />
                            Registrar contribuyente
                        </Link>
                    )}
                </div>

                {/* Resumen */}
                <div className="grid gap-3 sm:grid-cols-2">
                    <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                            <UsersRound className="size-5" />
                        </div>

                        <div>
                            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                Total de contribuyentes
                            </p>
                            <p className="text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                                {contribuyentes.total.toLocaleString('es-BO')}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        <div className="flex size-10 items-center justify-center rounded-lg bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                            <CircleUserRound className="size-5" />
                        </div>

                        <div>
                            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                Registros en esta página
                            </p>
                            <p className="text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                                {contribuyentes.data.length}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Contenido principal */}
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    {/* Filtros */}
                    <div className="border-b border-slate-200 p-4 dark:border-slate-800">
                        <div className="mb-3 flex items-center gap-2">
                            <Filter className="size-4 text-emerald-800 dark:text-emerald-400" />
                            <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                                Buscar y filtrar registros
                            </h2>
                        </div>

                        <form
                            onSubmit={aplicarFiltros}
                            className="flex flex-col gap-3 lg:flex-row lg:items-end"
                        >
                            <div className="flex-1">
                                <label
                                    htmlFor="buscar"
                                    className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
                                >
                                    Nombre o número de documento
                                </label>

                                <div className="relative">
                                    <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />

                                    <input
                                        id="buscar"
                                        type="search"
                                        value={buscar}
                                        onChange={(event) =>
                                            setBuscar(event.target.value)
                                        }
                                        placeholder="Buscar por nombres, apellidos o documento..."
                                        className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500"
                                    />
                                </div>
                            </div>

                            <div className="w-full lg:w-48">
                                <label
                                    htmlFor="estado"
                                    className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
                                >
                                    Estado del registro
                                </label>

                                <select
                                    id="estado"
                                    value={estado}
                                    onChange={(event) =>
                                        setEstado(event.target.value)
                                    }
                                    className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-emerald-500"
                                >
                                    <option value="">Todos los estados</option>
                                    <option value="activo">Activo</option>
                                    <option value="inactivo">Inactivo</option>
                                </select>
                            </div>

                            <div className="flex gap-2">
                                <button
                                    type="submit"
                                    className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-900 px-4 text-sm font-semibold text-white transition hover:bg-emerald-800 dark:bg-emerald-700 dark:hover:bg-emerald-600 sm:flex-none"
                                >
                                    <Search className="size-4" />
                                    Buscar
                                </button>

                                {hayFiltros && (
                                    <button
                                        type="button"
                                        onClick={limpiarFiltros}
                                        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-300 px-3 text-sm font-medium text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                                    >
                                        <X className="size-4" />
                                        Limpiar
                                    </button>
                                )}
                            </div>
                        </form>
                    </div>

                    {/* Tabla */}
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1050px] text-left text-sm">
                            <thead className="bg-slate-50 dark:bg-slate-950/70">
                                <tr className="border-b border-slate-200 dark:border-slate-800">
                                    <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Documento
                                    </th>

                                    <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Contribuyente
                                    </th>

                                    <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Contacto
                                    </th>

                                    <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Dirección
                                    </th>

                                    <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Estado
                                    </th>

                                    {puedeEditar && (
                                        <th className="px-5 py-3.5 text-right text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                            Acciones
                                        </th>
                                    )}
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {contribuyentes.data.length > 0 ? (
                                    contribuyentes.data.map((contribuyente) => (
                                        <tr
                                            key={contribuyente.id}
                                            className="transition-colors hover:bg-emerald-50/40 dark:hover:bg-emerald-950/20"
                                        >
                                            {/* Documento */}
                                            <td className="px-5 py-4">
                                                <p className="font-semibold text-slate-800 dark:text-slate-100">
                                                    {contribuyente.numero_documento}
                                                </p>
                                                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                                    {contribuyente.tipo_documento}
                                                </p>
                                            </td>

                                            {/* Contribuyente */}
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                                                        <UserRound className="size-4" />
                                                    </div>

                                                    <div className="min-w-0">
                                                        <p className="font-semibold text-slate-800 dark:text-slate-100">
                                                            {contribuyente.nombres}{' '}
                                                            {contribuyente.apellidos}
                                                        </p>
                                                        <p className="mt-0.5 text-xs text-slate-400">
                                                            Registro #{contribuyente.id}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Contacto */}
                                            <td className="px-5 py-4">
                                                <p className="text-slate-700 dark:text-slate-300">
                                                    {contribuyente.telefono || 'Sin teléfono'}
                                                </p>
                                                <p className="mt-0.5 max-w-[220px] truncate text-xs text-slate-400">
                                                    {contribuyente.email || 'Sin correo electrónico'}
                                                </p>
                                            </td>

                                            {/* Dirección */}
                                            <td className="px-5 py-4">
                                                <div className="flex max-w-[280px] items-start gap-2">
                                                    <MapPin className="mt-0.5 size-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
                                                    <p
                                                        className={`line-clamp-2 text-sm ${
                                                            contribuyente.direccion
                                                                ? 'text-slate-700 dark:text-slate-300'
                                                                : 'text-slate-400 italic dark:text-slate-500'
                                                        }`}
                                                        title={
                                                            contribuyente.direccion ||
                                                            'Sin dirección registrada'
                                                        }
                                                    >
                                                        {contribuyente.direccion ||
                                                            'Sin dirección registrada'}
                                                    </p>
                                                </div>
                                            </td>

                                            {/* Estado */}
                                            <td className="px-5 py-4">
                                                {contribuyente.activo ? (
                                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                                                        <CheckCircle2 className="size-3.5" />
                                                        Activo
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
                                                        <X className="size-3.5" />
                                                        Inactivo
                                                    </span>
                                                )}
                                            </td>

                                            {/* Acciones */}
                                            {puedeEditar && (
                                                <td className="px-5 py-4 text-right">
                                                    <Link
                                                        href={edit(contribuyente.id).url}
                                                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-900 dark:border-slate-700 dark:text-slate-300 dark:hover:border-emerald-800 dark:hover:bg-emerald-950/50 dark:hover:text-emerald-300"
                                                    >
                                                        <Pencil className="size-3.5" />
                                                        Editar
                                                    </Link>
                                                </td>
                                            )}
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={puedeEditar ? 6 : 5}
                                            className="px-5 py-16 text-center"
                                        >
                                            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                                                <UsersRound className="size-6" />
                                            </div>

                                            <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
                                                No se encontraron contribuyentes
                                            </p>
                                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                                {hayFiltros
                                                    ? 'Prueba modificando los criterios de búsqueda.'
                                                    : 'Todavía no existen registros para mostrar.'}
                                            </p>

                                            {hayFiltros && (
                                                <button
                                                    type="button"
                                                    onClick={limpiarFiltros}
                                                    className="mt-3 text-xs font-semibold text-emerald-800 hover:underline dark:text-emerald-400"
                                                >
                                                    Limpiar filtros
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Paginación y resumen */}
                    <div className="flex flex-col gap-4 border-t border-slate-200 px-4 py-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Mostrando{' '}
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                                {contribuyentes.from ?? 0}
                            </span>{' '}
                            a{' '}
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                                {contribuyentes.to ?? 0}
                            </span>{' '}
                            de{' '}
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                                {contribuyentes.total}
                            </span>{' '}
                            registros
                        </p>

                        {contribuyentes.links.length > 3 && (
                            <nav
                                aria-label="Paginación de contribuyentes"
                                className="flex flex-wrap items-center justify-center gap-1"
                            >
                                {contribuyentes.links.map((link, index) => (
                                    <Link
                                        key={`${index}-${link.label}`}
                                        href={link.url ?? '#'}
                                        preserveScroll
                                        preserveState
                                        aria-current={link.active ? 'page' : undefined}
                                        aria-disabled={!link.url}
                                        onClick={(event) => {
                                            if (!link.url) {
                                                event.preventDefault();
                                            }
                                        }}
                                        className={`inline-flex h-8 min-w-8 items-center justify-center rounded-lg border px-2.5 text-xs font-semibold transition ${
                                            link.active
                                                ? 'border-emerald-900 bg-emerald-900 text-white dark:border-emerald-700 dark:bg-emerald-700'
                                                : link.url
                                                  ? 'border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:bg-emerald-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-emerald-800 dark:hover:bg-emerald-950'
                                                  : 'cursor-not-allowed border-slate-100 bg-slate-50 text-slate-300 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-600'
                                        }`}
                                    >
                                        {paginationLabel(link.label)}
                                    </Link>
                                ))}
                            </nav>
                        )}
                    </div>
                </div>

                {/* Nota institucional */}
                <div className="flex items-start gap-2 rounded-lg border border-emerald-200/70 bg-emerald-50/50 px-4 py-3 dark:border-emerald-900/50 dark:bg-emerald-950/20">
                    <ShieldCheck className="mt-0.5 size-4 shrink-0 text-emerald-800 dark:text-emerald-400" />
                    <p className="text-xs leading-relaxed text-emerald-900/80 dark:text-emerald-300/80">
                        La información de los contribuyentes forma parte del
                        registro administrativo del Cementerio General de
                        Viacha. Su consulta y modificación están sujetas a los
                        permisos asignados a cada usuario.
                    </p>
                </div>
            </div>
        </>
    );
}
