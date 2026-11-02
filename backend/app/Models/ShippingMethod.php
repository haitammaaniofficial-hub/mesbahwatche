<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class ShippingMethod extends Model
{
    protected $fillable = [
        'code', 'name', 'description', 'fee', 'free_shipping_threshold', 'estimated_delivery', 'cities', 'is_active', 'position',
    ];

    protected function casts(): array
    {
        return [
            'fee' => 'decimal:2',
            'free_shipping_threshold' => 'decimal:2',
            'cities' => 'array',
            'is_active' => 'boolean',
        ];
    }

    public function scopeActive(Builder $query): void
    {
        $query->where('is_active', true)->orderBy('position');
    }

    public function servesCity(?string $city): bool
    {
        if (empty($this->cities) || $city === null) {
            return true;
        }

        $needle = mb_strtolower(trim($city));

        return collect($this->cities)->contains(fn (string $c) => mb_strtolower(trim($c)) === $needle);
    }
}
