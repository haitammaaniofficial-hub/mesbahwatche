<?php

namespace Tests\Feature;

use App\Enums\OrderStatus;
use App\Exceptions\DomainException;
use App\Models\Coupon;
use App\Models\Order;
use App\Services\Orders\OrderStatusService;
use App\Services\Settings\SettingsRepository;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Testing\TestResponse;
use Tests\TestCase;

class CheckoutTest extends TestCase
{
    use RefreshDatabase;

    private function addToCart(int $variantId, int $qty = 1, ?string $token = null): TestResponse
    {
        return $this->withHeaders($token ? ['X-Cart-Token' => $token] : [])
            ->postJson('/api/v1/cart/items', ['variant_id' => $variantId, 'quantity' => $qty]);
    }

    private function checkoutPayload(int $shippingId, array $overrides = []): array
    {
        return [
            'customer_name' => 'Salma Benali',
            'customer_phone' => '06 12 34 56 78',
            'city' => 'Casablanca',
            'address_line' => '12 rue Exemple, Maarif',
            'shipping_method_id' => $shippingId,
            'payment_method' => 'cod',
            'attribution' => ['utm_source' => 'instagram'],
            ...$overrides,
        ];
    }

    public function test_guest_can_place_a_cash_on_delivery_order(): void
    {
        $shipping = $this->seedStore();
        $variant = $this->makeVariant(price: 200, stock: 5);

        $cart = $this->addToCart($variant->id, 2)->assertCreated();
        $token = $cart->headers->get('X-Cart-Token');
        $cart->assertJsonPath('data.totals.subtotal', 400);

        $response = $this->withHeaders(['X-Cart-Token' => $token])
            ->postJson('/api/v1/checkout', $this->checkoutPayload($shipping->id))
            ->assertCreated()
            ->assertJsonPath('data.totals.subtotal', 400)
            ->assertJsonPath('data.totals.shipping', 30)
            ->assertJsonPath('data.totals.total', 430)
            ->assertJsonPath('data.customer.phone', '0612345678')
            ->assertJsonPath('data.status', 'pending');

        $this->assertSame(3, $variant->refresh()->stock);
        $order = Order::query()->firstOrFail();
        $this->assertSame('instagram', $order->attribution['utm_source']);
        $this->assertCount(1, $order->payments);

        // Guest confirmation page requires the access token.
        $this->getJson("/api/v1/orders/{$order->number}")->assertNotFound();
        $this->getJson("/api/v1/orders/{$order->number}?t=".$response->json('access_token'))->assertOk();

        // Cart is emptied.
        $this->withHeaders(['X-Cart-Token' => $token])->getJson('/api/v1/cart')->assertJsonPath('data.item_count', 0);
    }

    public function test_client_cannot_override_prices(): void
    {
        $shipping = $this->seedStore();
        $variant = $this->makeVariant(price: 250);
        $token = $this->addToCart($variant->id)->headers->get('X-Cart-Token');

        $this->withHeaders(['X-Cart-Token' => $token])
            ->postJson('/api/v1/checkout', $this->checkoutPayload($shipping->id, ['total' => 1, 'subtotal' => 1]))
            ->assertCreated()
            ->assertJsonPath('data.totals.subtotal', 250);
    }

    public function test_cannot_order_more_than_stock(): void
    {
        $this->seedStore();
        $variant = $this->makeVariant(stock: 1);

        $this->addToCart($variant->id, 2)->assertStatus(422);
    }

    public function test_stock_sold_out_between_cart_and_checkout_is_rejected(): void
    {
        $shipping = $this->seedStore();
        $variant = $this->makeVariant(stock: 2);
        $token = $this->addToCart($variant->id, 2)->headers->get('X-Cart-Token');
        $variant->update(['stock' => 1]);

        $this->withHeaders(['X-Cart-Token' => $token])
            ->postJson('/api/v1/checkout', $this->checkoutPayload($shipping->id))
            ->assertStatus(409);
        $this->assertSame(0, Order::query()->count());
        $this->assertSame(1, $variant->refresh()->stock);
    }

