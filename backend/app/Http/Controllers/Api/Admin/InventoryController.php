<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\ProductVariant;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class InventoryController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $variants = ProductVariant::query()
            ->with('product:id,name,slug')
            ->whereHas('product')
            ->when($request->query('filter') === 'low', fn ($q) => $q->where('track_inventory', true)->whereColumn('stock', '<=', 'low_stock_threshold')->where('stock', '>', 0))
            ->when($request->query('filter') === 'out', fn ($q) => $q->where('track_inventory', true)->where('stock', '<=', 0))
            ->when(trim((string) $request->query('q')), function ($q, $term) {
                $like = '%'.addcslashes($term, '%_\\').'%';
                $q->where(fn ($w) => $w->where('sku', 'like', $like)->orWhere('barcode', $term)->orWhereHas('product', fn ($p) => $p->where('name', 'like', $like)));
            })
            ->orderBy('stock')
            ->paginate($request->integer('per_page', 30))
            ->withQueryString();

        return response()->json([
            'data' => $variants->getCollection()->map(fn (ProductVariant $v) => [
                'id' => $v->id,
                'product' => $v->product->only(['id', 'name', 'slug']),
                'name' => $v->name,
                'sku' => $v->sku,
                'barcode' => $v->barcode,
                'stock' => $v->stock,
                'low_stock_threshold' => $v->low_stock_threshold,
                'track_inventory' => $v->track_inventory,
                'price' => (float) $v->price,
            ]),
            'meta' => ['current_page' => $variants->currentPage(), 'last_page' => $variants->lastPage(), 'total' => $variants->total(), 'per_page' => $variants->perPage()],
        ]);
    }

    public function update(Request $request, ProductVariant $variant): JsonResponse
    {
        $data = $request->validate([
            'stock' => ['required_without:adjust', 'integer', 'min:0', 'max:1000000'],
            'adjust' => ['required_without:stock', 'integer', 'between:-100000,100000'],
        ]);

        if (isset($data['adjust'])) {
            $variant->stock = max(0, $variant->stock + $data['adjust']);
        } else {
            $variant->stock = $data['stock'];
        }
        $variant->save();

        return response()->json(['data' => ['id' => $variant->id, 'stock' => $variant->stock]]);
    }
}
