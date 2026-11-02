<?php

namespace App\Http\Resources;

use App\Models\ShippingMethod;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin ShippingMethod */
class ShippingMethodResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'code' => $this->code,
            'name' => $this->name,
            'description' => $this->description,
            'fee' => Concerns::money($this->fee),
            'free_shipping_threshold' => Concerns::money($this->free_shipping_threshold),
            'estimated_delivery' => $this->estimated_delivery,
            'cities' => $this->cities ?? [],
            'is_active' => $this->when(Concerns::isAdmin($request), $this->is_active),
            'position' => $this->when(Concerns::isAdmin($request), $this->position),
        ];
    }
}
