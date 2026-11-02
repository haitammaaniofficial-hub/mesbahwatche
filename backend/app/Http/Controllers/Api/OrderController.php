<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class OrderController extends Controller
{
    /** Authenticated customer's order history. */
    public function index(Request $request): AnonymousResourceCollection
    {
        $orders = $request->user()->orders()->withCount('items')->latest()->paginate(10);

        return OrderResource::collection($orders);
    }

    /** Order detail for the owner, or for a guest holding the order's access token. */
    public function show(Request $request, string $number): OrderResource
    {
        $order = Order::query()->where('number', $number)->with(['items.product:id,slug', 'histories'])->firstOrFail();

        $user = $request->user('sanctum');
        $ownsOrder = $user && $order->user_id === $user->id;
        $hasToken = is_string($request->query('t')) && hash_equals($order->access_token, $request->query('t'));

        abort_unless($ownsOrder || $hasToken, 404);

        return new OrderResource($order);
    }
}
