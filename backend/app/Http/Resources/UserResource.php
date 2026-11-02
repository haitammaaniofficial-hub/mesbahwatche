<?php

namespace App\Http\Resources;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin User */
class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'phone' => $this->phone,
            'role' => $this->role->value,
            'marketing_opt_in' => $this->marketing_opt_in,
            'created_at' => $this->created_at,
            $this->mergeWhen(Concerns::isAdmin($request), fn () => [
                'is_active' => $this->is_active,
                'last_login_at' => $this->last_login_at,
                'orders_count' => $this->whenCounted('orders'),
                'orders_sum_total' => $this->when(isset($this->orders_sum_total), fn () => Concerns::money($this->orders_sum_total)),
            ]),
        ];
    }
}