    public function test_coupon_rules_are_enforced(): void
    {
        $shipping = $this->seedStore();
        $variant = $this->makeVariant(price: 200, stock: 10);
        Coupon::query()->create(['code' => 'MIN300', 'type' => 'percentage', 'value' => 10, 'min_subtotal' => 300, 'usage_limit' => 1, 'is_active' => true]);
        Coupon::query()->create(['code' => 'OLD', 'type' => 'fixed', 'value' => 50, 'expires_at' => now()->subDay(), 'is_active' => true]);

        $token = $this->addToCart($variant->id, 1)->headers->get('X-Cart-Token');
        $headers = ['X-Cart-Token' => $token];

        $this->withHeaders($headers)->postJson('/api/v1/cart/coupon', ['code' => 'min300'])->assertStatus(422);
        $this->withHeaders($headers)->postJson('/api/v1/cart/coupon', ['code' => 'OLD'])->assertStatus(422);
        $this->withHeaders($headers)->postJson('/api/v1/cart/coupon', ['code' => 'NOPE'])->assertStatus(422);

        $this->addToCart($variant->id, 1, $token);
        $this->withHeaders($headers)->postJson('/api/v1/cart/coupon', ['code' => 'min300'])
            ->assertOk()
            ->assertJsonPath('data.totals.discount', 40)
            ->assertJsonPath('data.totals.total', 390); // 400 − 10 % + 30 shipping

        $this->withHeaders($headers)->postJson('/api/v1/checkout', $this->checkoutPayload($shipping->id))
            ->assertCreated()
            ->assertJsonPath('data.totals.discount', 40)
            ->assertJsonPath('data.coupon_code', 'MIN300');

        $this->assertSame(1, Coupon::query()->where('code', 'MIN300')->value('used_count'));

        // Usage limit reached for the next customer.
        $other = $this->addToCart($variant->id, 2)->headers->get('X-Cart-Token');
        $this->withHeaders(['X-Cart-Token' => $other])->postJson('/api/v1/cart/coupon', ['code' => 'MIN300'])->assertStatus(422);
    }

    public function test_phone_is_validated(): void
    {
        $shipping = $this->seedStore();
        $token = $this->addToCart($this->makeVariant()->id)->headers->get('X-Cart-Token');

        $this->withHeaders(['X-Cart-Token' => $token])
            ->postJson('/api/v1/checkout', $this->checkoutPayload($shipping->id, ['customer_phone' => '12345']))
            ->assertStatus(422)
            ->assertJsonValidationErrors('customer_phone');
    }

    public function test_unconfirmed_shipping_fee_is_flagged_not_invented(): void
    {
        $shipping = $this->seedStore();
        $shipping->update(['fee' => null]);
        $token = $this->addToCart($this->makeVariant(price: 180)->id)->headers->get('X-Cart-Token');

        $this->withHeaders(['X-Cart-Token' => $token])
            ->postJson('/api/v1/checkout', $this->checkoutPayload($shipping->id))
            ->assertCreated()
            ->assertJsonPath('data.shipping_fee_pending', true)
            ->assertJsonPath('data.totals.total', 180);
    }

    public function test_status_lifecycle_restocks_on_cancel_and_marks_cod_paid_on_delivery(): void
    {
        $shipping = $this->seedStore();
        $variant = $this->makeVariant(stock: 4);
        $token = $this->addToCart($variant->id, 2)->headers->get('X-Cart-Token');
        $this->withHeaders(['X-Cart-Token' => $token])->postJson('/api/v1/checkout', $this->checkoutPayload($shipping->id))->assertCreated();

        $order = Order::query()->firstOrFail();
        $service = app(OrderStatusService::class);

        $service->transition($order, OrderStatus::Cancelled, null, 'Client injoignable');
        $this->assertSame(4, $variant->refresh()->stock);
        $this->assertNotNull($order->refresh()->cancelled_at);

        $this->expectException(DomainException::class);
        $service->transition($order, OrderStatus::Delivered);
    }

