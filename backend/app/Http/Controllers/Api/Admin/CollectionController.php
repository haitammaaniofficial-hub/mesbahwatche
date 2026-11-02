<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Requests\Admin\CollectionRequest;
use App\Http\Resources\CollectionResource;
use App\Models\Collection;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Arr;

/** @extends CrudController<Collection> */
class CollectionController extends CrudController
{
    protected string $model = Collection::class;

    protected string $request = CollectionRequest::class;

    protected string $resource = CollectionResource::class;

    protected ?string $slugFrom = 'name';

    private ?array $productIds = null;

    protected function query(): Builder
    {
        return Collection::query()->withCount('products')->orderBy('position');
    }

    protected function transform(array $data): array
    {
        $this->productIds = Arr::pull($data, 'product_ids');

        return $data;
    }

    protected function afterSave(Model $model): void
    {
        if ($this->productIds !== null) {
            $model->products()->sync(collect($this->productIds)->values()->mapWithKeys(fn ($id, $i) => [$id => ['position' => $i]]));
        }
    }

    protected function loadForShow(Model $model): Model
    {
        return $model->load('products:id')->loadCount('products');
    }
}
