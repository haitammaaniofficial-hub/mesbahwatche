<?php

namespace App\Services\Payments;

use App\Models\Order;

/**
 * Contract every payment provider implements. Add a provider by implementing
 * this interface and registering it in config/payments.php.
 */
interface PaymentGateway
{
    public function code(): string;

    public function label(): string;

    public function description(): ?string;

    /** Whether the gateway is configured (credentials present, etc.). */
    public function isConfigured(): bool;

    /** Starts payment for a freshly placed order. */
    public function initiate(Order $order): PaymentResult;
}
