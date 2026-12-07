
import { Link, router } from '@inertiajs/react';
import {
    LogOut,
    Settings,
    UserRound,
    ChevronRight,
} from 'lucide-react';

import {
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';

import { UserInfo } from '@/components/user-info';
import { useMobileNavigation } from '@/hooks/use-mobile-navigation';
import { logout } from '@/routes';
import { edit } from '@/routes/profile';
import type { User } from '@/types';

type Props = {
    user: User;
};

export function UserMenuContent({ user }: Props) {
    const cleanup = useMobileNavigation();

    const handleLogout = () => {
        cleanup();
        router.flushAll();
    };

    return (
        <>
            {/* Información de la cuenta */}
            <DropdownMenuLabel className="p-2 font-normal">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/70">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-900 text-white shadow-sm dark:bg-emerald-700">
                            <UserRound className="h-5 w-5" />
                        </div>

                        <div className="min-w-0 flex-1">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-400">
                                Cuenta institucional
                            </p>

                            <div className="mt-1 min-w-0">
                                <UserInfo user={user} showEmail />
                            </div>
                        </div>
                    </div>
                </div>
            </DropdownMenuLabel>

            <DropdownMenuSeparator className="my-1" />

            {/* Opciones de cuenta */}
            <DropdownMenuGroup>
                <DropdownMenuLabel className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    Mi cuenta
                </DropdownMenuLabel>

                <DropdownMenuItem
                    asChild
                    className="mx-1 cursor-pointer rounded-lg px-3 py-2.5 focus:bg-emerald-50 focus:text-emerald-900 dark:focus:bg-emerald-950/50 dark:focus:text-emerald-300"
                >
                    <Link
                        href={edit()}
                        prefetch
                        onClick={cleanup}
                        className="flex w-full items-center gap-3"
                    >
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                            <Settings className="h-4 w-4" />
                        </div>

                        <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold">
                                Configuración del perfil
                            </p>

                            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                                Administra tu información personal
                            </p>
                        </div>

                        <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
                    </Link>
                </DropdownMenuItem>
            </DropdownMenuGroup>

            <DropdownMenuSeparator className="my-1" />

            {/* Cerrar sesión */}
            <DropdownMenuGroup>
                <DropdownMenuItem
                    asChild
                    className="mx-1 cursor-pointer rounded-lg px-3 py-2.5 text-red-700 focus:bg-red-50 focus:text-red-800 dark:text-red-400 dark:focus:bg-red-950/40 dark:focus:text-red-300"
                >
                    <Link
                        href={logout()}
                        as="button"
                        onClick={handleLogout}
                        data-test="logout-button"
                        className="flex w-full items-center gap-3"
                    >
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-400">
                            <LogOut className="h-4 w-4" />
                        </div>

                        <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold">
                                Cerrar sesión
                            </p>

                            <p className="mt-0.5 text-[11px] text-red-600/70 dark:text-red-400/70">
                                Finalizar tu acceso al sistema
                            </p>
                        </div>
                    </Link>
                </DropdownMenuItem>
            </DropdownMenuGroup>
        </>
    );
}
