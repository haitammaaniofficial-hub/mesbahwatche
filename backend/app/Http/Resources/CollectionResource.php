<?php

namespace App\Http\Resources;

use App\Models\Collection;
use App\Support\Media;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Collection */
class CollectionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'tagline' => $this->tagline,
            'description' => $this->description,
            'image' => Media::url($this->image),
            'image_path' => $this->when(Concerns::isAdmin($request), $this->image),
            'is_featured' => $this->is_featured,
            'is_active' => $this->is_active,
            'position' => $this->position,
            'products_count' => $this->whenCounted('products'),
            'product_ids' => $this->when(Concerns::isAdmin($request) && $this->relationLoaded('products'), fn () => $this->products->pluck('id')),
            'seo' => ['title' => $this->seo_title, 'description' => $this->seo_description],
        ];
    }
}
