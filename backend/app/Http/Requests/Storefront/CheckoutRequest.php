<?php

namespace App\Http\Requests\Storefront;

use App\Rules\MoroccanPhone;
use Illuminate\Foundation\Http\FormRequest;

class CheckoutRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'customer_name' => ['required', 'string', 'min:2', 'max:120'],
            'customer_phone' => ['required', 'string', new MoroccanPhone],
            'customer_email' => ['nullable', 'email:rfc', 'max:190'],
            'city' => ['required', 'string', 'min:2', 'max:120'],
            'address_line' => ['required', 'string', 'min:5', 'max:500'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'shipping_method_id' => ['required', 'integer'],
            'payment_method' => ['required', 'string', 'max:40'],
            'attribution' => ['nullable', 'array:utm_source,utm_medium,utm_campaign,utm_content,referrer,landing'],
            'attribution.*' => ['nullable', 'string', 'max:255'],
        ];
    }
}
