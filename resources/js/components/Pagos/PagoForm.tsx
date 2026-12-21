
import { useForm } from '@inertiajs/react';

interface PagoFormProps {
    operacionId: number;
    saldoPendiente: string | number;
}

function obtenerFechaHoraLocal(): string {
    const ahora = new Date();

    const completar = (valor: number) =>
        String(valor).padStart(2, '0');

    return [
        `${ahora.getFullYear()}-${completar(ahora.getMonth() + 1)}-${completar(ahora.getDate())}`,
        `${completar(ahora.getHours())}:${completar(ahora.getMinutes())}`,
    ].join('T');
}

export default function PagoForm({
    operacionId,
    saldoPendiente,
}: PagoFormProps) {
    const saldo = Number(saldoPendiente);

    const {
        data,
        setData,
        post,
        processing,
        errors,
        reset,
    } = useForm({
        fecha_pago: obtenerFechaHoraLocal(),
        importe: '',
        metodo_pago: 'efectivo',
        referencia: '',
        observaciones: '',
    });

    function submit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();

        post(`/operaciones/${operacionId}/pagos`, {
            preserveScroll: true,
            onSuccess: () => {
                reset(
                    'importe',
                    'referencia',
                    'observaciones',
                );
            },
        });
    }

    if (saldo <= 0) {
        return (
            <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800">
                Esta operación no tiene saldo pendiente.
            </div>
        );
    }

    return (
        <form onSubmit={submit} className="space-y-4">
            <div>
                <p className="text-sm text-muted-foreground">
                    Saldo pendiente
                </p>

                <p className="text-2xl font-semibold">
                    Bs {saldo.toFixed(2)}
                </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div>
                    <label
                        htmlFor="fecha_pago"
                        className="mb-1 block text-sm font-medium"
                    >
                        Fecha del pago
                    </label>

                    <input
                        id="fecha_pago"
                        type="datetime-local"
                        required
                        value={data.fecha_pago}
                        onChange={(e) =>
                            setData('fecha_pago', e.target.value)
                        }
                        disabled={processing}
                        className="w-full rounded-md border bg-background px-3 py-2"
                    />

                    {errors.fecha_pago && (
                        <p className="mt-1 text-sm text-red-600">
                            {errors.fecha_pago}
                        </p>
                    )}
                </div>

                <div>
                    <label
                        htmlFor="importe"
                        className="mb-1 block text-sm font-medium"
                    >
                        Importe (Bs)
                    </label>

                    <input
                        id="importe"
                        type="number"
                        min="0.01"
                        max={saldo.toFixed(2)}
                        step="0.01"
                        required
                        value={data.importe}
                        onChange={(e) =>
                            setData('importe', e.target.value)
                        }
                        placeholder={`Máximo ${saldo.toFixed(2)}`}
                        disabled={processing}
                        className="w-full rounded-md border bg-background px-3 py-2"
                    />

                    {errors.importe && (
                        <p className="mt-1 text-sm text-red-600">
                            {errors.importe}
                        </p>
                    )}
                </div>

                <div>
                    <label
                        htmlFor="metodo_pago"
                        className="mb-1 block text-sm font-medium"
                    >
                        Método de pago
                    </label>

                    <select
                        id="metodo_pago"
                        required
                        value={data.metodo_pago}
                        onChange={(e) =>
                            setData('metodo_pago', e.target.value)
                        }
                        disabled={processing}
                        className="w-full rounded-md border bg-background px-3 py-2"
                    >
                        <option value="efectivo">Efectivo</option>
                        <option value="transferencia">
                            Transferencia bancaria
                        </option>
                        <option value="deposito">
                            Depósito bancario
                        </option>
                        <option value="cheque">Cheque</option>
                        <option value="otro">Otro</option>
                    </select>

                    {errors.metodo_pago && (
                        <p className="mt-1 text-sm text-red-600">
                            {errors.metodo_pago}
                        </p>
                    )}
                </div>

                <div>
                    <label
                        htmlFor="referencia"
                        className="mb-1 block text-sm font-medium"
                    >
                        Referencia o número de comprobante
                    </label>

                    <input
                        id="referencia"
                        value={data.referencia}
                        onChange={(e) =>
                            setData('referencia', e.target.value)
                        }
                        maxLength={150}
                        disabled={processing}
                        className="w-full rounded-md border bg-background px-3 py-2"
                    />

                    {errors.referencia && (
                        <p className="mt-1 text-sm text-red-600">
                            {errors.referencia}
                        </p>
                    )}
                </div>
            </div>

            <div>
                <label
                    htmlFor="observaciones_pago"
                    className="mb-1 block text-sm font-medium"
                >
                    Observaciones
                </label>

                <textarea
                    id="observaciones_pago"
                    value={data.observaciones}
                    onChange={(e) =>
                        setData('observaciones', e.target.value)
                    }
                    maxLength={1000}
                    rows={3}
                    disabled={processing}
                    className="w-full rounded-md border bg-background px-3 py-2"
                />

                {errors.observaciones && (
                    <p className="mt-1 text-sm text-red-600">
                        {errors.observaciones}
                    </p>
                )}
            </div>

            <button
                type="submit"
                disabled={processing}
                className="rounded-md bg-green-800 px-4 py-2 font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
                {processing
                    ? 'Registrando pago...'
                    : 'Registrar pago'}
            </button>
        </form>
    );
}
