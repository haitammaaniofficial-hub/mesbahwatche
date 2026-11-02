<?php

namespace App\Services\Payments\Gateways;

use App\Enums\PaymentStatus;
use App\Models\Order;
use App\Services\Payments\PaymentGateway;
use App\Services\Payments\PaymentResult;

class CashOnDeliveryGateway implements PaymentGateway
{
    public function code(): string
    {
        return 'cod';
    }

    public function label(): string
    {
        return 'Paiement à la livraison';
    }

    public function description(): ?string
    {
        return 'Vous réglez en espèces à la réception de votre commande.';
    }

    public function isConfigured(): bool
    {
        return true;
    }

    public function initiate(Order $order): PaymentResult
    {
        $order->payments()->create([
            'gateway' => $this->code(),
            'amount' => $order->total,
            'currency' => $order->currency,
            'status' => PaymentStatus::Pending,
        ]);

        return new PaymentResult(PaymentStatus::Pending);
    }
}
