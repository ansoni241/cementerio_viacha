import { Head } from '@inertiajs/react';
import { MonitorCog, Palette } from 'lucide-react';

import AppearanceTabs from '@/components/appearance-tabs';
import Heading from '@/components/heading';
import { edit as editAppearance } from '@/routes/appearance';

export default function Appearance() {
    return (
        <>
            <Head title="Configuración de apariencia" />

            <div className="space-y-8">
                {/* Encabezado */}
                <Heading
                    variant="small"
                    title="Apariencia"
                    description="Personaliza la presentación visual del sistema según tus preferencias."
                />

                {/* Configuración de apariencia */}
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex items-center gap-3 border-b border-slate-200 bg-slate-50/70 px-5 py-4 dark:border-slate-800 dark:bg-slate-900/70">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400">
                            <MonitorCog className="size-5" />
                        </div>

                        <div className="min-w-0">
                            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                Preferencias visuales
                            </h2>

                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Selecciona cómo deseas visualizar la
                                plataforma.
                            </p>
                        </div>
                    </div>

                    <div className="space-y-5 p-5 sm:p-6">
                        <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/50">
                            <Palette className="mt-0.5 size-5 shrink-0 text-emerald-700 dark:text-emerald-400" />

                            <div>
                                <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                                    Tema de visualización
                                </p>

                                <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                                    Elige el tema que se aplicará a tu
                                    sesión. Puedes utilizar el modo claro,
                                    oscuro o mantener la apariencia según
                                    la configuración de tu dispositivo.
                                </p>
                            </div>
                        </div>

                        <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-700 sm:p-5">
                            <AppearanceTabs />
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

Appearance.layout = {
    breadcrumbs: [
        {
            title: 'Configuración de apariencia',
            href: editAppearance(),
        },
    ],
};
