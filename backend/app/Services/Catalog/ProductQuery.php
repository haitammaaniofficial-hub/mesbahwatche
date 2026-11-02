<?php

namespace App\Services\Catalog;

use App\Models\Category;
use App\Models\Collection;
use App\Models\Product;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;

/**
 * Builds the product listing query from request filters. Shared by the
 * storefront listing and the admin product table.
 */
class ProductQuery
{
    public const SORTS = ['featured', 'newest', 'price_asc', 'price_desc', 'best_selling', 'rating', 'name'];

    /** @return Builder<Product> */
    public function build(Request $request, bool $storefront = true): Builder
    {
        $query = Product::query();
        if ($storefront) {
            $query->visible();
        }
        $query->forCard();

        if ($search = trim((string) $request->query('q', ''))) {
            $query->where(function (Builder $q) use ($search) {
                $like = '%'.addcslashes($search, '%_\\').'%';
                $q->where('name', 'like', $like)
                    ->orWhere('short_description', 'like', $like)
                    ->orWhereHas('variants', fn ($v) => $v->where('sku', 'like', $like)->orWhere('barcode', $search))
                    ->orWhereHas('tags', fn ($t) => $t->where('name', 'like', $like));
            });
        }

        if ($gender = $request->query('gender')) {
            $genders = $gender === 'unisex' ? ['unisex'] : [$gender, 'unisex'];
            $query->whereIn('gender', $genders);
        }

        if ($type = $request->query('type')) {
            $query->where('type', $type);
        }

        if ($categorySlug = $request->query('category')) {
            $category = Category::query()->where('slug', $categorySlug)->first();
            $ids = $category ? $category->descendantIdsWithSelf() : [0];
            $query->whereHas('categories', fn ($c) => $c->whereIn('categories.id', $ids));
        }

        if ($collectionSlug = $request->query('collection')) {
            $collectionId = Collection::query()->where('slug', $collectionSlug)->value('id') ?? 0;
            $query->whereHas('collections', fn ($c) => $c->where('collections.id', $collectionId));
        }

        if ($brand = $request->query('brand')) {
            $query->whereHas('brand', fn ($b) => $b->where('slug', $brand));
        }

        if ($request->boolean('on_sale')) {
            $query->whereHas('variants', fn ($v) => $v->where('is_active', true)
                ->whereNotNull('compare_at_price')
                ->whereColumn('compare_at_price', '>', 'price'));
        }

        if ($request->boolean('in_stock')) {
            $query->whereHas('variants', fn ($v) => $v->where('is_active', true)
                ->where(fn ($s) => $s->where('track_inventory', false)->orWhere('stock', '>', 0)));
        }

        $min = $request->query('min_price');
        $max = $request->query('max_price');
        if (is_numeric($min) || is_numeric($max)) {
            $query->whereHas('variants', function ($v) use ($min, $max) {
                $v->where('is_active', true);
                if (is_numeric($min)) {
                    $v->where('price', '>=', (float) $min);
                }
                if (is_numeric($max)) {
                    $v->where('price', '<=', (float) $max);
                }
            });
        }

        if (! $storefront) {
            if ($request->filled('status')) {
                $query->where('is_active', $request->query('status') === 'active');
            }
            if ($request->query('stock') === 'low') {
                $query->whereHas('variants', fn ($v) => $v->where('track_inventory', true)->whereColumn('stock', '<=', 'low_stock_threshold'));
            }
        }

        if ($storefront) {
            // Sold-out pieces sink to the last pages whatever the chosen sort.
            $query->inStockFirst();
        }

        return $this->sort($query, (string) $request->query('sort', 'featured'));
    }

    /** @param Builder<Product> $query */
    private function sort(Builder $query, string $sort): Builder
    {
        return match ($sort) {
            'newest' => $query->orderByDesc('published_at')->orderByDesc('id'),
            'price_asc' => $query->orderBy('min_price')->orderBy('id'),
            'price_desc' => $query->orderByDesc('min_price')->orderBy('id'),
            'best_selling' => $query->orderByDesc('sales_count')->orderByDesc('id'),
            'rating' => $query->orderByDesc('rating_avg')->orderByDesc('reviews_count'),
            'name' => $query->orderBy('name'),
            default => $query->orderByDesc('is_featured')->orderByDesc('sales_count')->orderByDesc('id'),
        };
    }
}
