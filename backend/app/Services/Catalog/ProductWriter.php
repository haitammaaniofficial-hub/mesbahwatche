<?php

namespace App\Services\Catalog;

use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\Tag;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

/**
 * Persists a product with its variants, taxonomy and pack composition.
 */
class ProductWriter
{
    /** @param array<string, mixed> $data validated ProductRequest data */
    public function save(Product $product, array $data): Product
    {
        return DB::transaction(function () use ($product, $data) {
            $variants = Arr::pull($data, 'variants', []);
            $categoryIds = Arr::pull($data, 'category_ids');
            $collectionIds = Arr::pull($data, 'collection_ids');
            $tags = Arr::pull($data, 'tags');
            $packIds = Arr::pull($data, 'pack_product_ids');

            $data['slug'] = $data['slug'] ?? null ?: $this->uniqueSlug($data['name'], $product->id);
            $product->fill($data)->save();

            $this->syncVariants($product, $variants);

            if ($categoryIds !== null) {
                $product->categories()->sync($categoryIds);
            }
            if ($collectionIds !== null) {
                $product->collections()->sync($collectionIds);
            }
            if ($tags !== null) {
                $product->tags()->sync(collect($tags)->map(fn (string $name) => Tag::query()->firstOrCreate(
                    ['slug' => Str::slug($name)],
                    ['name' => trim($name)],
                )->id));
            }
            if ($packIds !== null) {
                $product->packItems()->delete();
                foreach (array_values(array_diff($packIds, [$product->id])) as $i => $id) {
                    $product->packItems()->create(['product_id' => $id, 'quantity' => 1, 'position' => $i]);
                }
            }

            return $product;
        });
    }

    /** @param list<array<string, mixed>> $variants */
    private function syncVariants(Product $product, array $variants): void
    {
        $existing = $product->variants()->get()->keyBy('id');
        $keep = [];

        foreach (array_values($variants) as $position => $variant) {
            $attributes = [...Arr::except($variant, ['id']), 'position' => $position];
            $id = $variant['id'] ?? null;

            $conflict = ProductVariant::query()
                ->where('sku', $variant['sku'])
                ->when($id, fn ($q) => $q->whereKeyNot($id))
                ->exists();
            if ($conflict) {
                throw ValidationException::withMessages(["variants.$position.sku" => "Le SKU {$variant['sku']} est déjà utilisé."]);
            }

            if ($id && $existing->has($id)) {
                $existing[$id]->update($attributes);
                $keep[] = $id;
            } else {
                $keep[] = $product->variants()->create($attributes)->id;
            }
        }

        $product->variants()->whereNotIn('id', $keep)->delete();
    }

    private function uniqueSlug(string $name, ?int $ignoreId): string
    {
        $base = Str::slug($name) ?: 'produit';
        $slug = $base;
        $i = 2;
        while (Product::withTrashed()->where('slug', $slug)->when($ignoreId, fn ($q) => $q->whereKeyNot($ignoreId))->exists()) {
            $slug = $base.'-'.$i++;
        }

        return $slug;
    }
}
