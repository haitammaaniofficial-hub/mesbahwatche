<?php

namespace App\Http\Resources;

use App\Models\ProductVariant;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin ProductVariant */
class VariantResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $available = $this->availableQuantity();

        return [
            'id' => $this->id,
            'name' => $this->name,
            'sku' => $this->sku,
            'options' => (object) ($this->options ?? []),
            'price' => Concerns::money($this->price),
            'compare_at_price' => $this->isOnSale() ? Concerns::money($this->compare_at_price) : null,
            'in_stock' => $this->is_active && ($available === null || $available > 0),
            // Real remaining stock, only exposed when genuinely low.
            'low_stock' => $available !== null && $available > 0 && $available <= $this->low_stock_threshold ? $available : null,
            'max_quantity' => $available === null ? 10 : min(10, $available),
            $this->mergeWhen(Concerns::isAdmin($request), fn () => [
                'barcode' => $this->barcode,
                'stock' => $this->stock,
                'cost_price' => Concerns::money($this->cost_price),
                'raw_compare_at_price' => Concerns::money($this->compare_at_price),
                'low_stock_threshold' => $this->low_stock_threshold,
                'track_inventory' => $this->track_inventory,
                'is_active' => $this->is_active,
                'position' => $this->position,
            ]),
        ];
    }
}
