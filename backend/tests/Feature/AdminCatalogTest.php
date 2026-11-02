<?php

namespace Tests\Feature;

use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class AdminCatalogTest extends TestCase
{
    use RefreshDatabase;

    private function payload(array $overrides = []): array
    {
        return [
            'name' => 'Montre Test', 'type' => 'simple', 'gender' => 'men', 'is_active' => true, 'is_featured' => false,
            'tags' => ['cadeau', 'acier'],
            'options' => [['name' => 'Emballage', 'values' => ['Boîte simple', 'Avec coffret']]],
            'variants' => [
                ['sku' => 'T-1', 'name' => 'Boîte simple', 'options' => ['Emballage' => 'Boîte simple'], 'price' => 200, 'stock' => 4, 'track_inventory' => true, 'is_active' => true],
                ['sku' => 'T-2', 'name' => 'Avec coffret', 'options' => ['Emballage' => 'Avec coffret'], 'price' => 400, 'compare_at_price' => 450, 'stock' => 2, 'track_inventory' => true, 'is_active' => true],
            ],
            ...$overrides,
        ];
    }

    public function test_admin_creates_updates_and_deletes_a_product(): void
    {
        $headers = $this->adminHeaders($this->backOfficeUser());

        $id = $this->withHeaders($headers)->postJson('/api/v1/admin/products', $this->payload())
            ->assertCreated()
            ->assertJsonPath('slug', 'montre-test')
            ->assertJsonCount(2, 'variants')
            ->assertJsonPath('variants.1.compare_at_price', 450)
            ->json('id');

        $variantId = Product::query()->find($id)->variants()->where('sku', 'T-1')->value('id');
        $this->withHeaders($headers)->putJson("/api/v1/admin/products/$id", $this->payload([
            'name' => 'Montre Test Renommée',
            'slug' => 'montre-test',
            'variants' => [['id' => $variantId, 'sku' => 'T-1', 'price' => 210, 'stock' => 9, 'track_inventory' => true, 'is_active' => true]],
        ]))->assertOk()->assertJsonCount(1, 'variants')->assertJsonPath('variants.0.price', 210);

        $this->getJson('/api/v1/products/montre-test')->assertOk()->assertJsonPath('name', 'Montre Test Renommée');

        $this->withHeaders($headers)->deleteJson("/api/v1/admin/products/$id")->assertNoContent();
        $this->getJson('/api/v1/products/montre-test')->assertNotFound();
    }

    public function test_compare_at_price_must_exceed_price(): void
    {
        $headers = $this->adminHeaders($this->backOfficeUser());
        $payload = $this->payload();
        $payload['variants'][0]['compare_at_price'] = 150;

        $this->withHeaders($headers)->postJson('/api/v1/admin/products', $payload)
            ->assertStatus(422)->assertJsonValidationErrors('variants.0.compare_at_price');
    }

    public function test_image_upload_rejects_non_images_and_stores_random_names(): void
    {
        Storage::fake('public');
        $headers = $this->adminHeaders($this->backOfficeUser());
        $id = $this->withHeaders($headers)->postJson('/api/v1/admin/products', $this->payload())->json('id');

        $this->withHeaders($headers)->postJson("/api/v1/admin/products/$id/images", [
            'images' => [UploadedFile::fake()->create('evil.php', 10, 'application/x-php')],
        ])->assertStatus(422);

        $response = $this->withHeaders($headers)->postJson("/api/v1/admin/products/$id/images", [
            'images' => [UploadedFile::fake()->image('photo.jpg', 800, 1000)],
        ])->assertCreated();

        $this->assertStringNotContainsString('photo', $response->json('0.url'));
    }

    public function test_storefront_listing_filters_and_sorts(): void
    {
        $this->makeVariant(price: 100, product: ['name' => 'Montre A', 'gender' => 'men']);
        $this->makeVariant(price: 300, product: ['name' => 'Montre B', 'gender' => 'women']);

        $this->getJson('/api/v1/products?gender=women')->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.name', 'Montre B');
        $this->getJson('/api/v1/products?sort=price_desc')->assertJsonPath('data.0.name', 'Montre B');
        $this->getJson('/api/v1/products?max_price=150')->assertJsonCount(1, 'data');
        $this->getJson('/api/v1/products?q=Montre%20A')->assertJsonCount(1, 'data');
    }
}
