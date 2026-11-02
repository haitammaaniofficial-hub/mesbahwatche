<?php

namespace App\Http\Resources;

use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Product */
class ProductCardResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $variants = $this->relationLoaded('variants') ? $this->variants->where('is_active', true) : collect();
        $cheapest = $variants->sortBy(fn ($v) => (float) $v->price)->first();
        $images = $this->relationLoaded('images') ? $this->images : collect();
        $left = $variants->isNotEmpty() && $variants->every(fn ($v) => $v->track_inventory) ? $variants->sum(fn ($v) => $v->availableQuantity()) : null;

        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'type' => $this->type->value,
            'gender' => $this->gender->value,
            'short_description' => $this->short_description,
            'brand_name' => $this->relationLoaded('brand') ? $this->brand?->name : null,
            'price' => Concerns::money($cheapest?->price ?? $this->min_price),
            'compare_at_price' => $cheapest?->isOnSale() ? Concerns::money($cheapest->compare_at_price) : null,
            'has_price_range' => $variants->pluck('price')->map(fn ($p) => (float) $p)->unique()->count() > 1,
            'currency' => 'MAD',
            'image' => $images->first() ? new ImageResource($images->first()) : null,
            'hover_image' => $images->get(1) ? new ImageResource($images->get(1)) : null,
            'rating_avg' => $this->reviews_count > 0 ? $this->rating_avg : null,
            'reviews_count' => $this->reviews_count,
            'in_stock' => $variants->contains(fn ($v) => ! $v->track_inventory || $v->stock > 0),
            // Real remaining stock, only exposed when genuinely low.
            'low_stock' => $left !== null && $left > 0 && $left <= $variants->max('low_stock_threshold') ? $left : null,
            'is_new' => $this->published_at !== null && $this->published_at->gt(now()->subDays(30)),
            'is_featured' => $this->is_featured,
            'is_best_seller' => in_array($this->id, Product::bestSellerIds(), true),
            'default_variant_id' => $variants->count() === 1 ? $variants->first()->id : null,
            'variants_count' => $variants->count(),
            $this->mergeWhen(Concerns::isAdmin($request), fn () => [
                'is_active' => $this->is_active,
                'stock_total' => $variants->sum('stock'),
                'sales_count' => $this->sales_count,
                'sku' => $variants->first()?->sku,
                'created_at' => $this->created_at,
            ]),
        ];
    }
}
