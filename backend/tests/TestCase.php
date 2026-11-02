<?php

namespace Tests;

use App\Enums\UserRole;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\ShippingMethod;
use App\Models\User;
use Database\Seeders\SettingsSeeder;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Illuminate\Support\Str;

abstract class TestCase extends BaseTestCase
{
    protected function seedStore(): ShippingMethod
    {
        $this->seed(SettingsSeeder::class);

        return ShippingMethod::query()->create([
            'code' => 'home', 'name' => 'Livraison à domicile', 'fee' => 30, 'estimated_delivery' => '24 à 48 heures', 'is_active' => true,
        ]);
    }

    protected function makeVariant(float $price = 200, int $stock = 5, array $product = []): ProductVariant
    {
        $model = Product::query()->create([
            'name' => $name = $product['name'] ?? 'Montre '.Str::random(6),
            'slug' => Str::slug($name),
            'type' => $product['type'] ?? 'simple',
            'gender' => $product['gender'] ?? 'men',
            'is_active' => true,
            'published_at' => now()->subDay(),
        ]);

        return $model->variants()->create([
            'sku' => 'SKU-'.Str::upper(Str::random(8)), 'price' => $price, 'stock' => $stock, 'track_inventory' => true, 'is_active' => true,
        ]);
    }

    protected function backOfficeUser(UserRole $role = UserRole::Admin): User
    {
        $user = User::factory()->create();
        $user->forceFill(['role' => $role])->save();

        return $user;
    }

    /** @return array<string, string> */
    protected function adminHeaders(User $user): array
    {
        return ['Authorization' => 'Bearer '.$user->createToken('admin', ['admin'])->plainTextToken];
    }
}
