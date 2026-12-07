import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    Banknote,
    BookOpen,
    CalendarDays,
    CheckCircle2,
    ClipboardList,
    FileText,
    FolderCog,
    Landmark,
    LayoutDashboard,
    MapPin,
    Settings2,
    ShieldCheck,
    Users,
    UserRound,
    Wallet,
    Clock3,
    CircleAlert,
    XCircle,
    type LucideIcon,
} from 'lucide-react';

import { dashboard } from '@/routes';

type ModuleItem = {
    title: string;
    description: string;
    href: string;
    icon: LucideIcon;
};

type OperacionReciente = {
    id: number;
    numero_operacion: string;
    contribuyente: string;
    fecha_operacion: string | null;
    estado: string;
    importe_total: number;
};

type FormularioReciente = {
    id: number;
    codigo_formulario: string;
    numero: number;
    gestion: number;
    fecha_emision: string | null;
    importe_total: number;
    estado: string;
    numero_operacion: string | null;
    contribuyente: string;
};

type DashboardProps = {
    periodo: string;

    usuario: {
        nombre: string;
    };

    operaciones: {
        total_mes: number;
        borradores: number;
        pendientes: number;
        anuladas: number;
        recientes: OperacionReciente[];
    } | null;

    pagos: {
        total_mes: number;
        importe_mes: number;
    } | null;

    espacios: {
        total: number;
        disponibles: number;
        reservados: number;
        ocupados: number;
        en_revision: number;
    } | null;

    formularios: {
        total_mes: number;
        recientes: FormularioReciente[];
    } | null;
};

const gestionModules: ModuleItem[] = [
    {
        title: 'Operaciones',
        description:
            'Registra y administra asignaciones, renovaciones y servicios del cementerio.',
        href: '/operaciones',
        icon: ClipboardList,
    },
    {
        title: 'Formularios institucionales',
        description:
            'Gestiona la emisión y consulta de formularios institucionales.',
        href: '/formularios-institucionales',
        icon: FileText,
    },
    {
        title: 'Contribuyentes',
        description:
            'Administra la información de las personas registradas.',
        href: '/contribuyentes',
        icon: Users,
    },
    {
        title: 'Difuntos',
        description:
            'Consulta y administra los registros de personas fallecidas.',
        href: '/difuntos',
        icon: UserRound,
    },
    {
        title: 'Espacios',
        description:
            'Controla los espacios, su disponibilidad y ocupación.',
        href: '/espacios',
        icon: MapPin,
    },
];

const administracionModules: ModuleItem[] = [
    {
        title: 'Sectores',
        description: 'Organiza los sectores del cementerio.',
        href: '/sectores',
        icon: Landmark,
    },
    {
        title: 'Tipos de servicio',
        description: 'Consulta los servicios habilitados en el sistema.',
        href: '/tipo-servicios',
        icon: BookOpen,
    },
    {
        title: 'Tarifas',
        description: 'Administra los valores económicos de los servicios.',
        href: '/tarifas',
        icon: Banknote,
    },
    {
        title: 'Reglas de vigencia',
        description:
            'Configura las reglas utilizadas para calcular las vigencias.',
        href: '/reglas-vigencia',
        icon: Settings2,
    },
    {
        title: 'Usuarios',
        description: 'Administra las cuentas y los accesos al sistema.',
        href: '/usuarios',
        icon: ShieldCheck,
    },
];

