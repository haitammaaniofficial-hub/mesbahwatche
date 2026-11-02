<?php

namespace App\Services\Pricing;

use App\Enums\CouponType;
use App\Exceptions\DomainException;
use App\Models\Coupon;
use App\Models\CouponUsage;

class CouponValidator
{
    /**
     * @return float the discount amount for this subtotal
     *
     * @throws DomainException when the coupon cannot be applied
     */
    public function discountFor(Coupon $coupon, float $subtotal, ?int $userId = null, ?string $phone = null): float
    {
        if (! $coupon->is_active) {
            throw new DomainException('Ce code promo n’est pas valide.');
        }
        if ($coupon->starts_at && $coupon->starts_at->isFuture()) {
            throw new DomainException('Ce code promo n’est pas encore actif.');
        }
        if ($coupon->expires_at && $coupon->expires_at->isPast()) {
            throw new DomainException('Ce code promo a expiré.');
        }
        if ($coupon->usage_limit !== null && $coupon->used_count >= $coupon->usage_limit) {
            throw new DomainException('Ce code promo a atteint sa limite d’utilisation.');
        }
        if ($coupon->min_subtotal !== null && $subtotal < (float) $coupon->min_subtotal) {
            throw new DomainException(sprintf(
                'Ce code promo s’applique dès %s MAD d’achat.',
                number_format((float) $coupon->min_subtotal, 2, ',', ' ')
            ));
        }
        if ($coupon->usage_limit_per_customer !== null && ($userId || $phone)) {
            $used = CouponUsage::query()
                ->where('coupon_id', $coupon->id)
                ->where(fn ($q) => $q
                    ->when($userId, fn ($q) => $q->orWhere('user_id', $userId))
                    ->when($phone, fn ($q) => $q->orWhere('customer_phone', $phone)))
                ->count();
            if ($used >= $coupon->usage_limit_per_customer) {
                throw new DomainException('Vous avez déjà utilisé ce code promo.');
            }
        }

        $discount = match ($coupon->type) {
            CouponType::Percentage => $subtotal * ((float) $coupon->value / 100),
            CouponType::Fixed => (float) $coupon->value,
        };

        if ($coupon->max_discount !== null) {
            $discount = min($discount, (float) $coupon->max_discount);
        }

        return round(min($discount, $subtotal), 2);
    }
}
