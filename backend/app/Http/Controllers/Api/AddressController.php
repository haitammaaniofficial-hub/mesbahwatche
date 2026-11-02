<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Storefront\AddressRequest;
use App\Http\Resources\AddressResource;
use App\Models\Address;
use App\Services\Orders\PhoneNumber;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;

/** Addresses are always resolved through the authenticated user (no IDOR). */
class AddressController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        return AddressResource::collection($request->user()->addresses()->orderByDesc('is_default')->latest()->get());
    }

    public function store(AddressRequest $request): AddressResource
    {
        $address = DB::transaction(function () use ($request) {
            $data = $this->normalized($request);
            $user = $request->user();
            $data['is_default'] = ($data['is_default'] ?? false) || ! $user->addresses()->exists();
            if ($data['is_default']) {
                $user->addresses()->update(['is_default' => false]);
            }

            return $user->addresses()->create($data);
        });

        return new AddressResource($address);
    }

    public function update(AddressRequest $request, int $address): AddressResource
    {
        $model = $this->find($request, $address);
        DB::transaction(function () use ($request, $model) {
            $data = $this->normalized($request);
            if ($data['is_default'] ?? false) {
                $request->user()->addresses()->update(['is_default' => false]);
            }
            $model->update($data);
        });

        return new AddressResource($model->refresh());
    }

    public function destroy(Request $request, int $address): Response
    {
        $this->find($request, $address)->delete();

        return response()->noContent();
    }

    private function find(Request $request, int $id): Address
    {
        return $request->user()->addresses()->findOrFail($id);
    }

    /** @return array<string, mixed> */
    private function normalized(AddressRequest $request): array
    {
        $data = $request->validated();
        $data['phone'] = PhoneNumber::normalize($data['phone']);

        return $data;
    }
}
