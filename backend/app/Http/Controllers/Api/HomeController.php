<?php

namespace App\Http\Controllers\Api;

use App\Enums\BannerPlacement;
use App\Enums\ReviewStatus;
use App\Http\Controllers\Controller;
use App\Http\Resources\BannerResource;
use App\Http\Resources\CategoryResource;
use App\Http\Resources\CollectionResource;
use App\Http\Resources\ProductCardResource;
use App\Http\Resources\ReviewResource;
use App\Models\Banner;
use App\Models\Category;
use App\Models\Collection;
use App\Models\Product;
use App\Models\Review;
use App\Services\Settings\SettingsRepository;
use Illuminate\Http\JsonResponse;

/**
 * Aggregated payload for the home page so it renders from one request.
 */
class HomeController extends Controller
{
    public function __invoke(SettingsRepository $settings): JsonResponse
    {
        $banners = Banner::query()->live()->get()->groupBy(fn (Banner $b) => $b->placement->value);
        $featured = Collection::query()->active()->where('is_featured', true)->orderBy('position')->first();

        $reviews = Review::query()
            ->where('status', ReviewStatus::Approved)
            ->where('rating', '>=', 4)
            ->with('product:id,name,slug')
            ->latest()
            ->limit(9)
            ->get();

        return response()->json([
            'hero' => BannerResource::collection($banners->get(BannerPlacement::Hero->value, collect())),
            'promo' => BannerResource::collection($banners->get(BannerPlacement::Promo->value, collect())),
            'story' => BannerResource::collection($banners->get(BannerPlacement::Story->value, collect())),
            'social' => BannerResource::collection($banners->get(BannerPlacement::Social->value, collect())),
            'categories' => CategoryResource::collection($this->categoriesWithCover()),
            'featured_collection' => $featured ? [
                'collection' => new CollectionResource($featured),
                'products' => ProductCardResource::collection($featured->products()->visible()->forCard()->limit(8)->get()),
            ] : null,
            'best_sellers' => ProductCardResource::collection($this->bestSellers()),
            'new_arrivals' => ProductCardResource::collection(
                Product::query()->visible()->forCard()->orderByDesc('published_at')->orderByDesc('id')->limit(8)->get()
            ),
            'weekly_deals' => ProductCardResource::collection($this->weeklyDeals((bool) $settings->get('offer.trio_enabled', true))),
            'packs' => ProductCardResource::collection(
                Product::query()->visible()->forCard()->where('type', 'pack')->orderByDesc('is_featured')->orderByDesc('sales_count')->limit(4)->get()
            ),
            'reviews' => ReviewResource::collection($reviews),
            'review_stats' => [
                'count' => Review::query()->where('status', ReviewStatus::Approved)->count(),
                'average' => round((float) Review::query()->where('status', ReviewStatus::Approved)->avg('rating'), 1),
            ],
        ]);
    }

    /** Real sales first; until the store records any, featured then newest pieces so the section isn't empty. */
    private function bestSellers()
    {
        $query = Product::query()->visible()->forCard()
            ->orderByDesc('sales_count')->orderByDesc('is_featured')->orderByDesc('published_at')->orderByDesc('id')
            ->limit(8);

        return Product::query()->visible()->where('sales_count', '>', 0)->exists()
            ? $query->where('sales_count', '>', 0)->get()
            : $query->get();
    }

    /**
     * In-stock products with a real markdown, biggest discount first. With no
     * markdown running, the pieces eligible for the 1+1=3 offer (single
     * products, never packs) stand in, so no reduction is ever invented.
     */
    private function weeklyDeals(bool $trioEnabled)
    {
        $markdowns = Product::query()->visible()->forCard()
            ->whereHas('variants', fn ($q) => $q->where('is_active', true)
                ->whereNotNull('compare_at_price')
                ->whereColumn('compare_at_price', '>', 'price')
                ->where(fn ($s) => $s->where('track_inventory', false)->orWhere('stock', '>', 0)))
            ->orderByDesc('sales_count')
            ->limit(24)
            ->get()
            ->sortByDesc(function (Product $product) {
                $variant = $product->variants->sortBy(fn ($v) => (float) $v->price)->first();

                return $variant?->isOnSale() ? 1 - $variant->price / $variant->compare_at_price : 0;
            })
            ->take(8)
            ->values();

        if ($markdowns->isNotEmpty() || ! $trioEnabled) {
            return $markdowns;
        }

        return Product::query()->visible()->forCard()
            ->whereHas('variants', fn ($q) => $q->where('is_active', true)
                ->where(fn ($s) => $s->where('track_inventory', false)->orWhere('stock', '>', 0)))
            ->orderByDesc('is_featured')->orderByDesc('sales_count')->orderByDesc('published_at')->orderByDesc('id')
            ->limit(8)
            ->get();
    }

    /** Top-level categories; those without an image borrow one from a product. */
    private function categoriesWithCover()
    {
        return Category::query()->active()->whereNull('parent_id')->orderBy('position')->limit(8)->get()
            ->each(function (Category $category) {
                if ($category->image) {
                    return;
                }
                $product = Product::query()->visible()
                    ->whereHas('categories', fn ($q) => $q->whereIn('categories.id', $category->descendantIdsWithSelf()))
                    ->with('images')
                    ->orderByDesc('is_featured')
                    ->orderByDesc('sales_count')
                    ->first();
                $category->image = $product?->images->first()?->path;
            });
    }
}
