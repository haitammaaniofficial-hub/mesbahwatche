<?php

namespace App\Http\Requests\Admin;

use App\Enums\Gender;
use App\Enums\ProductType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProductRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:190'],
            'slug' => ['nullable', 'string', 'max:190', 'alpha_dash', Rule::unique('products', 'slug')->ignore($this->route('product'))],
            'type' => ['required', Rule::enum(ProductType::class)],
            'gender' => ['required', Rule::enum(Gender::class)],
            'brand_id' => ['nullable', 'integer', 'exists:brands,id'],
            'short_description' => ['nullable', 'string', 'max:500'],
            'description' => ['nullable', 'string', 'max:20000'],
            'specifications' => ['nullable', 'array', 'max:40'],
            'specifications.*.label' => ['required', 'string', 'max:80'],
            'specifications.*.value' => ['required', 'string', 'max:255'],
            'options' => ['nullable', 'array', 'max:3'],
            'options.*.name' => ['required', 'string', 'max:40'],
            'options.*.values' => ['required', 'array', 'min:1'],
            'options.*.values.*' => ['string', 'max:60'],
            'video_url' => ['nullable', 'url:https', 'max:255'],
            'is_active' => ['boolean'],
            'is_featured' => ['boolean'],
            'published_at' => ['nullable', 'date'],
            'seo_title' => ['nullable', 'string', 'max:190'],
            'seo_description' => ['nullable', 'string', 'max:320'],
            'category_ids' => ['array'],
            'category_ids.*' => ['integer', 'exists:categories,id'],
            'collection_ids' => ['array'],
            'collection_ids.*' => ['integer', 'exists:collections,id'],
            'tags' => ['array', 'max:20'],
            'tags.*' => ['string', 'max:40'],
            'pack_product_ids' => ['array', 'max:10'],
            'pack_product_ids.*' => ['integer', 'exists:products,id'],
            'variants' => ['required', 'array', 'min:1', 'max:100'],
            'variants.*.id' => ['nullable', 'integer'],
            'variants.*.name' => ['nullable', 'string', 'max:190'],
            'variants.*.sku' => ['required', 'string', 'max:64', 'distinct'],
            'variants.*.barcode' => ['nullable', 'string', 'max:64'],
            'variants.*.options' => ['nullable', 'array'],
            'variants.*.price' => ['required', 'numeric', 'min:0', 'max:9999999'],
            'variants.*.compare_at_price' => ['nullable', 'numeric', 'gt:variants.*.price'],
            'variants.*.cost_price' => ['nullable', 'numeric', 'min:0'],
            'variants.*.stock' => ['required', 'integer', 'min:0', 'max:1000000'],
            'variants.*.low_stock_threshold' => ['nullable', 'integer', 'min:0', 'max:1000'],
            'variants.*.track_inventory' => ['boolean'],
            'variants.*.is_active' => ['boolean'],
        ];
    }
}
