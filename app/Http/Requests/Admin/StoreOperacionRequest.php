<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreOperacionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'contribuyente_id' => [
                'required',
                'integer',
                Rule::exists('contribuyentes', 'id')
                    ->where('activo', true)
                    ->whereNull('deleted_at'),
            ],

            'difunto_id' => [
                'nullable',
                'integer',
                Rule::exists('difuntos', 'id')
                    ->whereNull('deleted_at'),
            ],

            'fecha_operacion' => [
                'required',
                'date',
            ],

            'observaciones' => [
                'nullable',
                'string',
                'max:2000',
            ],

            'detalles' => [
                'required',
                'array',
                'min:1',
            ],

            'detalles.*.tipo_servicio_id' => [
                'required',
                'integer',
                Rule::exists('tipo_servicios', 'id')
                    ->where('activo', true)
                    ->whereNull('deleted_at'),
            ],

            'detalles.*.espacio_id' => [
                'nullable',
                'integer',
                Rule::exists('espacios', 'id')
                    ->whereNull('deleted_at'),
            ],

            'detalles.*.descripcion' => [
                'nullable',
                'string',
                'max:255',
            ],

            'detalles.*.cantidad' => [
                'required',
                'integer',
                'min:1',
                'max:10000',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'contribuyente_id.required' =>
                'Debe seleccionar un contribuyente.',

            'contribuyente_id.exists' =>
                'El contribuyente seleccionado no existe, está inactivo o fue eliminado.',

            'difunto_id.exists' =>
                'El difunto seleccionado no existe o fue eliminado.',

            'fecha_operacion.required' =>
                'Debe indicar la fecha de la operación.',

            'detalles.required' =>
                'Debe agregar al menos un servicio.',

            'detalles.min' =>
                'Debe agregar al menos un servicio.',

            'detalles.*.tipo_servicio_id.exists' =>
                'Uno de los servicios seleccionados no existe, está inactivo o fue eliminado.',

            'detalles.*.espacio_id.exists' =>
                'Uno de los espacios seleccionados no existe o fue eliminado.',

            'detalles.*.descripcion.max' =>
                'La descripción adicional no puede superar los 255 caracteres.',

            'detalles.*.cantidad.min' =>
                'La cantidad debe ser mayor que cero.',
        ];
    }
}
