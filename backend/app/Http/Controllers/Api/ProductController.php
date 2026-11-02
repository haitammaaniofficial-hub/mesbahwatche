<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ProductCardResource;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use App\Services\Catalog\ProductQuery;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ProductController extends Controller
{
    public function index(Request $request, ProductQuery $query): AnonymousResourceCollection
    {
        $request->validate([
            'q' => ['nullable', 'string', 'max:100'],
            'sort' => ['nullable', 'in:'.implode(',', ProductQuery::SORTS)],
            'gender' => ['nullable', 'in:men,women,unisex'],
            'type' => ['nullable', 'in:simple,pack'],
            'min_price' => ['nullable', 'numeric', 'min:0'],
            'max_price' => ['nullable', 'numeric', 'min:0'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:48'],
        ]);

        $products = $query->build($request)->paginate($request->integer('per_page', 12))->withQueryString();

        return ProductCardResource::collection($products);
    }

    public function show(string $slug): ProductResource
    {
        $product = Product::query()->visible()->where('slug', $slug)
            ->with(['images', 'variants', 'brand', 'categories', 'collections', 'tags', 'packItems.product' => fn ($q) => $q->forCard()])
            ->firstOrFail();

        return new ProductResource($product);
    }

    /** Products from the same categories, then same gender, for cross-selling. */
    public function related(string $slug): AnonymousResourceCollection
    {
        $product = Product::query()->visible()->where('slug', $slug)->with('categories')->firstOrFail();
        $categoryIds = $product->categories->pluck('id');

        $related = Product::query()->visible()->forCard()
            ->whereKeyNot($product->id)
            ->where(fn ($q) => $q
                ->whereHas('categories', fn ($c) => $c->whereIn('categories.id', $categoryIds))
                ->orWhere('gender', $product->gender))
            ->orderByDesc('sales_count')
            ->limit(8)
            ->get();

        return ProductCardResource::collection($related);
    }

    /** Packs and accessories that pair with this product (AOV). */
    public function complementary(string $slug): AnonymousResourceCollection
    {
        $product = Product::query()->visible()->where('slug', $slug)->firstOrFail();

        $packs = Product::query()->visible()->forCard()
            ->where('type', 'pack')
            ->whereKeyNot($product->id)
            ->whereIn('gender', [$product->gender->value, 'unisex'])
            ->orderByDesc('sales_count')
            ->limit(4)
            ->get();

        return ProductCardResource::collection($packs);
    }

    public function byIds(Request $request): JsonResponse
    {
        $ids = collect(explode(',', (string) $request->query('ids')))->map(fn ($id) => (int) $id)->filter()->take(60);

        return response()->json([
            'data' => ProductCardResource::collection(Product::query()->visible()->forCard()->whereKey($ids)->get()),
        ]);
    }
}
