<?php

namespace Database\Seeders;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use RuntimeException;

/**
 * Products imported from the brand's previous Shopify store (mesbahwatches.shop).
 *
 * Only products sold under their own maker's name are included (Oliya, Bolun,
 * Sunlifex, Curren, IEKE, Naviforce, SKMEI). Listings that use third-party
 * luxury trademarks were deliberately left out — see the README catalogue notice.
 *
 * Data: database/seeders/data/shop-import.json. Photos: storage/app/public/products/imported
 * (downloaded from the source URL when missing, e.g. on a fresh install).
 * The source had no descriptions or stock counts, so descriptions are kept factual
 * and inventory is not tracked until stock is set in the admin.
 *
 *   php artisan db:seed --class=ShopImportSeeder
 */
class ShopImportSeeder extends Seeder
{
    private const IMAGE_DIR = 'products/imported';

    public function run(): void
    {
        $categories = Category::query()->pluck('id', 'slug');

        foreach ($this->rows() as $p) {
            $brand = Brand::query()->firstOrCreate(['slug' => Str::slug($p['brand'])], ['name' => $p['brand'], 'is_active' => true]);
            $values = array_values(array_filter(array_column($p['variants'], 'value')));
            $short = $this->shortDescription($p, $values);

            $product = Product::query()->updateOrCreate(['slug' => $p['handle']], [
                'brand_id' => $brand->id,
                'name' => $p['name'],
                'type' => $p['type'],
                'gender' => $p['gender'],
                'short_description' => $short,
                'description' => $this->description($p, $short),
                'specifications' => [['label' => 'Marque', 'value' => $p['brand']]],
                'options' => $p['option'] ? [['name' => 'Couleur', 'values' => array_map($this->label(...), $values)]] : [],
                'is_active' => true,
                // Best-ranked on the previous store's best-selling sort; leads the home "Meilleures ventes" until real sales exist.
                'is_featured' => $p['featured'] ?? false,
                'published_at' => Carbon::parse($p['created_at']),
                'seo_title' => "{$p['name']} | Mesbah Watches",
                'seo_description' => Str::limit($short, 155),
            ]);

            $product->images()->delete();
            $product->variants()->delete();

            $variantIds = [];
            foreach ($p['variants'] as $n => $v) {
                $options = $v['value'] ? ['Couleur' => $this->label($v['value'])] : null;
                $variant = $product->variants()->create([
                    'name' => $options ? $options['Couleur'] : null,
                    'sku' => Str::limit(strtoupper('MW-'.$p['handle']), 58, '').'-'.($n + 1),
                    'options' => $options,
                    'price' => $v['price'],
                    'compare_at_price' => null,
                    'stock' => 0,
                    'track_inventory' => false,
                    'is_active' => true,
                    'position' => $n,
                ]);
                if ($v['image'] !== null) {
                    $variantIds[$v['image']] = $variant->id;
                }
            }

            foreach ($p['images'] as $n => $url) {
                $path = self::IMAGE_DIR."/{$p['handle']}-{$n}.jpg";
                if (! Storage::disk('public')->exists($path)) {
                    $response = Http::timeout(30)->get($url, ['width' => 1200]);
                    if (! $response->successful()) {
                        throw new RuntimeException("Could not download {$url} for {$path}.");
                    }
                    Storage::disk('public')->put($path, $response->body());
                }
                $variantId = $variantIds[$n] ?? null;
                $alt = $variantId ? $p['name'].' – '.$product->variants->firstWhere('id', $variantId)?->name : $p['name'];
                $product->images()->create(['path' => $path, 'variant_id' => $variantId, 'alt' => $alt, 'position' => $n]);
            }

            $product->categories()->sync(array_map(fn (string $slug) => $categories[$slug], $p['categories']));
        }
    }

    /** @return list<array<string, mixed>> */
    private function rows(): array
    {
        return json_decode(file_get_contents(database_path('seeders/data/shop-import.json')), true, flags: JSON_THROW_ON_ERROR);
    }

    /** "GRIS GOLD" → "Gris gold", "GOLD/VERT" → "Gold/vert". */
    private function label(string $value): string
    {
        return Str::ucfirst(Str::lower($value));
    }

    private function shortDescription(array $p, array $values): string
    {
        $what = $p['type'] === 'pack' ? 'Pack' : 'Montre';
        $colours = count($values) > 1 ? ' Disponible en '.count($values).' coloris.' : '';

        return "{$what} {$p['brand']}.{$colours}";
    }

    private function description(array $p, string $short): string
    {
        $packaging = match (true) {
            str_contains($p['title'], 'AVEC SACHET') => ' Livré avec son sachet cadeau.',
            str_contains($p['title'], 'AVEC PACKAGING') => ' Livrée dans son packaging de marque.',
            default => '',
        };

        return $short.$packaging;
    }
}
