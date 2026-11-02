<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Production-safe seed: settings, admin, shipping, trust content, the
     * category tree and the products imported from the previous store. Sample
     * orders/reviews live in DemoContentSeeder and are never seeded here.
     */
    public function run(): void
    {
        $this->call([
            SettingsSeeder::class,
            UserSeeder::class,
            ShippingSeeder::class,
            CatalogSeeder::class,
            ShopImportSeeder::class,
            ContentSeeder::class,
        ]);
    }
}
