<?php

namespace App\Services\Orders;

final readonly class CheckoutData
{
    /** @param array<string, string>|null $attribution */
    public function __construct(
        public string $customerName,
        public string $customerPhone,
        public ?string $customerEmail,
        public string $city,
        public string $addressLine,
        public ?string $notes,
        public int $shippingMethodId,
        public string $paymentMethod,
        public ?array $attribution = null,
    ) {}

    /** @param array<string, mixed> $data validated request data */
    public static function fromArray(array $data): self
    {
        return new self(
            customerName: $data['customer_name'],
            customerPhone: PhoneNumber::normalize($data['customer_phone']),
            customerEmail: $data['customer_email'] ?? null,
            city: $data['city'],
            addressLine: $data['address_line'],
            notes: $data['notes'] ?? null,
            shippingMethodId: (int) $data['shipping_method_id'],
            paymentMethod: $data['payment_method'],
            attribution: $data['attribution'] ?? null,
        );
    }
}
