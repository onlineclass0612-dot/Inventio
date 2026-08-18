<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $imageUrl = $this->image_url;
        if ($imageUrl) {
            if (!str_starts_with($imageUrl, 'http://') && !str_starts_with($imageUrl, 'https://')) {
                $imageUrl = url('storage/' . ltrim($imageUrl, '/'));
            }
        }

        return [
            'id' => $this->id,
            'product_code' => $this->product_code,
            'name' => $this->name,
            'category_id' => $this->category_id,
            'category' => new CategoryResource($this->whenLoaded('category')),
            'supplier_id' => $this->supplier_id,
            'supplier' => new SupplierResource($this->whenLoaded('supplier')),
            'purchase_price' => (float) $this->purchase_price,
            'selling_price' => (float) $this->selling_price,
            'stock' => (int) $this->stock,
            'min_stock' => (int) $this->min_stock,
            'status' => $this->status,
            'is_low_stock' => $this->stock <= $this->min_stock && $this->stock > 0,
            'is_out_of_stock' => $this->stock <= 0,
            'description' => $this->description,
            'image_url' => $imageUrl,
            'image_path' => $this->image_url,
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
