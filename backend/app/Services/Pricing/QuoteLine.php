<?php

namespace App\Services\Pricing;

use App\Models\ProductVariant;

final readonly class QuoteLine
{
    public function __construct(
        public ProductVariant $variant,
        public int $quantity,
        public float $unitPrice,
        public float $lineTotal,
        public ?string $issue = null,
        public ?int $cartItemId = null,
        /** Units given free by the 1+1=3 offer; already deducted from lineTotal. */
        public int $freeQuantity = 0,
        /** Counts toward the 1+1=3 offer (any available item, packs included). */
        public bool $offerEligible = false,
    ) {}
}
