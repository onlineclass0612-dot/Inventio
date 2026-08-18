<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class IncomingGoodResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'reference_no' => $this->reference_no,
            'product_id' => $this->product_id,
            'product' => new ProductResource($this->whenLoaded('product')),
            'supplier_id' => $this->supplier_id,
            'supplier' => new SupplierResource($this->whenLoaded('supplier')),
            'user_id' => $this->user_id,
            'user' => new UserResource($this->whenLoaded('user')),
            'quantity' => (int) $this->quantity,
            'unit_cost' => $this->unit_cost ? (float) $this->unit_cost : null,
            'total_cost' => $this->unit_cost ? (float) ($this->unit_cost * $this->quantity) : null,
            'incoming_date' => $this->incoming_date?->format('Y-m-d'),
            'notes' => $this->notes,
            // Void tracking fields
            'is_voided' => (bool) $this->is_voided,
            'voided_at' => $this->voided_at?->toISOString(),
            'voided_by' => $this->voided_by,
            'voided_by_user' => new UserResource($this->whenLoaded('voidedBy')),
            'void_reason' => $this->void_reason,
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
