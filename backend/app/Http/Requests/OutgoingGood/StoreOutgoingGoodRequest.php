<?php

namespace App\Http\Requests\OutgoingGood;

use App\Models\Product;
use Illuminate\Foundation\Http\FormRequest;

class StoreOutgoingGoodRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'reference_no' => ['nullable', 'string', 'max:50', 'unique:outgoing_goods,reference_no'],
            'product_id' => ['required', 'exists:products,id'],
            'quantity' => [
                'required',
                'integer',
                'min:1',
                function ($attribute, $value, $fail) {
                    $productId = $this->input('product_id');
                    if ($productId) {
                        $product = Product::find($productId);
                        if ($product && $value > $product->stock) {
                            $fail("The requested quantity ({$value}) exceeds available on-hand stock ({$product->stock}).");
                        }
                    }
                },
            ],
            'unit_price' => ['nullable', 'numeric', 'min:0'],
            'recipient' => ['nullable', 'string', 'max:150'],
            'outgoing_date' => ['required', 'date'],
            'notes' => ['nullable', 'string'],
        ];
    }
}
