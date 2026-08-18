<?php

namespace App\Http\Requests\IncomingGood;

use Illuminate\Foundation\Http\FormRequest;

class StoreIncomingGoodRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'reference_no' => ['nullable', 'string', 'max:50', 'unique:incoming_goods,reference_no'],
            'product_id' => ['required', 'exists:products,id'],
            'supplier_id' => ['nullable', 'exists:suppliers,id'],
            'quantity' => ['required', 'integer', 'min:1'],
            'unit_cost' => ['nullable', 'numeric', 'min:0'],
            'incoming_date' => ['required', 'date'],
            'notes' => ['nullable', 'string'],
        ];
    }
}