function formatCurrency(value: number): string {
    return new Intl.NumberFormat('es-BO', {
        style: 'currency',
        currency: 'BOB',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(value);
}

function formatNumber(value: number): string {
    return new Intl.NumberFormat('es-BO').format(value);
}

function getEstadoOperacion(estado: string) {
    switch (estado) {
        case 'borrador':
            return {
                label: 'Borrador',
                className:
                    'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-950/40 dark:text-amber-400 dark:ring-amber-500/20',
            };

        case 'pendiente':
            return {
                label: 'Pendiente',
                className:
                    'bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-950/40 dark:text-blue-400 dark:ring-blue-500/20',
            };

        case 'anulado':
            return {
                label: 'Anulado',
                className:
                    'bg-red-50 text-red-700 ring-red-600/20 dark:bg-red-950/40 dark:text-red-400 dark:ring-red-500/20',
            };

        default:
            return {
                label: estado,
                className:
                    'bg-slate-100 text-slate-700 ring-slate-600/20 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-500/20',
            };
    }
}

function ModuleCard({ module }: { module: ModuleItem }) {
    const Icon = module.icon;

    return (
        <Link
            href={module.href}
            className="group flex min-h-40 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-800"
        >
            <div className="flex items-start justify-between gap-3">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800 transition-colors group-hover:bg-emerald-100 dark:bg-emerald-950/70 dark:text-emerald-400 dark:group-hover:bg-emerald-950">
                    <Icon className="size-5" />
                </div>

                <ArrowRight className="mt-1 size-4 text-slate-300 transition-all group-hover:translate-x-1 group-hover:text-emerald-700 dark:text-slate-600 dark:group-hover:text-emerald-400" />
            </div>

            <div className="mt-4">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {module.title}
                </h3>

                <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    {module.description}
                </p>
            </div>
        </Link>
    );
}

function MetricCard({
    title,
    value,
    description,
    icon: Icon,
    iconClassName,
}: {
    title: string;
    value: string;
    description: string;
    icon: LucideIcon;
    iconClassName: string;
}) {
    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                        {title}
                    </p>

                    <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                        {value}
                    </p>
                </div>

                <div
                    className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${iconClassName}`}
                >
                    <Icon className="size-5" />
                </div>
            </div>

            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                {description}
            </p>
        </div>
    );
}

function EstadoBadge({ estado }: { estado: string }) {
    const config = getEstadoOperacion(estado);

    return (
        <span
            className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ring-1 ring-inset ${config.className}`}
        >
            {config.label}
        </span>
    );
}

function SpaceStatus({
    label,
    value,
    total,
    colorClassName,
}: {
    label: string;
    value: number;
    total: number;
    colorClassName: string;
}) {
    const percentage =
        total > 0 ? Math.round((value / total) * 100) : 0;

    return (
        <div>
            <div className="mb-2 flex items-center justify-between gap-3">
                <span className="text-sm text-slate-600 dark:text-slate-300">
                    {label}
                </span>

                <span className="text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
                    {formatNumber(value)}
                    <span className="ml-1 text-xs font-normal text-slate-400">
                        ({percentage}%)
                    </span>
                </span>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                    className={`h-full rounded-full transition-all duration-500 ${colorClassName}`}
                    style={{ width: `${percentage}%` }}
                />
            </div>
        </div>
    );
}

