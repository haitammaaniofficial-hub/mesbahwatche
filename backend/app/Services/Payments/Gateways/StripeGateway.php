<?php

namespace App\Services\Payments\Gateways;

use App\Exceptions\DomainException;
use App\Models\Order;
use App\Services\Payments\PaymentGateway;
use App\Services\Payments\PaymentResult;
use Stripe\StripeClient;

/**
 * Integration point for card payments. Not active: it reports itself as
 * unconfigured until STRIPE_SECRET is set and initiate() is implemented
 * (create a Checkout Session, return its URL, confirm via webhook).
 */
class StripeGateway implements PaymentGateway
{
    public function code(): string
    {
        return 'stripe';
    }

    public function label(): string
    {
        return 'Carte bancaire';
    }

    public function description(): ?string
    {
        return 'Paiement sécurisé par carte.';
    }

    public function isConfigured(): bool
    {
        return filled(config('services.stripe.secret')) && class_exists(StripeClient::class);
    }

    public function initiate(Order $order): PaymentResult
    {
        throw new DomainException('Le paiement par carte n’est pas encore disponible.', 503);
    }
}
