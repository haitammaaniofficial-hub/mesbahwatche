<?php

namespace Tests\Feature;

use App\Enums\OrderStatus;
use App\Models\Order;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Tests\TestCase;

class ReviewTest extends TestCase
{
    use RefreshDatabase;

    public function test_reviews_require_a_delivered_order_and_are_moderated(): void
    {
        $this->seedStore();
        $variant = $this->makeVariant();
        $slug = $variant->product->slug;
        $review = ['author_name' => 'Imane', 'rating' => 5, 'body' => 'Très belle montre, je recommande.'];

        $this->postJson("/api/v1/products/$slug/reviews", $review)->assertStatus(422);

        $order = Order::query()->create([
            'number' => 'MWTEST-1', 'access_token' => Str::random(48), 'status' => OrderStatus::Delivered, 'payment_method' => 'cod',
            'customer_name' => 'Imane', 'customer_phone' => '0612345678', 'city' => 'Rabat', 'address_line' => 'Adresse',
            'subtotal' => 200, 'total' => 200,
        ]);
        $order->items()->create([
            'product_id' => $variant->product_id, 'variant_id' => $variant->id, 'product_name' => 'x', 'unit_price' => 200, 'quantity' => 1, 'line_total' => 200,
        ]);

        $this->postJson("/api/v1/products/$slug/reviews", [...$review, 'order_number' => 'mwtest-1', 'phone' => '06 12 34 56 78'])->assertCreated();

        // Pending reviews are not public until approved.
        $this->getJson("/api/v1/products/$slug/reviews")->assertJsonCount(0, 'data');

        $admin = $this->adminHeaders($this->backOfficeUser());
        $id = $this->withHeaders($admin)->getJson('/api/v1/admin/reviews?status=pending')->json('data.0.id');
        $this->withHeaders($admin)->patchJson("/api/v1/admin/reviews/$id", ['status' => 'approved'])->assertOk();

        $this->getJson("/api/v1/products/$slug/reviews")
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.is_verified_purchase', true)
            ->assertJsonPath('summary.count', 1);
    }
}
