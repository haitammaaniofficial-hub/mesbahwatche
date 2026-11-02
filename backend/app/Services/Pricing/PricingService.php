<?php

namespace App\Services\Pricing;

use App\Exceptions\DomainException;
use App\Models\Coupon;
use App\Models\ProductVariant;
use App\Models\ShippingMethod;
use App\Services\Settings\SettingsRepository;

/**
 * Single source of truth for cart and order totals. Prices are read from the
 * database, never from the client.
 */
class PricingService
{
    public function __construct(
        private readonly CouponValidator $coupons,
        private readonly SettingsRepository $settings,
    ) {}

    /**
     * @param  iterable<array{variant: ProductVariant, quantity: int, cart_item_id?: int}>  $items
     */
    public function quote(
        iterable $items,
        ?Coupon $coupon = null,
        ?ShippingMethod $shippingMethod = null,
        ?int $userId = null,
        ?string $phone = null,
        ?string $city = null,
    ): Quote {
        $entries = [];
        foreach ($items as $item) {
            $variant = $item['variant'];
            $issue = $this->issueFor($variant, $item['quantity']);
            $entries[] = [
                'variant' => $variant,
                'quantity' => $item['quantity'],
                'unit' => (float) $variant->price,
                'issue' => $issue,
                'cart_item_id' => $item['cart_item_id'] ?? null,
                'eligible' => $issue === null,
            ];
        }

        $free = $this->settings->get('offer.trio_enabled', true) ? $this->trioOfferFreeUnits($entries) : [];

        $lines = [];
        $subtotal = 0.0;
        $offerDiscount = 0.0;
        foreach ($entries as $i => $e) {
            $freeQty = $free[$i] ?? 0;
            $subtotal += $e['unit'] * $e['quantity'];
            $offerDiscount += $e['unit'] * $freeQty;
            $lineTotal = round($e['unit'] * ($e['quantity'] - $freeQty), 2);
            $lines[] = new QuoteLine($e['variant'], $e['quantity'], $e['unit'], $lineTotal, $e['issue'], $e['cart_item_id'], $freeQty, $e['eligible']);
        }

        $subtotal = round($subtotal, 2);
        $offerDiscount = round($offerDiscount, 2);
        $merchandise = $subtotal - $offerDiscount;

        $discount = 0.0;
        $couponError = null;
        if ($coupon !== null && $merchandise > 0) {
            try {
                $discount = $this->coupons->discountFor($coupon, $merchandise, $userId, $phone);
            } catch (DomainException $e) {
                $couponError = $e->getMessage();
                $coupon = null;
            }
        }

        [$shipping, $shippingPending] = $this->shippingFor($shippingMethod, $merchandise - $discount, $city);

        $taxRate = (float) $this->settings->get('tax.rate', 0);
        $taxIncluded = (bool) $this->settings->get('tax.prices_include_tax', true);
        $taxable = $merchandise - $discount;
        $tax = 0.0;
        if ($this->settings->get('tax.enabled', false) && $taxRate > 0) {
            $tax = $taxIncluded
                ? round($taxable - $taxable / (1 + $taxRate / 100), 2)
                : round($taxable * $taxRate / 100, 2);
        }

        $total = round($merchandise - $discount + $shipping + ($taxIncluded ? 0 : $tax), 2);

        return new Quote($lines, $subtotal, $offerDiscount, $discount, $coupon, $couponError, $shippingMethod, $shipping, $shippingPending, $tax, $taxIncluded, $total);
    }

    /** @return array{0: float, 1: bool} [fee, pending] */
    public function shippingFor(?ShippingMethod $method, float $merchandiseTotal, ?string $city = null): array
    {
        if ($method === null) {
            return [0.0, false];
        }
        if ($method->free_shipping_threshold !== null && $merchandiseTotal >= (float) $method->free_shipping_threshold) {
            return [0.0, false];
        }
        if ($method->fee === null) {
            return [0.0, true];
        }

        return [(float) $method->fee, false];
    }

    /**
     * "1+1=3": in every group of three available items (packs included), the cheapest is free.
     * Units are ranked from dearest to cheapest and every third one is free,
     * so each free item is never worth more than the two paid ones before it.
     *
     * @param  list<array{unit: float, quantity: int, eligible: bool}>  $entries
     * @return array<int, int> free units per entry index
     */
    private function trioOfferFreeUnits(array $entries): array
    {
        $units = [];
        foreach ($entries as $i => $entry) {
            if ($entry['eligible']) {
                array_push($units, ...array_fill(0, $entry['quantity'], ['line' => $i, 'price' => $entry['unit']]));
            }
        }
        usort($units, fn (array $a, array $b) => $b['price'] <=> $a['price']);

        $free = [];
        foreach ($units as $rank => $unit) {
            if ($rank % 3 === 2) {
                $free[$unit['line']] = ($free[$unit['line']] ?? 0) + 1;
            }
        }

        return $free;
    }

    private function issueFor(ProductVariant $variant, int $qty): ?string
    {
        if (! $variant->is_active || ! $variant->product?->is_active || $variant->product?->trashed()) {
            return 'Cet article n’est plus disponible.';
        }
        if ($variant->track_inventory && $variant->stock < $qty) {
            return $variant->stock > 0
                ? sprintf('Il ne reste que %d exemplaire(s).', $variant->stock)
                : 'Cet article est en rupture de stock.';
        }

        return null;
    }
}
