<?php

namespace App\Http\Resources;

use App\Services\Pricing\Quote;
use App\Services\Pricing\QuoteLine;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Renders a cart together with its server-computed quote.
 *
 * @property Quote $resource
 */
class CartResource extends JsonResource
{
    public function __construct(Quote $quote, private readonly ?string $token = null)
    {
        parent::__construct($quote);
    }

    public function toArray(Request $request): array
    {
        $quote = $this->resource;

        return [
            'token' => $this->token,
            'items' => array_map(fn (QuoteLine $line) => [
                'id' => $line->cartItemId,
                'variant_id' => $line->variant->id,
                'product_id' => $line->variant->product_id,
                'name' => $line->variant->product->name,
                'slug' => $line->variant->product->slug,
                'variant_name' => $line->variant->name,
                'image' => ($img = $line->variant->product->images->first()) ? $img->url() : null,
                'unit_price' => $line->unitPrice,
                'compare_at_price' => $line->variant->isOnSale() ? Concerns::money($line->variant->compare_at_price) : null,
                'quantity' => $line->quantity,
                'max_quantity' => $line->variant->track_inventory ? min(10, max(0, $line->variant->stock)) : 10,
                'free_quantity' => $line->freeQuantity,
                'offer_eligible' => $line->offerEligible,
                'line_total' => $line->lineTotal,
                'issue' => $line->issue,
            ], $quote->lines),
            'item_count' => $quote->itemCount(),
            'coupon' => $quote->coupon ? [
                'code' => $quote->coupon->code,
                'description' => $quote->coupon->description,
            ] : null,
            'coupon_error' => $quote->couponError,
            'shipping_method' => $quote->shippingMethod ? [
                'id' => $quote->shippingMethod->id,
                'name' => $quote->shippingMethod->name,
                'estimated_delivery' => $quote->shippingMethod->estimated_delivery,
                'free_shipping_threshold' => Concerns::money($quote->shippingMethod->free_shipping_threshold),
            ] : null,
            'totals' => $quote->totals(),
            'has_issues' => $quote->hasIssues(),
        ];
    }
}
