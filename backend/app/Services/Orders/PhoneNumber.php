<?php

namespace App\Services\Orders;

final class PhoneNumber
{
    /** Moroccan mobile/landline formats: 06XXXXXXXX, 07…, 05…, +2126…, 002126… */
    public const PATTERN = '/^(?:(?:\+|00)212|0)[5-7]\d{8}$/';

    /** Normalises to the national 0XXXXXXXXX form. */
    public static function normalize(string $phone): string
    {
        $digits = preg_replace('/[^\d+]/', '', $phone) ?? '';
        $digits = preg_replace('/^(?:\+|00)212/', '0', $digits) ?? $digits;

        return $digits;
    }

    public static function isValid(string $phone): bool
    {
        return (bool) preg_match(self::PATTERN, preg_replace('/[\s.\-()]/', '', $phone) ?? '');
    }
}
