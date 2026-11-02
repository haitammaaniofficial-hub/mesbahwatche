<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Http\Response;
use Illuminate\Support\Str;

/**
 * Resource controller for simple back-office entities. Subclasses declare the
 * model, its form request and API resource; validation runs when the form
 * request is resolved from the container.
 *
 * @template TModel of Model
 */
abstract class CrudController extends Controller
{
    /** @var class-string<TModel> */
    protected string $model;

    /** @var class-string<FormRequest> */
    protected string $request;

    /** @var class-string<JsonResource> */
    protected string $resource;

    /** Columns searched by `?q=`. @var list<string> */
    protected array $searchable = ['name'];

    protected ?string $slugFrom = null;

    public function index(Request $request): AnonymousResourceCollection
    {
        $query = $this->query();
        if ($q = trim((string) $request->query('q'))) {
            $like = '%'.addcslashes($q, '%_\\').'%';
            $query->where(fn (Builder $b) => collect($this->searchable)->each(fn ($col) => $b->orWhere($col, 'like', $like)));
        }

        return $this->resource::collection($query->paginate($request->integer('per_page', 50)));
    }

    public function store(): JsonResource
    {
        $model = $this->model::query()->create($this->payload());
        $this->afterSave($model);

        return new $this->resource($this->loadForShow($model));
    }

    public function show(int $id): JsonResource
    {
        return new $this->resource($this->loadForShow($this->model::query()->findOrFail($id)));
    }

    public function update(int $id): JsonResource
    {
        $model = $this->model::query()->findOrFail($id);
        request()->route()->setParameter(Str::snake(class_basename($this->model)), $model);
        $model->update($this->payload());
        $this->afterSave($model);

        return new $this->resource($this->loadForShow($model->refresh()));
    }

    public function destroy(int $id): Response
    {
        $this->model::query()->findOrFail($id)->delete();

        return response()->noContent();
    }

    /** @return Builder<TModel> */
    protected function query(): Builder
    {
        return $this->model::query()->latest('id');
    }

    /** @param TModel $model */
    protected function loadForShow(Model $model): Model
    {
        return $model;
    }

    /** @param TModel $model */
    protected function afterSave(Model $model): void {}

    /** @return array<string, mixed> */
    protected function payload(): array
    {
        $data = app($this->request)->validated();
        if ($this->slugFrom && empty($data['slug'])) {
            $data['slug'] = Str::slug($data[$this->slugFrom]);
        }

        return $this->transform($data);
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    protected function transform(array $data): array
    {
        return $data;
    }
}
