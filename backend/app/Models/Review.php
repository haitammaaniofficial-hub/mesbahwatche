<?php

namespace App\Models;

use App\Enums\ReviewStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Review extends Model
{
    protected $fillable = [
        'product_id', 'user_id', 'order_id', 'author_name', 'city', 'rating', 'title', 'body', 'status', 'is_verified_purchase', 'admin_reply',
    ];

    protected function casts(): array
    {
        return ['status' => ReviewStatus::class, 'is_verified_purchase' => 'boolean', 'rating' => 'integer'];
    }

    protected static function booted(): void
    {
        $refresh = fn (Review $review) => Product::withTrashed()->find($review->product_id)?->refreshRating();
        static::saved($refresh);
        static::deleted($refresh);
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class)->withTrashed();
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
