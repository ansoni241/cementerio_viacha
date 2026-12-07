import { Link } from '@inertiajs/react';
import type { PropsWithChildren } from 'react';
import {
    MonitorCog,
    ShieldCheck,
    UserRound,
} from 'lucide-react';

import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { cn, toUrl } from '@/lib/utils';
import { edit as editAppearance } from '@/routes/appearance';
import { edit } from '@/routes/profile';
import { edit as editSecurity } from '@/routes/security';
import type { NavItem } from '@/types';

const sidebarNavItems: NavItem[] = [
    {
        title: 'Perfil',
        href: edit(),
        icon: UserRound,
    },
    {
        title: 'Seguridad',
        href: editSecurity(),
        icon: ShieldCheck,
    },
    {
        title: 'Apariencia',
        href: editAppearance(),
        icon: MonitorCog,
    },
];

export default function SettingsLayout({
    children,
}: PropsWithChildren) {
    const { isCurrentOrParentUrl } = useCurrentUrl();

    return (
        <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
            {/* Encabezado */}
            <div className="mb-8 border-b border-slate-200 pb-6 dark:border-slate-800">
                <Heading
                    title="Configuración"
                    description="Administra tu perfil, la seguridad y las preferencias de tu cuenta."
                />
            </div>

            {/* Contenido */}
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-12">
                {/* Navegación lateral */}
                <aside className="min-w-0">
                    <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        <div className="hidden px-3 pb-3 pt-2 lg:block">
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                Cuenta personal
                            </p>
                        </div>

                        <nav
                            className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible"
                            aria-label="Configuración de cuenta"
                        >
                            {sidebarNavItems.map((item) => {
                                const isActive = isCurrentOrParentUrl(
                                    item.href,
                                );

                                return (
                                    <Button
                                        key={toUrl(item.href)}
                                        size="sm"
                                        variant="ghost"
                                        asChild
                                        className={cn(
                                            'h-10 shrink-0 justify-start gap-3 rounded-xl px-3 text-sm font-medium transition-colors lg:w-full',
                                            isActive
                                                ? 'bg-emerald-50 text-emerald-900 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:text-emerald-300 dark:hover:bg-emerald-950'
                                                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100',
                                        )}
                                    >
                                        <Link
                                            href={item.href}
                                            aria-current={
                                                isActive ? 'page' : undefined
                                            }
                                        >
                                            {item.icon && (
                                                <item.icon
                                                    className={cn(
                                                        'size-4 shrink-0',
                                                        isActive
                                                            ? 'text-emerald-700 dark:text-emerald-400'
                                                            : 'text-slate-400 dark:text-slate-500',
                                                    )}
                                                />
                                            )}

                                            <span>{item.title}</span>
                                        </Link>
                                    </Button>
                                );
                            })}
                        </nav>
                    </div>

                    <div className="mt-4 hidden rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/50 lg:block">
                        <div className="mb-2 flex items-center gap-2">
                            <ShieldCheck className="size-4 text-emerald-700 dark:text-emerald-400" />

                            <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                                Tu cuenta
                            </span>
                        </div>

                        <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                            Mantén actualizada tu información personal y
                            revisa periódicamente las opciones de seguridad.
                        </p>
                    </div>
                </aside>

                {/* Contenido de cada sección */}
                <main className="min-w-0">
                    <section className="w-full max-w-3xl space-y-8">
                        {children}
                    </section>
                </main>
            </div>
        </div>
    );
}
