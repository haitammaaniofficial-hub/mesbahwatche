<?php

namespace App\Http\Requests\Auth;

use App\Rules\MoroccanPhone;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Password;

class RegisterRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email:rfc', 'max:190', 'unique:users,email'],
            'phone' => ['nullable', 'string', new MoroccanPhone],
            'password' => ['required', 'confirmed', Password::min(8)->letters()->numbers()],
            'marketing_opt_in' => ['sometimes', 'boolean'],
        ];
    }
}
