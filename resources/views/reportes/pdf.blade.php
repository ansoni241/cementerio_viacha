<!DOCTYPE html>
<html lang="es">

<head>
    <meta charset="UTF-8">

    <title>Reporte institucional</title>

    <style>
        @page {
            margin: 25px 28px;
        }

        body {
            font-family: DejaVu Sans, sans-serif;
            font-size: 9px;
            color: #334155;
        }

        .header {
            border-bottom: 3px solid #047857;
            padding-bottom: 12px;
            margin-bottom: 18px;
        }

        .institution {
            color: #047857;
            font-size: 15px;
            font-weight: bold;
        }

        .subtitle {
            color: #475569;
            font-size: 10px;
            margin-top: 4px;
        }

        .report-title {
            margin-top: 18px;
            font-size: 17px;
            color: #0f172a;
            font-weight: bold;
        }

        .metadata {
            margin-top: 7px;
            line-height: 1.8;
            color: #64748b;
        }

        .section {
            margin-top: 19px;
            page-break-inside: avoid;
        }

        .section-title {
            font-size: 11px;
            font-weight: bold;
            color: #065f46;
            border-bottom: 1px solid #cbd5e1;
            padding-bottom: 6px;
            margin-bottom: 8px;
        }

        .summary {
            width: 100%;
            border-collapse: separate;
            border-spacing: 7px 0;
            margin: 0 -7px 10px;
        }

        .summary td {
            width: 33.33%;
            background: #f0fdf4;
            border: 1px solid #bbf7d0;
            padding: 12px;
            vertical-align: top;
        }

        .summary-label {
            color: #64748b;
            font-size: 8px;
        }

        .summary-value {
            display: block;
            margin-top: 6px;
            font-size: 15px;
            font-weight: bold;
            color: #065f46;
        }

        table.data {
            width: 100%;
            border-collapse: collapse;
            margin-top: 7px;
        }

        table.data th {
            background: #047857;
            color: #ffffff;
            font-weight: bold;
            text-align: left;
            padding: 7px 6px;
            font-size: 8px;
        }

        table.data td {
            border-bottom: 1px solid #e2e8f0;
            padding: 6px;
            font-size: 8px;
            vertical-align: top;
        }

        table.data tr:nth-child(even) td {
            background: #f8fafc;
        }

        .right {
            text-align: right !important;
        }

        .center {
            text-align: center !important;
        }

        .total {
            font-weight: bold;
            color: #065f46;
        }

        .empty {
            padding: 12px;
            color: #64748b;
            text-align: center;
            border: 1px solid #e2e8f0;
        }

        .note {
            margin-top: 18px;
            padding: 9px;
            background: #f8fafc;
            border-left: 3px solid #047857;
            color: #64748b;
            line-height: 1.6;
            font-size: 8px;
        }

        .footer {
            margin-top: 22px;
            padding-top: 7px;
            border-top: 1px solid #cbd5e1;
            color: #94a3b8;
            font-size: 8px;
            text-align: center;
        }
    </style>
</head>

