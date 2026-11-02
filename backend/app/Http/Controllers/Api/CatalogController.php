<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\BrandResource;
use App\Http\Resources\CategoryResource;
use App\Http\Resources\CollectionResource;
use App\Http\Resources\ProductCardResource;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Collection;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class CatalogController extends Controller
{
    public function categories(): AnonymousResourceCollection
    {
        $categories = Category::query()
            ->active()
            ->whereNull('parent_id')
            ->with(['children' => fn ($q) => $q->active()])
            ->withCount(['products' => fn ($q) => $q->visible()])
            ->orderBy('position')
            ->get();

        return CategoryResource::collection($categories);
    }

    public function category(string $slug): CategoryResource
    {
        $category = Category::query()->active()->where('slug', $slug)
            ->with(['children' => fn ($q) => $q->active(), 'parent'])
            ->firstOrFail();

        return new CategoryResource($category);
    }

    public function collections(): AnonymousResourceCollection
    {
        return CollectionResource::collection(
            Collection::query()->active()->withCount(['products' => fn ($q) => $q->visible()])->orderBy('position')->get()
        );
    }

    public function collection(string $slug): JsonResponse
    {
        $collection = Collection::query()->active()->where('slug', $slug)->firstOrFail();
        $products = $collection->products()->visible()->forCard()->inStockFirst()
            ->orderByDesc('is_featured')->orderByDesc('sales_count')->orderByDesc('products.id')
            ->paginate(12);

        return response()->json([
            'data' => new CollectionResource($collection),
            'products' => ProductCardResource::collection($products->getCollection()),
            'meta' => [
                'current_page' => $products->currentPage(),
                'last_page' => $products->lastPage(),
                'per_page' => $products->perPage(),
                'total' => $products->total(),
            ],
        ]);
    }

    public function brands(): AnonymousResourceCollection
    {
        return BrandResource::collection(Brand::query()->where('is_active', true)->orderBy('name')->get());
    }

    /** Lightweight autocomplete for the search bar. */
    public function suggest(): JsonResponse
    {
        $q = trim((string) request('q', ''));
        if (mb_strlen($q) < 2) {
            return response()->json(['data' => []]);
        }
        $like = '%'.addcslashes($q, '%_\\').'%';

        $products = Product::query()->visible()->forCard()
            ->where('name', 'like', $like)
            ->orderByDesc('sales_count')
            ->limit(6)
            ->get();

        return response()->json(['data' => ProductCardResource::collection($products)]);
    }
}
