<?php

namespace App\Services\Cart;

use App\Exceptions\DomainException;
use App\Models\Cart;
use App\Models\Coupon;
use App\Models\ProductVariant;
use App\Models\ShippingMethod;
use App\Models\User;
use App\Services\Pricing\PricingService;
use App\Services\Pricing\Quote;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

/**
 * Server-side carts identified by an opaque token (guests) or by user.
 */
class CartService
{
    public const TOKEN_HEADER = 'X-Cart-Token';

    public const MAX_QUANTITY = 10;

    public function __construct(private readonly PricingService $pricing) {}

    public function find(Request $request): ?Cart
    {
        $user = $request->user('sanctum');
        $token = $request->header(self::TOKEN_HEADER);

        if ($user) {
            $cart = Cart::query()->where('user_id', $user->id)->latest('updated_at')->first();
            if ($token && ($guest = $this->guestCart($token)) && $guest->id !== $cart?->id) {
                return $this->merge($guest, $cart, $user);
            }

            return $cart;
        }

        return $token ? $this->guestCart($token) : null;
    }

    public function findOrCreate(Request $request): Cart
    {
        return $this->find($request) ?? Cart::query()->create([
            'token' => (string) Str::uuid(),
            'user_id' => $request->user('sanctum')?->id,
        ]);
    }

    public function add(Cart $cart, int $variantId, int $quantity): void
    {
        $variant = $this->purchasableVariant($variantId);
        $item = $cart->items()->firstOrNew(['variant_id' => $variant->id]);
        $this->assertQuantity($variant, ($item->quantity ?? 0) + $quantity);
        $item->quantity = ($item->quantity ?? 0) + $quantity;
        $item->save();
        $cart->touch();
    }

    public function update(Cart $cart, int $itemId, int $quantity): void
    {
        $item = $cart->items()->with('variant')->findOrFail($itemId);
        if ($quantity <= 0) {
            $item->delete();
        } else {
            $this->assertQuantity($item->variant, $quantity);
            $item->update(['quantity' => $quantity]);
        }
        $cart->touch();
    }

    public function remove(Cart $cart, int $itemId): void
    {
        $cart->items()->whereKey($itemId)->delete();
        $cart->touch();
    }

    public function applyCoupon(Cart $cart, string $code, ?User $user = null): Quote
    {
        $coupon = Coupon::query()->where('code', mb_strtoupper(trim($code)))->first();
        if ($coupon === null) {
            throw new DomainException('Ce code promo n’existe pas.', 422, ['code' => ['Ce code promo n’existe pas.']]);
        }

        $quote = $this->quote($cart->setRelation('coupon', $coupon), null, $user);
        if ($quote->couponError !== null) {
            throw new DomainException($quote->couponError, 422, ['code' => [$quote->couponError]]);
        }

        $cart->update(['coupon_id' => $coupon->id]);

        return $quote;
    }

    public function removeCoupon(Cart $cart): void
    {
        $cart->update(['coupon_id' => null]);
        $cart->unsetRelation('coupon');
    }

    public function quote(Cart $cart, ?ShippingMethod $shipping = null, ?User $user = null, ?string $phone = null, ?string $city = null): Quote
    {
        $cart->loadMissing(['items.variant.product.images', 'coupon']);
        $shipping ??= ShippingMethod::query()->active()->first();

        return $this->pricing->quote(
            $cart->items->map(fn ($i) => ['variant' => $i->variant, 'quantity' => $i->quantity, 'cart_item_id' => $i->id]),
            $cart->coupon,
            $shipping,
            $user?->id,
            $phone,
            $city,
        );
    }

    private function guestCart(string $token): ?Cart
    {
        if (! Str::isUuid($token)) {
            return null;
        }

        return Cart::query()->where('token', $token)->first();
    }

    /** Moves a guest cart's lines into the user's cart after login. */
    private function merge(Cart $guest, ?Cart $userCart, User $user): Cart
    {
        if ($guest->user_id !== null && $guest->user_id !== $user->id) {
            return $userCart ?? $guest;
        }

        if ($userCart === null) {
            $guest->update(['user_id' => $user->id]);

            return $guest;
        }

        foreach ($guest->items as $item) {
            $existing = $userCart->items()->firstOrNew(['variant_id' => $item->variant_id]);
            $existing->quantity = min(self::MAX_QUANTITY, ($existing->quantity ?? 0) + $item->quantity);
            $existing->save();
        }
        $userCart->coupon_id ??= $guest->coupon_id;
        $userCart->save();
        $guest->delete();

        return $userCart->refresh();
    }

    private function purchasableVariant(int $variantId): ProductVariant
    {
        $variant = ProductVariant::query()->with('product')->find($variantId);
        if (! $variant || ! $variant->is_active || ! $variant->product || ! $variant->product->is_active) {
            throw new DomainException('Cet article n’est plus disponible.', 422);
        }

        return $variant;
    }

    private function assertQuantity(ProductVariant $variant, int $quantity): void
    {
        if ($quantity > self::MAX_QUANTITY) {
            throw new DomainException(sprintf('Quantité maximale : %d par article.', self::MAX_QUANTITY));
        }
        if ($variant->track_inventory && $variant->stock < $quantity) {
            throw new DomainException($variant->stock > 0
                ? sprintf('Il ne reste que %d exemplaire(s) de cet article.', $variant->stock)
                : 'Cet article est en rupture de stock.');
        }
    }
}
