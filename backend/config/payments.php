<?php

use App\Services\Payments\Gateways\CashOnDeliveryGateway;
use App\Services\Payments\Gateways\StripeGateway;

return [
    /*
     * Payment gateways known to the application. Which ones customers can
     * choose is controlled from the admin (setting: payments.enabled_methods).
     */
    'gateways' => [
        CashOnDeliveryGateway::class,
        StripeGateway::class,
    ],
];
