// import { Link } from '@inertiajs/react';
// import { BookOpen, FolderGit2, LayoutGrid } from 'lucide-react';
// import AppLogo from '@/components/app-logo';
// import { NavFooter } from '@/components/nav-footer';
// import { NavMain } from '@/components/nav-main';
// import { NavUser } from '@/components/nav-user';
// import {
//     Sidebar,
//     SidebarContent,
//     SidebarFooter,
//     SidebarHeader,
//     SidebarMenu,
//     SidebarMenuButton,
//     SidebarMenuItem,
// } from '@/components/ui/sidebar';
// import { dashboard } from '@/routes';
// import type { NavItem } from '@/types';

// const mainNavItems: NavItem[] = [
//     {
//         title: 'Dashboard',
//         href: dashboard(),
//         icon: LayoutGrid,
//     },
// ];

// const footerNavItems: NavItem[] = [
//     {
//         title: 'Repository',
//         href: 'https://github.com/laravel/react-starter-kit',
//         icon: FolderGit2,
//     },
//     {
//         title: 'Documentation',
//         href: 'https://laravel.com/docs/starter-kits#react',
//         icon: BookOpen,
//     },
// ];

// export function AppSidebar() {
//     return (
//         <Sidebar collapsible="icon" variant="inset">
//             <SidebarHeader>
//                 <SidebarMenu>
//                     <SidebarMenuItem>
//                         <SidebarMenuButton size="lg" asChild>
//                             <Link href={dashboard()} prefetch>
//                                 <AppLogo />
//                             </Link>
//                         </SidebarMenuButton>
//                     </SidebarMenuItem>
//                 </SidebarMenu>
//             </SidebarHeader>

//             <SidebarContent>
//                 <NavMain items={mainNavItems} />
//             </SidebarContent>

//             <SidebarFooter>
//                 <NavFooter items={footerNavItems} className="mt-auto" />
//                 <NavUser />
//             </SidebarFooter>
//         </Sidebar>
//     );
// }

import { Link, usePage } from '@inertiajs/react';
import {
    Activity,
    Banknote,
    CalendarClock,
    ChevronRight,
    ClipboardList,
    FileCheck,
    FolderKanban,
    LayoutDashboard,
    MapPin,
    Settings2,
    ShieldCheck,
    Users,
    UserRound,
    UsersRound,
    Wallet,
} from 'lucide-react';

import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarRail,
} from '@/components/ui/sidebar';

type Permission = string | { name?: string };

interface NavigationItem {
    title: string;
    href: string;
    icon: React.ElementType;
    permissions: string[];
}

interface NavigationGroup {
    title: string;
    items: NavigationItem[];
}

interface SharedUser {
    permissions?: Permission[];
    roles?: Array<string | { name?: string }>;
}

interface SharedAuth {
    user?: SharedUser;
    permissions?: Permission[];
}

const mainItem: NavigationItem = {
    title: 'Panel principal',
    href: '/dashboard',
    icon: LayoutDashboard,
    permissions: ['dashboard.view'],
};

