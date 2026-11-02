<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ProductCardResource;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class WishlistController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        return ProductCardResource::collection(
            $request->user()->wishlist()->visible()->forCard()->latest('wishlists.created_at')->get()
        );
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'product_ids' => ['present', 'array', 'max:100'],
            'product_ids.*' => ['integer'],
        ]);
        $ids = Product::query()->visible()->whereKey($data['product_ids'])->pluck('id');
        $request->user()->wishlist()->syncWithoutDetaching($ids);

        return response()->json(['data' => $request->user()->wishlist()->pluck('products.id')]);
    }

    public function destroy(Request $request, int $product): JsonResponse
    {
        $request->user()->wishlist()->detach($product);

        return response()->json(['data' => $request->user()->wishlist()->pluck('products.id')]);
    }
}
