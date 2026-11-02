<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Requests\Admin\CategoryRequest;
use App\Http\Resources\CategoryResource;
use App\Models\Category;
use Illuminate\Database\Eloquent\Builder;

/** @extends CrudController<Category> */
class CategoryController extends CrudController
{
    protected string $model = Category::class;

    protected string $request = CategoryRequest::class;

    protected string $resource = CategoryResource::class;

    protected ?string $slugFrom = 'name';

    protected function query(): Builder
    {
        return Category::query()->withCount('products')->orderBy('parent_id')->orderBy('position');
    }
}