const navigationGroups: NavigationGroup[] = [
    {
        title: 'Registro y gestión',
        items: [
            {
                title: 'Contribuyentes',
                href: '/contribuyentes',
                icon: UsersRound,
                permissions: [
                    'contribuyentes.view',
                    'contribuyentes.create',
                    'contribuyentes.edit',
                ],
            },
            {
                title: 'Difuntos',
                href: '/difuntos',
                icon: UserRound,
                permissions: [
                    'difuntos.view',
                    'difuntos.create',
                    'difuntos.edit',
                ],
            },
            {
                title: 'Sectores',
                href: '/sectores',
                icon: MapPin,
                permissions: [
                    'sectores.view',
                    'sectores.create',
                    'sectores.edit',
                ],
            },
            {
                title: 'Espacios',
                href: '/espacios',
                icon: FolderKanban,
                permissions: [
                    'espacios.view',
                    'espacios.create',
                    'espacios.edit',
                ],
            },
        ],
    },
    {
        title: 'Operaciones y caja',
        items: [
            {
                title: 'Operaciones',
                href: '/operaciones',
                icon: ClipboardList,
                permissions: [
                    'operaciones.view',
                    'operaciones.create',
                    'operaciones.confirm',
                    'operaciones.cancel',
                ],
            },
            // {
            //     title: 'Pagos',
            //     href: '/pagos',
            //     icon: Wallet,
            //     permissions: [
            //         'pagos.view',
            //         'pagos.create',
            //         'pagos.receipt',
            //     ],
            // },
            {
                title: 'Formularios institucionales',
                href: '/formularios-institucionales',
                icon: FileCheck,
                permissions: [
                    'formularios-institucionales.view',
                    'formularios-institucionales.create',
                ],
            },
        ],
    },
    {
        title: 'Servicios y vigencias',
        items: [
            {
                title: 'Tipos de servicios',
                href: '/tipo-servicios',
                icon: Settings2,
                permissions: [
                    'tipo-servicios.view',
                    'tipo-servicios.create',
                    'tipo-servicios.edit',
                    'tipo-servicios.delete',
                ],
            },
            {
                title: 'Tarifas',
                href: '/tarifas',
                icon: Banknote,
                permissions: [
                    'tarifas.view',
                    'tarifas.create',
                    'tarifas.edit',
                    'tarifas.delete',
                ],
            },
            {
                title: 'Reglas de vigencia',
                href: '/reglas-vigencia',
                icon: CalendarClock,
                permissions: [
                    'reglas-vigencia.view',
                    'reglas-vigencia.create',
                    'reglas-vigencia.edit',
                    'reglas-vigencia.status',
                ],
            },
            {
                title: 'Vencimientos',
                href: '/vencimientos',
                icon: Activity,
                permissions: ['vencimientos.view'],
            },
        ],
    },
    {
        title: 'Administración del sistema',
        items: [
            {
                title: 'Usuarios',
                href: '/usuarios',
                icon: Users,
                permissions: [
                    'usuarios.view',
                    'usuarios.create',
                    'usuarios.edit',
                    'usuarios.delete',
                    'usuarios.status',
                ],
            },
            {
                title: 'Roles y permisos',
                href: '/roles',
                icon: ShieldCheck,
                permissions: [
                    'roles.view',
                    'roles.create',
                    'roles.edit',
                    'roles.delete',
                    'permisos.view',
                    'permisos.assign',
                ],
            },
        ],
    },
];

function normalizePermissions(value: unknown): string[] {
    if (!Array.isArray(value)) {
        return [];
    }

    return value
        .map((permission) => {
            if (typeof permission === 'string') {
                return permission;
            }

            if (
                permission &&
                typeof permission === 'object' &&
                'name' in permission &&
                typeof permission.name === 'string'
            ) {
                return permission.name;
            }

            return null;
        })
        .filter((permission): permission is string => permission !== null);
}

function hasPermission(
    userPermissions: string[],
    requiredPermissions: string[],
): boolean {
    return requiredPermissions.some((permission) =>
        userPermissions.includes(permission),
    );
}

function isRouteActive(href: string, currentUrl: string): boolean {
    const path = href.split('?')[0].replace(/\/+$/, '') || '/';
    const currentPath =
        currentUrl.split('?')[0].replace(/\/+$/, '') || '/';

    return (
        currentPath === path ||
        (path !== '/' && currentPath.startsWith(`${path}/`))
    );
}