    public function test_delivery_marks_cash_on_delivery_as_paid(): void
    {
        $shipping = $this->seedStore();
        $token = $this->addToCart($this->makeVariant()->id)->headers->get('X-Cart-Token');
        $this->withHeaders(['X-Cart-Token' => $token])->postJson('/api/v1/checkout', $this->checkoutPayload($shipping->id));

        $order = Order::query()->firstOrFail();
        $service = app(OrderStatusService::class);
        foreach ([OrderStatus::Confirmed, OrderStatus::Shipped, OrderStatus::Delivered] as $status) {
            $order = $service->transition($order, $status);
        }

        $this->assertSame('paid', $order->payment_status->value);
        $this->assertNotNull($order->confirmed_at);
        $this->assertCount(4, $order->histories);
    }

    public function test_cheapest_of_three_items_is_free(): void
    {
        $shipping = $this->seedStore();
        $bag = $this->makeVariant(price: 300);
        $watch = $this->makeVariant(price: 200);
        $belt = $this->makeVariant(price: 150);

        $token = $this->addToCart($bag->id)->headers->get('X-Cart-Token');
        $this->addToCart($belt->id, 1, $token);
        $this->addToCart($watch->id, 1, $token)
            ->assertJsonPath('data.totals.subtotal', 650)
            ->assertJsonPath('data.totals.offer_discount', 150)
            ->assertJsonPath('data.totals.total', 530)
            ->assertJsonPath('data.items.1.free_quantity', 1)
            ->assertJsonPath('data.items.1.line_total', 0);

        $this->withHeaders(['X-Cart-Token' => $token])
            ->postJson('/api/v1/checkout', $this->checkoutPayload($shipping->id))
            ->assertCreated()
            ->assertJsonPath('data.totals.offer_discount', 150)
            ->assertJsonPath('data.totals.discount', 0)
            ->assertJsonPath('data.totals.total', 530);

        $order = Order::query()->with('items')->firstOrFail();
        $this->assertEquals(150, $order->discount_total);
        $this->assertSame(1, $order->items->firstWhere('variant_id', $belt->id)->free_quantity);
    }

    public function test_every_third_unit_by_price_is_free(): void
    {
        $this->seedStore();
        $watch = $this->makeVariant(price: 300);
        $cap = $this->makeVariant(price: 100);

        // Units ranked 300, 300, 100, 100, 100, 100: the 3rd and 6th are free.
        $token = $this->addToCart($watch->id, 2)->headers->get('X-Cart-Token');
        $this->addToCart($cap->id, 4, $token)
            ->assertJsonPath('data.totals.offer_discount', 200)
            ->assertJsonPath('data.items.1.free_quantity', 2)
            ->assertJsonPath('data.items.1.line_total', 200);
    }

    public function test_trio_offer_counts_packs_and_can_be_disabled(): void
    {
        $this->seedStore();
        $pack = $this->makeVariant(price: 200, product: ['type' => 'pack']);
        $token = $this->addToCart($pack->id)->headers->get('X-Cart-Token');
        $this->addToCart($this->makeVariant(price: 200)->id, 1, $token)
            ->assertJsonPath('data.totals.offer_discount', 0)
            ->assertJsonPath('data.items.0.offer_eligible', true);

        // The pack counts as the 1st of the trio: the 3rd item is the free one.
        $this->addToCart($this->makeVariant(price: 50)->id, 1, $token)->assertJsonPath('data.totals.offer_discount', 50);

        app(SettingsRepository::class)->set('offer.trio_enabled', false, 'offers', true);
        $this->withHeaders(['X-Cart-Token' => $token])->getJson('/api/v1/cart')->assertJsonPath('data.totals.offer_discount', 0);
    }
}
