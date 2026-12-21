<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StorePagoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'fecha_pago' => [
                'required',
                'date',
            ],

            'importe' => [
                'required',
                'numeric',
                'gt:0',
                'decimal:0,2',
            ],

            'metodo_pago' => [
                'required',
                'string',
                'max:40',
                Rule::in([
                    'efectivo',
                    'transferencia',
                    'deposito',
                    'cheque',
                    'otro',
                ]),
            ],

            'referencia' => [
                'nullable',
                'string',
                'max:150',
            ],

            'observaciones' => [
                'nullable',
                'string',
                'max:1000',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'fecha_pago.required' =>
                'La fecha del pago es obligatoria.',

            'fecha_pago.date' =>
                'La fecha del pago no tiene un formato válido.',

            'importe.required' =>
                'El importe es obligatorio.',

            'importe.numeric' =>
                'El importe debe ser numérico.',

            'importe.gt' =>
                'El importe debe ser mayor que cero.',

            'importe.decimal' =>
                'El importe admite como máximo dos decimales.',

            'metodo_pago.required' =>
                'Selecciona el método de pago.',

            'metodo_pago.max' =>
                'El método de pago no puede superar 40 caracteres.',

            'metodo_pago.in' =>
                'El método de pago seleccionado no es válido.',

            'referencia.max' =>
                'La referencia no puede superar los 150 caracteres.',

            'observaciones.max' =>
                'Las observaciones no pueden superar los 1000 caracteres.',
        ];
    }
}
