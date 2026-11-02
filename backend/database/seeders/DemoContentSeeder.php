<?php

namespace Database\Seeders;

use App\Enums\OrderStatus;
use App\Enums\ReviewStatus;
use App\Enums\UserRole;
use App\Models\Coupon;
use App\Models\Order;
use App\Models\Product;
use App\Models\Review;
use App\Models\User;
use App\Services\Orders\OrderStatusService;
use Carbon\CarbonImmutable;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;
use RuntimeException;

/**
 * LOCAL DEVELOPMENT ONLY. Generates sample orders, reviews and a coupon so the
 * dashboard and review components can be exercised. Every generated review is
 * prefixed "[Démo]". Refuses to run in production: real reviews must come
 * from real customers.
 *
 *   php artisan db:seed --class=DemoContentSeeder
 */
class DemoContentSeeder extends Seeder
{
    public function run(OrderStatusService $statuses): void
    {
        if (app()->isProduction()) {
            throw new RuntimeException('DemoContentSeeder must never run in production.');
        }

        $customer = User::query()->firstOrCreate(['email' => 'client.demo@mesbahwatches.test'], [
            'name' => 'Client Démo', 'phone' => '0600000000', 'password' => Str::password(20),
        ]);
        $customer->forceFill(['role' => UserRole::Customer])->save();

        Coupon::query()->firstOrCreate(['code' => 'DEMO10'], [
            'description' => '[Démo] 10 % de réduction', 'type' => 'percentage', 'value' => 10,
            'min_subtotal' => 300, 'usage_limit' => 100, 'is_active' => true,
        ]);

        $products = Product::query()->with('variants')->get();
        $cities = ['Casablanca', 'Rabat', 'Marrakech', 'Tanger', 'Fès', 'Agadir'];
        $sources = ['instagram', 'tiktok', 'whatsapp', null];
        $flows = [
            [OrderStatus::Confirmed, OrderStatus::Shipped, OrderStatus::Delivered],
            [OrderStatus::Confirmed, OrderStatus::Shipped, OrderStatus::Delivered],
            [OrderStatus::Confirmed, OrderStatus::Shipped, OrderStatus::Delivered],
            [OrderStatus::Confirmed, OrderStatus::Processing],
            [OrderStatus::Cancelled],
            [],
        ];

        for ($i = 0; $i < 40; $i++) {
            $placedAt = now()->subDays(random_int(0, 29))->subMinutes(random_int(0, 1440));
            $lines = $products->random(random_int(1, 2));
            $subtotal = 0;
            $items = [];
            foreach ($lines as $product) {
                $variant = $product->variants->first();
                $qty = random_int(1, 2);
                $subtotal += $variant->price * $qty;
                $product->increment('sales_count', $qty);
                $items[] = [
                    'product_id' => $product->id, 'variant_id' => $variant->id, 'product_name' => $product->name,
                    'variant_name' => $variant->name, 'sku' => $variant->sku, 'unit_price' => $variant->price,
                    'quantity' => $qty, 'line_total' => $variant->price * $qty,
                ];
            }

            $order = Order::query()->create([
                'number' => 'MWDEMO-'.str_pad((string) ($i + 1), 4, '0', STR_PAD_LEFT),
                'access_token' => Str::random(48),
                'user_id' => $i % 5 === 0 ? $customer->id : null,
                'status' => OrderStatus::Pending,
                'payment_method' => 'cod',
                'customer_name' => '[Démo] Client '.($i + 1),
                'customer_phone' => '06'.str_pad((string) random_int(0, 99999999), 8, '0', STR_PAD_LEFT),
                'city' => $cities[array_rand($cities)],
                'address_line' => '[Démo] Adresse de test',
                'shipping_method_name' => 'Livraison à domicile',
                'subtotal' => $subtotal,
                'total' => $subtotal,
                'attribution' => ($s = $sources[array_rand($sources)]) ? ['utm_source' => $s] : null,
            ]);
            $order->forceFill(['created_at' => $placedAt, 'updated_at' => $placedAt])->save();
            $order->items()->createMany($items);
            $order->histories()->create(['to_status' => OrderStatus::Pending, 'note' => 'Commande démo']);

            foreach ($flows[$i % count($flows)] as $step => $status) {
                $this->travelTo($placedAt->copy()->addHours(6 + $step * 20));
                $statuses->transition($order->refresh(), $status, null, 'Démo');
            }
            $this->travelBack();
        }

        $samples = [
            [5, 'Très belle montre, conforme aux photos. Livraison rapide.'],
            [5, 'Le coffret fait vraiment son effet pour un cadeau.'],
            [4, 'Bonne qualité, le bracelet est confortable.'],
            [5, 'Commande confirmée par téléphone puis reçue le lendemain.'],
        ];
        foreach ($products->where('type.value', 'simple')->take(8) as $n => $product) {
            [$rating, $body] = $samples[$n % count($samples)];
            Review::query()->create([
                'product_id' => $product->id, 'author_name' => '[Démo] Client', 'city' => $cities[$n % count($cities)],
                'rating' => $rating, 'body' => $body, 'status' => ReviewStatus::Approved, 'is_verified_purchase' => false,
            ]);
        }
    }

    private function travelTo(\DateTimeInterface $at): void
    {
        Carbon::setTestNow($at);
        CarbonImmutable::setTestNow($at);
    }

    private function travelBack(): void
    {
        Carbon::setTestNow();
        CarbonImmutable::setTestNow();
    }
}
