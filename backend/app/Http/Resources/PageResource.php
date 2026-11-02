<?php

namespace App\Http\Resources;

use App\Models\Page;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Page */
class PageResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'title' => $this->title,
            'body' => $this->body,
            'seo' => ['title' => $this->seo_title, 'description' => $this->seo_description],
            'is_published' => $this->is_published,
            'updated_at' => $this->updated_at,
        ];
    }
}
