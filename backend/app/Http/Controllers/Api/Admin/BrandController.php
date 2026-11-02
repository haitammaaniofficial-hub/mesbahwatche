<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Requests\Admin\BrandRequest;
use App\Http\Resources\BrandResource;
use App\Models\Brand;
use Illuminate\Database\Eloquent\Builder;

/** @extends CrudController<Brand> */
class BrandController extends CrudController
{
    protected string $model = Brand::class;

    protected string $request = BrandRequest::class;

    protected string $resource = BrandResource::class;

    protected ?string $slugFrom = 'name';

    protected function query(): Builder
    {
        return Brand::query()->withCount('products')->orderBy('name');
    }
}
