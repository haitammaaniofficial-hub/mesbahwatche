<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Collection;
use Database\Seeders\Support\ProductArt;
use Illuminate\Database\Seeder;

/**
 * Catalogue structure: the category tree (watches with "boîte simple" /
 * "avec coffret" packaging, bags, wallets, belts, sunglasses, caps and packs)
 * and the editorial collections. Products come from ShopImportSeeder or the admin.
 */
class CatalogSeeder extends Seeder
{
    public function run(ProductArt $art): void
    {
        $this->categories();
        $this->collections($art);
    }

    private function categories(): void
    {
        $tree = [
            ['montres', 'Montres', 'Des montres pensées pour accompagner chaque instant.', [
                ['montres-homme', 'Montres Homme'],
                ['montres-femme', 'Montres Femme'],
            ]],
            ['sacs', 'Sacs', 'Sacs à main, pochettes et sacoches.', [
                ['sacs-femme', 'Sacs Femme'],
                ['sacs-homme', 'Sacs Homme'],
            ]],
            ['portefeuilles', 'Portefeuilles & porte-monnaie', 'L’essentiel, rangé avec élégance.', [
                ['portefeuilles-homme', 'Portefeuilles Homme'],
                ['portefeuilles-femme', 'Portefeuilles Femme'],
            ]],
            ['ceintures', 'Ceintures', 'La touche finale d’une tenue.', [
                ['ceintures-homme', 'Ceintures Homme'],
                ['ceintures-femme', 'Ceintures Femme'],
            ]],
            ['lunettes', 'Lunettes de soleil', 'Pour les jours de grand soleil.', [
                ['lunettes-homme', 'Lunettes Homme'],
                ['lunettes-femme', 'Lunettes Femme'],
            ]],
            ['casquettes', 'Casquettes', 'Casual, sobre, facile à porter.', [
                ['casquettes-homme', 'Casquettes Homme'],
                ['casquettes-femme', 'Casquettes Femme'],
            ]],
            ['packs', 'Packs cadeaux', 'Des coffrets composés pour offrir.', [
                ['packs-homme', 'Packs Homme'],
                ['packs-femme', 'Packs Femme'],
                ['packs-couple', 'Packs Couple'],
            ]],
        ];

        foreach ($tree as $position => [$slug, $name, $description, $children]) {
            $parent = Category::query()->updateOrCreate(['slug' => $slug], [
                'name' => $name, 'description' => $description, 'position' => $position, 'is_active' => true,
            ]);
            foreach ($children as $cp => [$childSlug, $childName]) {
                Category::query()->updateOrCreate(['slug' => $childSlug], [
                    'name' => $childName, 'parent_id' => $parent->id, 'position' => $cp, 'is_active' => true,
                ]);
            }
        }
    }

    private function collections(ProductArt $art): void
    {
        $defs = [
            ['coffrets-prestige', 'Coffrets Prestige', 'Offrir, avec le geste en plus', 'Nos montres présentées dans leur coffret, prêtes à être offertes.', true, ['metal' => 'gold', 'strap' => 'black', 'dial' => 'black', 'dark' => true]],
            ['essentiels', 'L’Essentiel', 'Les pièces que l’on porte tous les jours', 'Des accessoires sobres et durables, faciles à associer.', false, ['metal' => 'silver', 'strap' => 'brown', 'dial' => 'white']],
            ['idees-cadeaux', 'Idées cadeaux', 'Pour lui, pour elle, pour vous deux', 'Une sélection pour les anniversaires, l’Aïd, la Saint-Valentin ou simplement pour dire merci.', false, ['body' => 'black', 'accent' => 'gold']],
        ];

        foreach ($defs as $position => [$slug, $name, $tagline, $description, $featured, $colors]) {
            $image = $art->render($slug === 'idees-cadeaux' ? 'pack' : 'watch', $colors, "collections/demo/{$slug}.jpg", 1200, 900);
            Collection::query()->updateOrCreate(['slug' => $slug], [
                'name' => $name, 'tagline' => $tagline, 'description' => $description, 'image' => $image,
                'is_featured' => $featured, 'is_active' => true, 'position' => $position,
            ]);
        }
    }
}
