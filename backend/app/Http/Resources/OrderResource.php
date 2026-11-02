<?php

namespace App\Http\Resources;

use App\Models\Order;
use App\Support\Media;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Order */
class OrderResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $admin = Concerns::isAdmin($request);

        return [
            'id' => $this->when($admin, $this->id),
            'number' => $this->number,
            'status' => $this->status->value,
            'status_label' => $this->status->label(),
            'payment_method' => $this->payment_method,
            'payment_status' => $this->payment_status->value,
            'customer' => [
                'name' => $this->customer_name,
                'phone' => $this->customer_phone,
                'email' => $this->customer_email,
            ],
            'shipping_address' => [
                'city' => $this->city,
                'address_line' => $this->address_line,
            ],
            'notes' => $this->notes,
            'shipping_method' => $this->shipping_method_name,
            'shipping_fee_pending' => $this->shipping_fee_pending,
            'carrier' => $this->carrier,
            'tracking_number' => $this->tracking_number,
            'coupon_code' => $this->coupon_code,
            'totals' => [
                'subtotal' => Concerns::money($this->subtotal),
                'offer_discount' => Concerns::money($this->offer_discount),
                'discount' => Concerns::money($this->discount_total - $this->offer_discount),
                'shipping' => Concerns::money($this->shipping_total),
                'tax' => Concerns::money($this->tax_total),
                'total' => Concerns::money($this->total),
                'currency' => $this->currency,
            ],
            'items' => $this->whenLoaded('items', fn () => $this->items->map(fn ($item) => [
                'id' => $item->id,
                'product_id' => $item->product_id,
                'product_slug' => $item->relationLoaded('product') ? $item->product?->slug : null,
                'name' => $item->product_name,
                'variant_name' => $item->variant_name,
                'sku' => $item->sku,
                'image' => Media::url($item->image),
                'unit_price' => Concerns::money($item->unit_price),
                'quantity' => $item->quantity,
                'free_quantity' => $item->free_quantity,
                'line_total' => Concerns::money($item->line_total),
            ])),
            'items_count' => $this->whenCounted('items'),
            'history' => $this->whenLoaded('histories', fn () => $this->histories->map(fn ($h) => [
                'from' => $h->from_status?->value,
                'to' => $h->to_status->value,
                'label' => $h->to_status->label(),
                'note' => $h->note,
                'by' => $admin ? $h->user?->name : null,
                'at' => $h->created_at,
            ])),
            'timestamps' => [
                'placed_at' => $this->created_at,
                'confirmed_at' => $this->confirmed_at,
                'shipped_at' => $this->shipped_at,
                'delivered_at' => $this->delivered_at,
                'cancelled_at' => $this->cancelled_at,
                'refunded_at' => $this->refunded_at,
            ],
            $this->mergeWhen($admin, fn () => [
                'user_id' => $this->user_id,
                'admin_notes' => $this->admin_notes,
                'cancellation_reason' => $this->cancellation_reason,
                'attribution' => $this->attribution,
                'allowed_transitions' => array_map(fn ($s) => ['value' => $s->value, 'label' => $s->label()], $this->status->allowedTransitions()),
                'customer_orders_count' => $this->when(isset($this->customer_orders_count), $this->customer_orders_count ?? null),
            ]),
        ];
    }
}
