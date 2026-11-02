<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ImageUploadRequest;
use App\Http\Requests\Admin\ProductRequest;
use App\Http\Resources\ImageResource;
use App\Http\Resources\ProductCardResource;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use App\Models\ProductImage;
use App\Services\Catalog\ProductQuery;
use App\Services\Catalog\ProductWriter;
use App\Support\ImageStorage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class ProductController extends Controller
{
    public function __construct(private readonly ProductWriter $writer) {}

    public function index(Request $request, ProductQuery $query): AnonymousResourceCollection
    {
        $products = $query->build($request, storefront: false)
            ->paginate($request->integer('per_page', 20))
            ->withQueryString();

        return ProductCardResource::collection($products);
    }

    public function show(Product $product): ProductResource
    {
        return new ProductResource($this->loaded($product));
    }

    public function store(ProductRequest $request): ProductResource
    {
        $product = $this->writer->save(new Product, $request->validated());

        return new ProductResource($this->loaded($product));
    }

    public function update(ProductRequest $request, Product $product): ProductResource
    {
        $this->writer->save($product, $request->validated());

        return new ProductResource($this->loaded($product->refresh()));
    }

    /** Soft delete: order history keeps its product references. */
    public function destroy(Product $product): Response
    {
        $product->delete();

        return response()->noContent();
    }

    public function uploadImages(ImageUploadRequest $request, Product $product, ImageStorage $storage): JsonResponse
    {
        $position = (int) $product->images()->max('position');
        $created = [];
        foreach ($request->file('images') as $file) {
            $created[] = $product->images()->create([
                'path' => $storage->store($file, "products/{$product->id}"),
                'alt' => $request->validated('alt') ?: $product->name,
                'position' => ++$position,
            ]);
        }

        return ImageResource::collection($created)->response()->setStatusCode(201);
    }

    public function updateImage(Request $request, Product $product, ProductImage $image): ImageResource
    {
        abort_unless($image->product_id === $product->id, 404);
        $image->update($request->validate([
            'alt' => ['nullable', 'string', 'max:190'],
            'variant_id' => ['nullable', 'integer', 'exists:product_variants,id'],
        ]));

        return new ImageResource($image);
    }

    public function reorderImages(Request $request, Product $product): JsonResponse
    {
        $ids = $request->validate(['ids' => ['required', 'array'], 'ids.*' => ['integer']])['ids'];
        foreach ($ids as $position => $id) {
            $product->images()->whereKey($id)->update(['position' => $position]);
        }

        return response()->json(['data' => ImageResource::collection($product->images()->get())]);
    }

    public function destroyImage(Product $product, ProductImage $image, ImageStorage $storage): Response
    {
        abort_unless($image->product_id === $product->id, 404);
        $storage->delete($image->path);
        $image->delete();

        return response()->noContent();
    }

    private function loaded(Product $product): Product
    {
        return $product->load(['images', 'variants', 'brand', 'categories', 'collections', 'tags', 'packItems.product' => fn ($q) => $q->forCard()]);
    }
}
