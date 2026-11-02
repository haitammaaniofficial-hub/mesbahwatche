<?php

namespace App\Http\Resources;

use App\Models\Address;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Address */
class AddressResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return $this->only(['id', 'label', 'full_name', 'phone', 'city', 'address_line', 'postal_code', 'is_default']);
    }
}
