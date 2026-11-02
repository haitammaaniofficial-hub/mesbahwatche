<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Requests\Admin\PageRequest;
use App\Http\Resources\PageResource;
use App\Models\Page;

/** @extends CrudController<Page> */
class PageController extends CrudController
{
    protected string $model = Page::class;

    protected string $request = PageRequest::class;

    protected string $resource = PageResource::class;

    protected array $searchable = ['title', 'slug'];
}