<body>

    {{-- Encabezado institucional --}}
    <div class="header">
        <div class="institution">
            GOBIERNO AUTÓNOMO MUNICIPAL DE VIACHA
        </div>

        <div class="subtitle">
            Cementerio General de Viacha
        </div>

        <div class="report-title">
            REPORTE INSTITUCIONAL DE GESTIÓN
        </div>

        <div class="metadata">
            <strong>Periodo:</strong>
            {{ \Carbon\Carbon::parse($filtros['desde'])->format('d/m/Y') }}
            al
            {{ \Carbon\Carbon::parse($filtros['hasta'])->format('d/m/Y') }}

            <br>

            <strong>Método de pago:</strong>
            {{ $filtros['metodo_pago'] !== '' ? ucfirst($filtros['metodo_pago']) : 'Todos los métodos' }}

            <br>

            <strong>Generado por:</strong>
            {{ $usuario }}

            <br>

            <strong>Fecha de generación:</strong>
            {{ $generadoEn }}
        </div>
    </div>

    {{-- Resumen general --}}
    <div class="section">
        <div class="section-title">
            1. RESUMEN GENERAL
        </div>

        <table class="summary">
            <tr>
                <td>
                    <span class="summary-label">
                        Recaudación registrada
                    </span>

                    <span class="summary-value">
                        Bs {{ number_format($resumen['importe_recaudado'], 2, ',', '.') }}
                    </span>
                </td>

                <td>
                    <span class="summary-label">
                        Cantidad de pagos
                    </span>

                    <span class="summary-value">
                        {{ number_format($resumen['total_pagos']) }}
                    </span>
                </td>

                <td>
                    <span class="summary-label">
                        Operaciones del periodo
                    </span>

                    <span class="summary-value">
                        {{ number_format($resumen['total_operaciones']) }}
                    </span>
                </td>
            </tr>
        </table>
    </div>

    {{-- Recaudación por método --}}
    <div class="section">
        <div class="section-title">
            2. RECAUDACIÓN POR MÉTODO DE PAGO
        </div>

        @if (count($metodosPago) > 0)
            <table class="data">
                <thead>
                    <tr>
                        <th>Método de pago</th>
                        <th class="right">Cantidad</th>
                        <th class="right">Importe (Bs)</th>
                    </tr>
                </thead>

                <tbody>
                    @foreach ($metodosPago as $metodo)
                        <tr>
                            <td>{{ ucfirst(str_replace('_', ' ', $metodo['metodo_pago'])) }}</td>

                            <td class="right">
                                {{ number_format($metodo['cantidad']) }}
                            </td>

                            <td class="right">
                                {{ number_format($metodo['importe_total'], 2, ',', '.') }}
                            </td>
                        </tr>
                    @endforeach
                </tbody>
            </table>
        @else
            <div class="empty">
                No existen pagos para los filtros seleccionados.
            </div>
        @endif
    </div>

    {{-- Recaudación diaria --}}
    <div class="section">
        <div class="section-title">
            3. RECAUDACIÓN DIARIA
        </div>

        @if (count($recaudacionDiaria) > 0)
            <table class="data">
                <thead>
                    <tr>
                        <th>Fecha</th>
                        <th class="right">Cantidad de pagos</th>
                        <th class="right">Importe (Bs)</th>
                    </tr>
                </thead>

                <tbody>
                    @foreach ($recaudacionDiaria as $dia)
                        <tr>
                            <td>
                                {{ \Carbon\Carbon::parse($dia['fecha'])->format('d/m/Y') }}
                            </td>

                            <td class="right">
                                {{ number_format($dia['cantidad']) }}
                            </td>

                            <td class="right">
                                {{ number_format($dia['importe_total'], 2, ',', '.') }}
                            </td>
                        </tr>
                    @endforeach
                </tbody>
            </table>
        @else
            <div class="empty">
                No existen movimientos de recaudación.
            </div>
        @endif
    </div>

    {{-- Operaciones --}}
    <div class="section">
        <div class="section-title">
            4. OPERACIONES POR ESTADO
        </div>

        @if (count($operacionesPorEstado) > 0)
            <table class="data">
                <thead>
                    <tr>
                        <th>Estado</th>
                        <th class="right">Cantidad</th>
                        <th class="right">Importe (Bs)</th>
                    </tr>
                </thead>

                <tbody>
                    @foreach ($operacionesPorEstado as $operacion)
                        <tr>
                            <td>
                                {{ ucfirst(str_replace('_', ' ', $operacion['estado'])) }}
                            </td>

                            <td class="right">
                                {{ number_format($operacion['cantidad']) }}
                            </td>

                            <td class="right">
                                {{ number_format($operacion['importe_total'], 2, ',', '.') }}
                            </td>
                        </tr>
                    @endforeach
                </tbody>
            </table>
        @else
            <div class="empty">
                No existen operaciones para el periodo.
            </div>
        @endif
    </div>

    {{-- Servicios --}}
    <div class="section">
        <div class="section-title">
            5. SERVICIOS INCLUIDOS EN LAS OPERACIONES
        </div>

        @if (count($servicios) > 0)
            <table class="data">
                <thead>
                    <tr>
                        <th>Código</th>
                        <th>Servicio</th>
                        <th>Categoría</th>
                        <th class="right">Cantidad</th>
                        <th class="right">Importe (Bs)</th>
                    </tr>
                </thead>

                <tbody>
                    @foreach ($servicios as $servicio)
                        <tr>
                            <td>{{ $servicio['codigo'] ?: '-' }}</td>
                            <td>{{ $servicio['nombre'] }}</td>
                            <td>{{ $servicio['categoria'] }}</td>

                            <td class="right">
                                {{ number_format($servicio['cantidad']) }}
                            </td>

                            <td class="right">
                                {{ number_format($servicio['importe_servicios'], 2, ',', '.') }}
                            </td>
                        </tr>
                    @endforeach
                </tbody>
            </table>
        @else
            <div class="empty">
                No existen servicios para el periodo.
            </div>
        @endif
    </div>

    {{-- Detalle de pagos --}}
    <div class="section">
        <div class="section-title">
            6. DETALLE DE PAGOS REGISTRADOS
        </div>

        @if ($pagos->count() > 0)
            <table class="data">
                <thead>
                    <tr>
                        <th>Número de recibo</th>
                        <th>Fecha</th>
                        <th>Operación</th>
                        <th>Contribuyente</th>
                        <th>Método</th>
                        <th class="right">Importe (Bs)</th>
                    </tr>
                </thead>

                <tbody>
                    @foreach ($pagos as $pago)
                        <tr>
                            <td>{{ $pago->numero_recibo }}</td>

                            <td>
                                {{ $pago->fecha_pago?->format('d/m/Y H:i') }}
                            </td>

                            <td>
                                @foreach ($pago->aplicacionesPago as $aplicacion)
                                    {{ $aplicacion->operacion?->numero_operacion ?? 'Sin operación' }}

                                    @if (!$loop->last)
                                        <br>
                                    @endif
                                @endforeach
                            </td>

                            <td>
                                @foreach ($pago->aplicacionesPago as $aplicacion)
                                    @php
                                        $contribuyente = $aplicacion->operacion?->contribuyente;
                                    @endphp

                                    {{ $contribuyente ? trim($contribuyente->nombres . ' ' . $contribuyente->apellidos) : 'Sin contribuyente' }}

                                    @if (!$loop->last)
                                        <br>
                                    @endif
                                @endforeach
                            </td>

                            <td>
                                {{ ucfirst(str_replace('_', ' ', $pago->metodo_pago)) }}
                            </td>

                            <td class="right">
                                {{ number_format($pago->importe, 2, ',', '.') }}
                            </td>
                        </tr>
                    @endforeach
                </tbody>
            </table>
        @else
            <div class="empty">
                No existen pagos registrados para el periodo.
            </div>
        @endif
    </div>

    <div class="note">
        <strong>Nota:</strong>
        La recaudación corresponde exclusivamente a pagos registrados,
        según la fecha de pago. Los importes de servicios corresponden
        a los subtotales de los detalles de las operaciones y no
        representan necesariamente dinero ya recaudado.
    </div>

    <div class="footer">
        Gobierno Autónomo Municipal de Viacha |
        Cementerio General de Viacha |
        Sistema de gestión institucional
    </div>

</body>

</html>
