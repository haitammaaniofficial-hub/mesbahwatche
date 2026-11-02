<?php

namespace App\Services\Pricing;

use App\Models\Coupon;
use App\Models\ShippingMethod;

/**
 * Immutable result of pricing a set of lines.
 */
final readonly class Quote
{
    /**
     * @param  list<QuoteLine>  $lines
     */
    public function __construct(
        public array $lines,
        public float $subtotal,
        /** Value of the items given free by the 1+1=3 offer. */
        public float $offerDiscount,
        /** Coupon discount, computed after the offer. */
        public float $discount,
        public ?Coupon $coupon,
        public ?string $couponError,
        public ?ShippingMethod $shippingMethod,
        public float $shipping,
        public bool $shippingPending,
        public float $tax,
        public bool $taxIncluded,
        public float $total,
    ) {}

    public function itemCount(): int
    {
        return array_sum(array_map(fn (QuoteLine $l) => $l->quantity, $this->lines));
    }

    public function hasIssues(): bool
    {
        foreach ($this->lines as $line) {
            if ($line->issue !== null) {
                return true;
            }
        }

        return false;
    }

    /** @return array<string, mixed> */
    public function totals(): array
    {
        return [
            'subtotal' => $this->subtotal,
            'offer_discount' => $this->offerDiscount,
            'discount' => $this->discount,
            'shipping' => $this->shipping,
            'shipping_pending' => $this->shippingPending,
            'tax' => $this->tax,
            'tax_included' => $this->taxIncluded,
            'total' => $this->total,
            'currency' => 'MAD',
        ];
    }
}
