<?php

namespace App\Http\Controllers\Api\Admin;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateCustomerRequest;
use App\Http\Resources\AddressResource;
use App\Http\Resources\OrderResource;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Gate;

class CustomerController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $users = User::query()
            ->when($request->query('role', 'customer') !== 'all', fn ($q) => $q->where('role', $request->query('role', 'customer')))
            ->when(trim((string) $request->query('q')), function ($q, $term) {
                $like = '%'.addcslashes($term, '%_\\').'%';
                $q->where(fn ($w) => $w->where('name', 'like', $like)->orWhere('email', 'like', $like)->orWhere('phone', 'like', $like));
            })
            ->when($request->query('status'), fn ($q, $s) => $q->where('is_active', $s === 'active'))
            ->withCount('orders')
            ->withSum(['orders' => fn ($q) => $q->where('status', 'delivered')], 'total')
            ->latest()
            ->paginate($request->integer('per_page', 20))
            ->withQueryString();

        return UserResource::collection($users);
    }

    public function show(User $customer): JsonResponse
    {
        $customer->loadCount('orders')->loadSum(['orders' => fn ($q) => $q->where('status', 'delivered')], 'total');

        return response()->json([
            'data' => new UserResource($customer),
            'orders' => OrderResource::collection($customer->orders()->withCount('items')->latest()->limit(50)->get()),
            'addresses' => AddressResource::collection($customer->addresses),
        ]);
    }

    public function update(UpdateCustomerRequest $request, User $customer): UserResource
    {
        $data = $request->validated();

        if (array_key_exists('role', $data) && UserRole::from($data['role']) !== $customer->role) {
            Gate::authorize('manage-staff');
        }
        abort_if($customer->is($request->user()) && (($data['is_active'] ?? true) === false || isset($data['role'])), 422, 'Vous ne pouvez pas modifier votre propre accès.');

        $customer->forceFill($data)->save();
        if ($customer->is_active === false) {
            $customer->tokens()->delete();
        }

        return new UserResource($customer->loadCount('orders'));
    }
}