export default function Dashboard({
    periodo,
    usuario,
    operaciones,
    pagos,
    espacios,
    formularios,
}: DashboardProps) {
    const fechaActual = new Intl.DateTimeFormat('es-BO', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(new Date());

    return (
        <>
            <Head title="Panel principal" />

            <div className="mx-auto w-full max-w-[1600px] space-y-8 p-4 sm:p-6 lg:p-8">
                {/* Bienvenida institucional */}
                <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-800 px-6 py-8 shadow-lg sm:px-8 sm:py-10">
                    <div className="pointer-events-none absolute -right-16 -top-24 size-80 rounded-full border-[35px] border-white/[0.04]" />

                    <div className="pointer-events-none absolute -bottom-36 right-44 size-72 rounded-full border-[25px] border-white/[0.04]" />

                    <div className="relative z-10 flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
                        <div className="max-w-2xl">
                            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5">
                                <LayoutDashboard className="size-3.5 text-emerald-200" />

                                <span className="text-xs font-medium tracking-wide text-emerald-50">
                                    Panel de gestión institucional
                                </span>
                            </div>

                            <p className="mb-2 text-sm font-medium text-emerald-200">
                                Cementerio General de Viacha
                            </p>

                            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
                                Bienvenido, {usuario.nombre}
                            </h1>

                            <p className="mt-4 max-w-xl text-sm leading-relaxed text-emerald-100/80 sm:text-base">
                                Administra las operaciones, los servicios,
                                los pagos y la información del cementerio
                                desde una plataforma centralizada.
                            </p>

                            <Link
                                href="/operaciones"
                                className="mt-7 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-semibold text-emerald-950 shadow-sm transition-colors hover:bg-emerald-50"
                            >
                                Ir a operaciones
                                <ArrowRight className="size-4" />
                            </Link>
                        </div>

                        <div className="relative flex min-w-52 items-center gap-4 rounded-2xl border border-white/15 bg-white/[0.08] p-5 backdrop-blur-sm lg:max-w-xs">
                            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-white/10 text-emerald-100">
                                <CalendarDays className="size-6" />
                            </div>

                            <div className="min-w-0">
                                <p className="text-xs font-medium text-emerald-200">
                                    Fecha actual
                                </p>

                                <p className="mt-1 text-sm font-semibold capitalize leading-relaxed text-white">
                                    {fechaActual}
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Indicadores generales */}
                <section className="space-y-4">
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <div className="flex items-center gap-2">
                                <div className="flex size-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400">
                                    <LayoutDashboard className="size-4" />
                                </div>

                                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                                    Resumen general
                                </h2>
                            </div>

                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                Indicadores correspondientes a {periodo}.
                            </p>
                        </div>

                        <span className="text-xs text-slate-400 dark:text-slate-500">
                            Datos del sistema
                        </span>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        {operaciones && (
                            <MetricCard
                                title="Operaciones del mes"
                                value={formatNumber(operaciones.total_mes)}
                                description={`${operaciones.pendientes} pendientes de atención`}
                                icon={ClipboardList}
                                iconClassName="bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-400"
                            />
                        )}

                        {pagos && (
                            <MetricCard
                                title="Recaudación del mes"
                                value={formatCurrency(pagos.importe_mes)}
                                description={`${formatNumber(pagos.total_mes)} pagos registrados`}
                                icon={Wallet}
                                iconClassName="bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-400"
                            />
                        )}

                        {espacios && (
                            <MetricCard
                                title="Espacios ocupados"
                                value={formatNumber(espacios.ocupados)}
                                description={`${formatNumber(espacios.disponibles)} espacios disponibles`}
                                icon={MapPin}
                                iconClassName="bg-amber-50 text-amber-700 dark:bg-amber-950/70 dark:text-amber-400"
                            />
                        )}

                        {formularios && (
                            <MetricCard
                                title="Formularios emitidos"
                                value={formatNumber(formularios.total_mes)}
                                description="Emisiones realizadas este mes"
                                icon={FileText}
                                iconClassName="bg-violet-50 text-violet-700 dark:bg-violet-950/70 dark:text-violet-400"
                            />
                        )}
                    </div>
                </section>

                {/* Estado de operaciones y espacios */}
                {(operaciones || espacios) && (
                    <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                        {operaciones && (
                            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
                                <div className="flex items-center justify-between gap-3">
                                    <div>
                                        <h2 className="text-base font-bold text-slate-900 dark:text-white">
                                            Estado de operaciones
                                        </h2>

                                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                            Situación de las operaciones del mes
                                        </p>
                                    </div>

                                    <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-400">
                                        <ClipboardList className="size-5" />
                                    </div>
                                </div>

                                <div className="mt-6 grid grid-cols-2 gap-3">
                                    <div className="rounded-xl bg-amber-50 p-4 dark:bg-amber-950/30">
                                        <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400">
                                            <Clock3 className="size-4" />

                                            <span className="text-xs font-medium">
                                                Borradores
                                            </span>
                                        </div>

                                        <p className="mt-2 text-2xl font-bold text-amber-800 dark:text-amber-300">
                                            {formatNumber(operaciones.borradores)}
                                        </p>
                                    </div>

                                    <div className="rounded-xl bg-blue-50 p-4 dark:bg-blue-950/30">
                                        <div className="flex items-center gap-2 text-blue-700 dark:text-blue-400">
                                            <CircleAlert className="size-4" />

                                            <span className="text-xs font-medium">
                                                Pendientes
                                            </span>
                                        </div>

                                        <p className="mt-2 text-2xl font-bold text-blue-800 dark:text-blue-300">
                                            {formatNumber(operaciones.pendientes)}
                                        </p>
                                    </div>

                                    <div className="rounded-xl bg-red-50 p-4 dark:bg-red-950/30">
                                        <div className="flex items-center gap-2 text-red-700 dark:text-red-400">
                                            <XCircle className="size-4" />

                                            <span className="text-xs font-medium">
                                                Anuladas
                                            </span>
                                        </div>

                                        <p className="mt-2 text-2xl font-bold text-red-800 dark:text-red-300">
                                            {formatNumber(operaciones.anuladas)}
                                        </p>
                                    </div>

                                    <div className="rounded-xl bg-emerald-50 p-4 dark:bg-emerald-950/30">
                                        <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                                            <CheckCircle2 className="size-4" />

                                            <span className="text-xs font-medium">
                                                No anuladas
                                            </span>
                                        </div>

                                        <p className="mt-2 text-2xl font-bold text-emerald-800 dark:text-emerald-300">
                                            {formatNumber(
                                                operaciones.total_mes -
                                                    operaciones.anuladas,
                                            )}
                                        </p>
                                    </div>
                                </div>

                                <Link
                                    href="/operaciones"
                                    className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 transition-colors hover:text-emerald-900 dark:text-emerald-400 dark:hover:text-emerald-300"
                                >
                                    Consultar operaciones
                                    <ArrowRight className="size-4" />
                                </Link>
                            </div>
                        )}

                        {espacios && (
                            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
                                <div className="flex items-center justify-between gap-3">
                                    <div>
                                        <h2 className="text-base font-bold text-slate-900 dark:text-white">
                                            Distribución de espacios
                                        </h2>

                                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                            Estado actual de los espacios registrados
                                        </p>
                                    </div>

                                    <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-400">
                                        <MapPin className="size-5" />
                                    </div>
                                </div>

                                <div className="mt-6 space-y-5">
                                    <SpaceStatus
                                        label="Disponibles"
                                        value={espacios.disponibles}
                                        total={espacios.total}
                                        colorClassName="bg-emerald-500"
                                    />

                                    <SpaceStatus
                                        label="Reservados"
                                        value={espacios.reservados}
                                        total={espacios.total}
                                        colorClassName="bg-blue-500"
                                    />

                                    <SpaceStatus
                                        label="Ocupados"
                                        value={espacios.ocupados}
                                        total={espacios.total}
                                        colorClassName="bg-amber-500"
                                    />

                                    <SpaceStatus
                                        label="En revisión"
                                        value={espacios.en_revision}
                                        total={espacios.total}
                                        colorClassName="bg-red-500"
                                    />
                                </div>

                                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
                                    <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                                        Total de espacios
                                    </span>

                                    <span className="text-lg font-bold text-slate-900 dark:text-white">
                                        {formatNumber(espacios.total)}
                                    </span>
                                </div>

                                <Link
                                    href="/espacios"
                                    className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 transition-colors hover:text-emerald-900 dark:text-emerald-400 dark:hover:text-emerald-300"
                                >
                                    Consultar espacios
                                    <ArrowRight className="size-4" />
                                </Link>
                            </div>
                        )}
                    </section>
                )}

                {/* Operaciones recientes */}
                {operaciones && (
                    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        <div className="flex flex-col gap-3 border-b border-slate-100 p-5 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                            <div>
                                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                                    Operaciones recientes
                                </h2>

                                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                    Últimas operaciones registradas en el sistema
                                </p>
                            </div>

                            <Link
                                href="/operaciones"
                                className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 transition-colors hover:text-emerald-900 dark:text-emerald-400 dark:hover:text-emerald-300"
                            >
                                Ver todas
                                <ArrowRight className="size-4" />
                            </Link>
                        </div>

                        {operaciones.recientes.length > 0 ? (
                            <div className="divide-y divide-slate-100 dark:divide-slate-800">
                                {operaciones.recientes.map((operacion) => (
                                    <div
                                        key={operacion.id}
                                        className="flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40 sm:flex-row sm:items-center sm:justify-between sm:px-6"
                                    >
                                        <div className="flex min-w-0 items-start gap-3">
                                            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-400">
                                                <ClipboardList className="size-5" />
                                            </div>

                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                                                    {operacion.numero_operacion}
                                                </p>

                                                <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">
                                                    {operacion.contribuyente ||
                                                        'Sin contribuyente'}
                                                </p>

                                                <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                                                    {operacion.fecha_operacion ??
                                                        'Sin fecha'}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between gap-4 pl-13 sm:pl-0">
                                            <div className="text-left sm:text-right">
                                                <p className="text-sm font-bold text-slate-900 dark:text-white">
                                                    {formatCurrency(
                                                        operacion.importe_total,
                                                    )}
                                                </p>

                                                <div className="mt-1">
                                                    <EstadoBadge
                                                        estado={operacion.estado}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="px-5 py-12 text-center">
                                <ClipboardList className="mx-auto size-9 text-slate-300 dark:text-slate-600" />

                                <p className="mt-3 text-sm font-medium text-slate-700 dark:text-slate-300">
                                    No hay operaciones registradas.
                                </p>

                                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                    Las operaciones aparecerán aquí cuando se registren.
                                </p>
                            </div>
                        )}
                    </section>
                )}

                {/* Formularios institucionales recientes */}
                {formularios && (
                    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        <div className="flex flex-col gap-3 border-b border-slate-100 p-5 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                            <div>
                                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                                    Formularios institucionales recientes
                                </h2>

                                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                    Últimos formularios emitidos
                                </p>
                            </div>

                            <Link
                                href="/formularios-institucionales"
                                className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 transition-colors hover:text-emerald-900 dark:text-emerald-400 dark:hover:text-emerald-300"
                            >
                                Ver formularios
                                <ArrowRight className="size-4" />
                            </Link>
                        </div>

                        {formularios.recientes.length > 0 ? (
                            <div className="divide-y divide-slate-100 dark:divide-slate-800">
                                {formularios.recientes.map((formulario) => (
                                    <div
                                        key={formulario.id}
                                        className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"
                                    >
                                        <div className="flex min-w-0 items-start gap-3">
                                            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-700 dark:bg-violet-950/50 dark:text-violet-400">
                                                <FileText className="size-5" />
                                            </div>

                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                                                    {formulario.codigo_formulario}
                                                </p>

                                                <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">
                                                    {formulario.contribuyente ||
                                                        'Sin contribuyente'}
                                                </p>

                                                <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                                                    N.º {formulario.numero} /{' '}
                                                    {formulario.gestion}
                                                    {' · '}
                                                    {formulario.fecha_emision ??
                                                        'Sin fecha'}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="pl-13 sm:pl-0 sm:text-right">
                                            <p className="text-sm font-bold text-slate-900 dark:text-white">
                                                {formatCurrency(
                                                    formulario.importe_total,
                                                )}
                                            </p>

                                            <p className="mt-1 text-xs capitalize text-slate-500 dark:text-slate-400">
                                                {formulario.estado}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="px-5 py-12 text-center">
                                <FileText className="mx-auto size-9 text-slate-300 dark:text-slate-600" />

                                <p className="mt-3 text-sm font-medium text-slate-700 dark:text-slate-300">
                                    No hay formularios emitidos.
                                </p>

                                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                    Los formularios emitidos aparecerán aquí.
                                </p>
                            </div>
                        )}
                    </section>
                )}

                {/* Gestión diaria */}
                <section className="space-y-4">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <div className="flex items-center gap-2">
                                <div className="flex size-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400">
                                    <ClipboardList className="size-4" />
                                </div>

                                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                                    Gestión diaria
                                </h2>
                            </div>

                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                Accede a los principales módulos de trabajo.
                            </p>
                        </div>

                        <span className="text-xs text-slate-400 dark:text-slate-500">
                            Módulos operativos
                        </span>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        {gestionModules.map((module) => (
                            <ModuleCard
                                key={module.href}
                                module={module}
                            />
                        ))}
                    </div>
                </section>

                {/* Administración */}
                <section className="space-y-4">
                    <div>
                        <div className="flex items-center gap-2">
                            <div className="flex size-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                <FolderCog className="size-4" />
                            </div>

                            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                                Administración del sistema
                            </h2>
                        </div>

                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            Configuración y mantenimiento de los datos
                            institucionales.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        {administracionModules.map((module) => (
                            <ModuleCard
                                key={module.href}
                                module={module}
                            />
                        ))}
                    </div>
                </section>

                {/* Pie institucional */}
                <footer className="border-t border-slate-200 pt-5 dark:border-slate-800">
                    <div className="flex flex-col gap-2 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">
                        <div>
                            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                                Gobierno Autónomo Municipal de Viacha
                            </p>

                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                Cementerio General de Viacha
                            </p>
                        </div>

                        <p className="text-xs text-slate-400 dark:text-slate-500">
                            Sistema de gestión institucional
                        </p>
                    </div>
                </footer>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Panel principal',
            href: dashboard(),
        },
    ],
};
