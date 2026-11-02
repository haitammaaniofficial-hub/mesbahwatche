<?php

namespace App\Http\Resources;

use App\Models\Review;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Review */
class ReviewResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'author_name' => $this->author_name,
            'city' => $this->city,
            'rating' => $this->rating,
            'title' => $this->title,
            'body' => $this->body,
            'is_verified_purchase' => $this->is_verified_purchase,
            'admin_reply' => $this->admin_reply,
            'created_at' => $this->created_at,
            'product' => $this->whenLoaded('product', fn () => $this->product ? [
                'id' => $this->product->id,
                'name' => $this->product->name,
                'slug' => $this->product->slug,
            ] : null),
            $this->mergeWhen(Concerns::isAdmin($request), fn () => [
                'status' => $this->status->value,
                'user_id' => $this->user_id,
                'order_id' => $this->order_id,
            ]),
        ];
    }
}
