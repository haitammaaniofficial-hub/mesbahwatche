<?php

namespace App\Services\Payments;

use App\Exceptions\DomainException;
use App\Services\Settings\SettingsRepository;
use Illuminate\Contracts\Container\Container;

class PaymentManager
{
    public function __construct(
        private readonly Container $container,
        private readonly SettingsRepository $settings,
    ) {}

    /** @return array<string, PaymentGateway> every registered gateway keyed by code */
    public function registered(): array
    {
        $gateways = [];
        foreach (config('payments.gateways', []) as $class) {
            $gateway = $this->container->make($class);
            $gateways[$gateway->code()] = $gateway;
        }

        return $gateways;
    }

    /** @return array<string, PaymentGateway> gateways enabled in settings and configured */
    public function available(): array
    {
        $enabled = (array) $this->settings->get('payments.enabled_methods', ['cod']);

        return array_filter(
            $this->registered(),
            fn (PaymentGateway $g) => in_array($g->code(), $enabled, true) && $g->isConfigured(),
        );
    }

    public function get(string $code): PaymentGateway
    {
        return $this->available()[$code]
            ?? throw new DomainException('Ce moyen de paiement n’est pas disponible.', 422, ['payment_method' => ['Moyen de paiement indisponible.']]);
    }
}
