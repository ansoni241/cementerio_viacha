<?php

namespace App\Exports\Reportes;

use Maatwebsite\Excel\Concerns\Export;
use Maatwebsite\Excel\Concerns\WithMultipleSheets;

class ReporteExcelExport implements Export, WithMultipleSheets
{
    public function __construct(
        private array $datos,
    ) {
    }

    public function sheets(): array
    {
        return [
            new ReporteArraySheet(
                'Resumen',
                [
                    'Sección',
                    'Concepto',
                    'Cantidad',
                    'Importe (BOB)',
                ],
                $this->datos['resumen']
            ),

            new ReporteArraySheet(
                'Pagos',
                [
                    'Número de recibo',
                    'Fecha de pago',
                    'Operación',
                    'Contribuyente',
                    'Método de pago',
                    'Referencia',
                    'Estado',
                    'Importe (BOB)',
                ],
                $this->datos['pagos']
            ),

            new ReporteArraySheet(
                'Operaciones',
                [
                    'Estado',
                    'Cantidad',
                    'Importe de operaciones (BOB)',
                ],
                $this->datos['operaciones']
            ),

            new ReporteArraySheet(
                'Servicios',
                [
                    'Código',
                    'Servicio',
                    'Categoría',
                    'Cantidad de detalles',
                    'Importe de servicios (BOB)',
                ],
                $this->datos['servicios']
            ),
        ];
    }
}
