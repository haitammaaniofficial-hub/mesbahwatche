<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Requests\Admin\ShippingMethodRequest;
use App\Http\Resources\ShippingMethodResource;
use App\Models\ShippingMethod;
use Illuminate\Database\Eloquent\Builder;

/** @extends CrudController<ShippingMethod> */
class ShippingMethodController extends CrudController
{
    protected string $model = ShippingMethod::class;

    protected string $request = ShippingMethodRequest::class;

    protected string $resource = ShippingMethodResource::class;

    protected function query(): Builder
    {
        return ShippingMethod::query()->orderBy('position');
    }
}
