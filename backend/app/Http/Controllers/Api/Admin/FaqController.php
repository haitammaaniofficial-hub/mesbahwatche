<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Requests\Admin\FaqRequest;
use App\Http\Resources\FaqResource;
use App\Models\Faq;
use Illuminate\Database\Eloquent\Builder;

/** @extends CrudController<Faq> */
class FaqController extends CrudController
{
    protected string $model = Faq::class;

    protected string $request = FaqRequest::class;

    protected string $resource = FaqResource::class;

    protected array $searchable = ['question', 'answer'];

    protected function query(): Builder
    {
        return Faq::query()->orderBy('category')->orderBy('position');
    }
}
