<?php

namespace App\Http\Resources;

use App\Models\Product;
use Illuminate\Http\Request;

/** @mixin Product */
class ProductResource extends ProductCardResource
{
    public function toArray(Request $request): array
    {
        $admin = Concerns::isAdmin($request);

        return [
            ...parent::toArray($request),
            'description' => $this->description,
            'specifications' => $this->specifications ?? [],
            'options' => $this->options ?? [],
            'video_url' => $this->video_url,
            'images' => ImageResource::collection($this->whenLoaded('images')),
            'variants' => VariantResource::collection(
                $admin ? $this->whenLoaded('variants') : $this->variants->where('is_active', true)->values()
            ),
            'brand' => $this->whenLoaded('brand', fn () => $this->brand ? ['id' => $this->brand->id, 'name' => $this->brand->name, 'slug' => $this->brand->slug] : null),
            'categories' => $this->whenLoaded('categories', fn () => $this->categories->map->only(['id', 'name', 'slug', 'parent_id'])->values()),
            'collections' => $this->whenLoaded('collections', fn () => $this->collections->map->only(['id', 'name', 'slug'])->values()),
            'tags' => $this->whenLoaded('tags', fn () => $this->tags->pluck('name')->values()),
            'pack_items' => $this->whenLoaded('packItems', fn () => $this->packItems->map(fn ($item) => [
                'quantity' => $item->quantity,
                'product' => $item->product ? new ProductCardResource($item->product) : null,
            ])->values()),
            'seo' => [
                'title' => $this->seo_title,
                'description' => $this->seo_description,
            ],
            'published_at' => $this->published_at,
            $this->mergeWhen($admin, fn () => [
                'brand_id' => $this->brand_id,
                'category_ids' => $this->categories->pluck('id'),
                'collection_ids' => $this->collections->pluck('id'),
                'pack_product_ids' => $this->packItems->pluck('product_id'),
                'updated_at' => $this->updated_at,
            ]),
        ];
    }
}
