<?php

namespace App\Http\Resources;

use App\Models\Banner;
use App\Support\Media;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Banner */
class BannerResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $admin = Concerns::isAdmin($request);

        return [
            'id' => $this->id,
            'placement' => $this->placement->value,
            'eyebrow' => $this->eyebrow,
            'title' => $this->title,
            'subtitle' => $this->subtitle,
            'cta_label' => $this->cta_label,
            'cta_url' => $this->cta_url,
            'image' => Media::url($this->image),
            'mobile_image' => Media::url($this->mobile_image),
            'theme' => $this->theme,
            $this->mergeWhen($admin, fn () => [
                'image_path' => $this->image,
                'mobile_image_path' => $this->mobile_image,
                'position' => $this->position,
                'is_active' => $this->is_active,
                'starts_at' => $this->starts_at,
                'ends_at' => $this->ends_at,
            ]),
        ];
    }
}
