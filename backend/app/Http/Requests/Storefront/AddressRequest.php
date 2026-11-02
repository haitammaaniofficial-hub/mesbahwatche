<?php

namespace App\Http\Requests\Storefront;

use App\Rules\MoroccanPhone;
use Illuminate\Foundation\Http\FormRequest;

class AddressRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'label' => ['nullable', 'string', 'max:60'],
            'full_name' => ['required', 'string', 'max:120'],
            'phone' => ['required', 'string', new MoroccanPhone],
            'city' => ['required', 'string', 'max:120'],
            'address_line' => ['required', 'string', 'min:5', 'max:500'],
            'postal_code' => ['nullable', 'string', 'max:16'],
            'is_default' => ['sometimes', 'boolean'],
        ];
    }
}
