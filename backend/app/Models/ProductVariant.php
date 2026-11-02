<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProductVariant extends Model
{
    protected $fillable = [
        'product_id', 'name', 'sku', 'barcode', 'options', 'price', 'compare_at_price', 'cost_price',
        'stock', 'low_stock_threshold', 'track_inventory', 'is_active', 'position',
    ];

    protected function casts(): array
    {
        return [
            'options' => 'array',
            'price' => 'decimal:2',
            'compare_at_price' => 'decimal:2',
            'cost_price' => 'decimal:2',
            'track_inventory' => 'boolean',
            'is_active' => 'boolean',
        ];
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function isPurchasable(int $quantity = 1): bool
    {
        return $this->is_active && (! $this->track_inventory || $this->stock >= $quantity);
    }

    public function availableQuantity(): ?int
    {
        return $this->track_inventory ? max(0, $this->stock) : null;
    }

    public function isOnSale(): bool
    {
        return $this->compare_at_price !== null && (float) $this->compare_at_price > (float) $this->price;
    }
}
