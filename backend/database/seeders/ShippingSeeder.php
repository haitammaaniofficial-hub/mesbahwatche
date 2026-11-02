<?php

namespace Database\Seeders;

use App\Models\ShippingMethod;
use Illuminate\Database\Seeder;

class ShippingSeeder extends Seeder
{
    public function run(): void
    {
        // The delivery delay is confirmed; the fee is not, so it is left null
        // ("confirmed by phone") until set in Admin → Livraison.
        ShippingMethod::query()->firstOrCreate(['code' => 'home'], [
            'name' => 'Livraison à domicile',
            'description' => 'Livraison à l’adresse indiquée.',
            'fee' => null,
            'estimated_delivery' => '24 à 48 heures',
            'is_active' => true,
            'position' => 0,
        ]);
    }
}
