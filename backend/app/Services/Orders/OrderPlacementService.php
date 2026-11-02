<?php

namespace App\Services\Orders;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Events\OrderPlaced;
use App\Exceptions\DomainException;
use App\Models\Cart;
use App\Models\Coupon;
use App\Models\Order;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\ShippingMethod;
use App\Models\User;
use App\Services\Payments\PaymentManager;
use App\Services\Payments\PaymentResult;
use App\Services\Pricing\PricingService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Turns a cart into an order atomically: stock is locked and decremented,
 * prices are recomputed server-side and coupon limits are enforced.
 */
class OrderPlacementService
{
    public function __construct(
        private readonly PricingService $pricing,
        private readonly PaymentManager $payments,
    ) {}

    /** @return array{order: Order, payment: PaymentResult} */
    public function place(Cart $cart, CheckoutData $data, ?User $user, Request $request): array
    {
        $gateway = $this->payments->get($data->paymentMethod);

        $shipping = ShippingMethod::query()->active()->find($data->shippingMethodId)
            ?? throw new DomainException('Mode de livraison indisponible.', 422, ['shipping_method_id' => ['Mode de livraison indisponible.']]);
        if (! $shipping->servesCity($data->city)) {
            throw new DomainException('Ce mode de livraison ne dessert pas votre ville.', 422, ['shipping_method_id' => ['Ville non desservie.']]);
        }

        $order = DB::transaction(function () use ($cart, $data, $user, $request, $shipping) {
            $items = $cart->items()->get();
            if ($items->isEmpty()) {
                throw new DomainException('Votre panier est vide.');
            }

            $variants = ProductVariant::query()
                ->with('product.images')
                ->whereIn('id', $items->pluck('variant_id'))
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            $coupon = $cart->coupon_id ? Coupon::query()->lockForUpdate()->find($cart->coupon_id) : null;

            $quote = $this->pricing->quote(
                $items->map(fn ($i) => ['variant' => $variants[$i->variant_id], 'quantity' => $i->quantity]),
                $coupon,
                $shipping,
                $user?->id,
                $data->customerPhone,
                $data->city,
            );

            foreach ($quote->lines as $line) {
                if ($line->issue !== null) {
                    throw new DomainException(sprintf('%s : %s', $line->variant->product->name, $line->issue), 409);
                }
            }
            if ($coupon && $quote->couponError) {
                throw new DomainException($quote->couponError, 422, ['coupon' => [$quote->couponError]]);
            }

            $order = Order::query()->create([
                'number' => $this->generateNumber(),
                'access_token' => Str::random(48),
                'user_id' => $user?->id,
                'status' => OrderStatus::Pending,
                'payment_method' => $data->paymentMethod,
                'payment_status' => PaymentStatus::Pending,
                'customer_name' => $data->customerName,
                'customer_phone' => $data->customerPhone,
                'customer_email' => $data->customerEmail ?? $user?->email,
                'city' => $data->city,
                'address_line' => $data->addressLine,
                'notes' => $data->notes,
                'shipping_method_id' => $shipping->id,
                'shipping_method_name' => $shipping->name,
                'shipping_fee_pending' => $quote->shippingPending,
                'coupon_code' => $quote->coupon?->code,
                'subtotal' => $quote->subtotal,
                'discount_total' => $quote->discount + $quote->offerDiscount,
                'offer_discount' => $quote->offerDiscount,
                'shipping_total' => $quote->shipping,
                'tax_total' => $quote->tax,
                'total' => $quote->total,
                'currency' => 'MAD',
                'attribution' => $data->attribution,
                'ip_address' => $request->ip(),
                'user_agent' => Str::limit((string) $request->userAgent(), 490, ''),
            ]);

            foreach ($quote->lines as $line) {
                $variant = $line->variant;
                $order->items()->create([
                    'product_id' => $variant->product_id,
                    'variant_id' => $variant->id,
                    'product_name' => $variant->product->name,
                    'variant_name' => $variant->name,
                    'sku' => $variant->sku,
                    'image' => $variant->product->images->first()?->path,
                    'unit_price' => $line->unitPrice,
                    'quantity' => $line->quantity,
                    'free_quantity' => $line->freeQuantity,
                    'line_total' => $line->lineTotal,
                ]);

                if ($variant->track_inventory) {
                    $variant->decrement('stock', $line->quantity);
                }
                Product::query()->whereKey($variant->product_id)->increment('sales_count', $line->quantity);
            }

            if ($quote->coupon) {
                $quote->coupon->increment('used_count');
                $quote->coupon->usages()->create([
                    'order_id' => $order->id,
                    'user_id' => $user?->id,
                    'customer_phone' => $data->customerPhone,
                    'discount' => $quote->discount,
                ]);
            }

            $order->histories()->create(['to_status' => OrderStatus::Pending, 'note' => 'Commande passée en ligne']);

            if ($user) {
                $this->rememberAddress($user, $data);
            }

            $cart->items()->delete();
            $cart->update(['coupon_id' => null]);

            return $order;
        });

        $result = $gateway->initiate($order);
        if ($result->status !== PaymentStatus::Pending) {
            $order->update(['payment_status' => $result->status]);
        }

        OrderPlaced::dispatch($order);

        return ['order' => $order->load('items'), 'payment' => $result];
    }

    private function generateNumber(): string
    {
        do {
            // Random suffix without look-alike characters (0/O, 1/I/L).
            $suffix = collect(range(1, 5))->map(fn () => '23456789ABCDEFGHJKMNPQRSTUVWXYZ'[random_int(0, 30)])->implode('');
            $number = 'MW'.now()->format('ymd').'-'.$suffix;
        } while (Order::query()->where('number', $number)->exists());

        return $number;
    }

    private function rememberAddress(User $user, CheckoutData $data): void
    {
        $exists = $user->addresses()
            ->where('city', $data->city)
            ->where('address_line', $data->addressLine)
            ->exists();

        if (! $exists) {
            $user->addresses()->create([
                'full_name' => $data->customerName,
                'phone' => $data->customerPhone,
                'city' => $data->city,
                'address_line' => $data->addressLine,
                'is_default' => ! $user->addresses()->exists(),
            ]);
        }
        if (! $user->phone) {
            $user->update(['phone' => $data->customerPhone]);
        }
    }
}
