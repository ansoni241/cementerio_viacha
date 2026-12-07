
import { Head } from '@inertiajs/react';
import {
    Pencil,
    ShieldCheck,
    UserRound,
} from 'lucide-react';

import AppLayout from '@/layouts/app-layout';
import Form from './Form';

import { index, edit } from '@/routes/contribuyentes';
import type { BreadcrumbItem } from '@/types';

type Contribuyente = {
    id: number;
    tipo_documento: string;
    numero_documento: string;
    nombres: string;
    apellidos: string;
    telefono: string | null;
    direccion: string | null;
    email: string | null;
    activo: boolean;
};

export default function Edit({
    contribuyente,
}: {
    contribuyente: Contribuyente;
}) {
    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: 'Contribuyentes',
            href: index().url,
        },
        {
            title: 'Editar contribuyente',
            href: edit(contribuyente.id).url,
        },
    ];

    return (
        <>
            <Head title="Editar contribuyente" />

            <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-4 sm:p-6">
                <div className="flex items-start gap-3">
                    <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-950 text-white shadow-sm dark:bg-emerald-900">
                        <Pencil className="size-6" />
                    </div>

                    <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                                Editar contribuyente
                            </h1>

                            <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
                                Edición
                            </span>
                        </div>

                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            Actualiza la información registrada del
                            contribuyente.
                        </p>
                    </div>
                </div>

                {/* Identificación del registro */}
                <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-center gap-3">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                            <UserRound className="size-5" />
                        </div>

                        <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                                {contribuyente.nombres}{' '}
                                {contribuyente.apellidos}
                            </p>

                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                {contribuyente.tipo_documento}:{' '}
                                {contribuyente.numero_documento}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span
                            className={`size-2 rounded-full ${
                                contribuyente.activo
                                    ? 'bg-emerald-500'
                                    : 'bg-red-500'
                            }`}
                        />
                        {contribuyente.activo
                            ? 'Registro activo'
                            : 'Registro inactivo'}
                    </div>
                </div>

                {/* Formulario */}
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-50 px-5 py-3.5 dark:border-slate-800 dark:bg-slate-950/60">
                        <ShieldCheck className="size-4 text-emerald-800 dark:text-emerald-400" />
                        <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                            Actualización de información institucional
                        </p>
                    </div>

                    <div className="p-4 sm:p-6">
                        <Form
                            contribuyente={contribuyente}
                            editando
                        />
                    </div>
                </div>

                <p className="text-center text-[11px] text-slate-400 dark:text-slate-500">
                    Gobierno Autónomo Municipal de Viacha · Cementerio General
                </p>
            </div>
        </>
    );
}
