<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Requests\Admin\CouponRequest;
use App\Http\Resources\CouponResource;
use App\Models\Coupon;

/** @extends CrudController<Coupon> */
class CouponController extends CrudController
{
    protected string $model = Coupon::class;

    protected string $request = CouponRequest::class;

    protected string $resource = CouponResource::class;

    protected array $searchable = ['code', 'description'];
}
