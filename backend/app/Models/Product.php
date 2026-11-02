<?php

namespace App\Models;

use App\Enums\Gender;
use App\Enums\ProductType;
use App\Enums\ReviewStatus;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\Cache;

class Product extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'brand_id', 'name', 'slug', 'type', 'gender', 'short_description', 'description', 'specifications', 'options',
        'video_url', 'is_active', 'is_featured', 'published_at', 'seo_title', 'seo_description',
    ];

    protected static function booted(): void
    {
        // Featuring or hiding a product can change who carries the best-seller label.
        static::saved(fn () => Cache::forget('catalog.best_seller_ids'));
        static::deleted(fn () => Cache::forget('catalog.best_seller_ids'));
    }

    /**
     * Ids labelled "Meilleure vente": the eight top sellers by recorded sales or,
     * until the shop records any sale, the pieces it features. Sales counts move
     * through direct increments, so the list is also refreshed every few minutes.
     *
     * @return list<int>
     */
    public static function bestSellerIds(): array
    {
        return once(fn () => Cache::remember('catalog.best_seller_ids', now()->addMinutes(5), function () {
            $sold = static::query()->visible()->where('sales_count', '>', 0)
                ->orderByDesc('sales_count')->orderByDesc('id')->limit(8)->pluck('id');

            return ($sold->isNotEmpty() ? $sold : static::query()->visible()->where('is_featured', true)->pluck('id'))->all();
        }));
    }

    protected function casts(): array
    {
        return [
            'type' => ProductType::class,
            'gender' => Gender::class,
            'specifications' => 'array',
            'options' => 'array',
            'is_active' => 'boolean',
            'is_featured' => 'boolean',
            'published_at' => 'datetime',
            'rating_avg' => 'float',
        ];
    }

    public function brand(): BelongsTo
    {
        return $this->belongsTo(Brand::class);
    }

    public function categories(): BelongsToMany
    {
        return $this->belongsToMany(Category::class);
    }

    public function collections(): BelongsToMany
    {
        return $this->belongsToMany(Collection::class);
    }

    public function tags(): BelongsToMany
    {
        return $this->belongsToMany(Tag::class);
    }

    public function variants(): HasMany
    {
        return $this->hasMany(ProductVariant::class)->orderBy('position');
    }

    public function images(): HasMany
    {
        return $this->hasMany(ProductImage::class)->orderBy('position');
    }

    public function packItems(): HasMany
    {
        return $this->hasMany(PackItem::class, 'pack_id')->orderBy('position');
    }

    public function reviews(): HasMany
    {
        return $this->hasMany(Review::class);
    }

    public function approvedReviews(): HasMany
    {
        return $this->reviews()->where('status', ReviewStatus::Approved);
    }

    /** Products visible on the storefront. */
    public function scopeVisible(Builder $query): void
    {
        $query->where('is_active', true)
            ->where(fn (Builder $q) => $q->whereNull('published_at')->orWhere('published_at', '<=', now()))
            ->whereHas('variants', fn (Builder $q) => $q->where('is_active', true));
    }

    /** Eager-loads what a product card needs, with price aggregates for sorting/filtering. */
    public function scopeForCard(Builder $query): void
    {
        $query->with([
            'images',
            'brand:id,name',
            'variants' => fn ($q) => $q->where('is_active', true),
        ])->withMin(['variants as min_price' => fn ($q) => $q->where('is_active', true)], 'price');
    }

    /** Puts sold-out products after every buyable one; apply before the chosen sort. */
    public function scopeInStockFirst(Builder $query): void
    {
        $query->withExists(['variants as has_stock' => fn ($q) => $q->where('is_active', true)
            ->where(fn ($s) => $s->where('track_inventory', false)->orWhere('stock', '>', 0))])
            ->orderByDesc('has_stock');
    }

    public function refreshRating(): void
    {
        $stats = $this->approvedReviews()->selectRaw('COUNT(*) as c, COALESCE(AVG(rating), 0) as a')->first();
        $this->forceFill([
            'reviews_count' => (int) $stats->c,
            'rating_avg' => round((float) $stats->a, 2),
        ])->saveQuietly();
    }
}
