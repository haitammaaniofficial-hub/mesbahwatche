<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Requests\Admin\BannerRequest;
use App\Http\Resources\BannerResource;
use App\Models\Banner;
use Illuminate\Database\Eloquent\Builder;

/** @extends CrudController<Banner> */
class BannerController extends CrudController
{
    protected string $model = Banner::class;

    protected string $request = BannerRequest::class;

    protected string $resource = BannerResource::class;

    protected array $searchable = ['title'];

    protected function query(): Builder
    {
        return Banner::query()->orderBy('placement')->orderBy('position');
    }
}