export function AppSidebar() {
    const page = usePage();

    const props = page.props as typeof page.props & {
        auth?: SharedAuth;
    };

    const auth = props.auth;

    const userPermissions = normalizePermissions(
        auth?.permissions ?? auth?.user?.permissions,
    );

    const visibleMainItem = hasPermission(
        userPermissions,
        mainItem.permissions,
    );

    const visibleGroups = navigationGroups
        .map((group) => ({
            ...group,
            items: group.items.filter((item) =>
                hasPermission(userPermissions, item.permissions),
            ),
        }))
        .filter((group) => group.items.length > 0);

    return (
        <Sidebar
            collapsible="icon"
            className="border-r border-emerald-950/10 bg-white text-slate-800 dark:border-white/10 dark:bg-slate-950 dark:text-slate-100"
        >
            <SidebarHeader className="overflow-hidden border-b border-emerald-950/10 bg-white px-3 py-4 transition-all dark:border-white/10 dark:bg-slate-950 group-data-[collapsible=icon]:px-1.5 group-data-[collapsible=icon]:py-3">
                <div className="flex w-full min-w-0 items-center gap-3 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0">
                    <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-emerald-950 shadow-sm transition-all dark:bg-emerald-900 group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:rounded-lg">
                        <img
                            src="/images/logo_sistema.webp"
                            alt="Cementerio General de Viacha"
                            className="size-full max-w-full object-contain p-1"
                        />
                    </div>

                    <div className="min-w-0 flex-1 overflow-hidden group-data-[collapsible=icon]:hidden">
                        <p className="truncate text-sm font-bold tracking-tight text-emerald-950 dark:text-white">
                            CEMENTERIO GENERAL
                        </p>
                        <p className="mt-0.5 truncate text-[10px] font-semibold uppercase tracking-[0.12em] text-emerald-700 dark:text-emerald-400">
                            Gobierno Municipal de Viacha
                        </p>
                    </div>
                </div>

                <div className="mt-4 overflow-hidden rounded-xl border border-emerald-900/10 bg-emerald-50/70 px-3 py-2.5 dark:border-emerald-400/15 dark:bg-emerald-950/50 group-data-[collapsible=icon]:hidden">
                    <div className="flex items-center gap-2">
                        <span className="size-2 shrink-0 rounded-full bg-emerald-600 shadow-[0_0_0_3px_rgba(5,150,105,0.12)] dark:bg-emerald-400" />
                        <span className="truncate text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-900 dark:text-emerald-200">
                            Sistema administrativo
                        </span>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-emerald-800/70 dark:text-emerald-300/70">
                        Gestión y control de servicios del cementerio
                    </p>
                </div>
            </SidebarHeader>

            <SidebarContent className="gap-1 bg-white px-2 py-3 dark:bg-slate-950">
                {visibleMainItem && (
                    <SidebarGroup className="px-1 py-1">
                        <SidebarMenu>
                            <SidebarMenuItem>
                                <SidebarMenuButton
                                    asChild
                                    tooltip={mainItem.title}
                                    isActive={isRouteActive(
                                        mainItem.href,
                                        page.url,
                                    )}
                                    className="h-10 rounded-lg font-semibold text-slate-700 transition-all hover:bg-emerald-50 hover:text-emerald-950 dark:text-slate-300 dark:hover:bg-emerald-950/60 dark:hover:text-emerald-200 data-[active=true]:bg-emerald-950 data-[active=true]:text-white data-[active=true]:shadow-sm data-[active=true]:hover:bg-emerald-900 data-[active=true]:hover:text-white dark:data-[active=true]:bg-emerald-800 dark:data-[active=true]:text-white dark:data-[active=true]:hover:bg-emerald-700"
                                >
                                    <Link href={mainItem.href}>
                                        <mainItem.icon className="size-[18px]" />
                                        <span>{mainItem.title}</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </SidebarGroup>
                )}

                {visibleGroups.map((group) => (
                    <SidebarGroup
                        key={group.title}
                        className="px-1 py-1"
                    >
                        <SidebarGroupLabel className="mb-1 px-3 text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400 dark:text-slate-500 group-data-[collapsible=icon]:hidden">
                            {group.title}
                        </SidebarGroupLabel>

                        <SidebarGroupContent>
                            <SidebarMenu className="gap-1">
                                {group.items.map((item) => {
                                    const active = isRouteActive(
                                        item.href,
                                        page.url,
                                    );
                                    const Icon = item.icon;

                                    return (
                                        <SidebarMenuItem key={item.href}>
                                            <SidebarMenuButton
                                                asChild
                                                tooltip={item.title}
                                                isActive={active}
                                                className="group/item relative h-10 rounded-lg px-3 text-[13px] font-medium text-slate-600 transition-all duration-200 hover:bg-emerald-50 hover:text-emerald-950 dark:text-slate-300 dark:hover:bg-emerald-950/60 dark:hover:text-emerald-200 data-[active=true]:bg-emerald-950 data-[active=true]:font-semibold data-[active=true]:text-white data-[active=true]:shadow-sm data-[active=true]:hover:bg-emerald-900 data-[active=true]:hover:text-white dark:data-[active=true]:bg-emerald-800 dark:data-[active=true]:text-white dark:data-[active=true]:hover:bg-emerald-700"
                                            >
                                                <Link href={item.href}>
                                                    <Icon className="size-[17px] shrink-0" />
                                                    <span className="flex-1 truncate">
                                                        {item.title}
                                                    </span>
                                                    {active && (
                                                        <ChevronRight className="ml-auto size-3.5 opacity-80 group-data-[collapsible=icon]:hidden" />
                                                    )}
                                                </Link>
                                            </SidebarMenuButton>
                                        </SidebarMenuItem>
                                    );
                                })}
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                ))}
            </SidebarContent>

            <SidebarFooter className="overflow-hidden border-t border-emerald-950/10 bg-slate-50/70 p-2 dark:border-white/10 dark:bg-slate-900/70">
                <div className="mb-2 flex min-w-0 items-center gap-2 overflow-hidden rounded-lg px-2 py-2 group-data-[collapsible=icon]:hidden">
                    <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300">
                        <ShieldCheck className="size-4" />
                    </div>
                    <div className="min-w-0">
                        <p className="truncate text-[10px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                            GAMV · Viacha
                        </p>
                        <p className="truncate text-[10px] text-slate-400 dark:text-slate-500">
                            Ciudad Industrial Verde
                        </p>
                    </div>
                </div>

                <NavUser />
            </SidebarFooter>

            <SidebarRail />
        </Sidebar>
    );
}
