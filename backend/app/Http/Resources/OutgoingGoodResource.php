<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OutgoingGoodResource extends JsonResource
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
            'user_id' => $this->user_id,
            'user' => new UserResource($this->whenLoaded('user')),
            'quantity' => (int) $this->quantity,
            'unit_price' => $this->unit_price ? (float) $this->unit_price : null,
            'total_price' => $this->unit_price ? (float) ($this->unit_price * $this->quantity) : null,
            'recipient' => $this->recipient,
            'outgoing_date' => $this->outgoing_date?->format('Y-m-d'),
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
