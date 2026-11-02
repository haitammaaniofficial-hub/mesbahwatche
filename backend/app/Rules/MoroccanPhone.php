<?php

namespace App\Rules;

use App\Services\Orders\PhoneNumber;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

class MoroccanPhone implements ValidationRule
{
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (! is_string($value) || ! PhoneNumber::isValid($value)) {
            $fail('Entrez un numéro marocain valide (ex. 06 12 34 56 78).');
        }
    }
}
