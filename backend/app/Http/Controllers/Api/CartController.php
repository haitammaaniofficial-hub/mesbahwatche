<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Storefront\AddCartItemRequest;
use App\Http\Requests\Storefront\ApplyCouponRequest;
use App\Http\Requests\Storefront\UpdateCartItemRequest;
use App\Http\Resources\CartResource;
use App\Models\Cart;
use App\Models\ShippingMethod;
use App\Services\Cart\CartService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CartController extends Controller
{
    public function __construct(private readonly CartService $carts) {}

    public function show(Request $request): JsonResponse
    {
        $cart = $this->carts->find($request);
        if ($cart === null) {
            return response()->json(['data' => $this->emptyCart()]);
        }

        return $this->respond($request, $cart);
    }

    public function store(AddCartItemRequest $request): JsonResponse
    {
        $cart = $this->carts->findOrCreate($request);
        $this->carts->add($cart, $request->integer('variant_id'), $request->integer('quantity', 1));

        return $this->respond($request, $cart, 201);
    }

    public function update(UpdateCartItemRequest $request, int $item): JsonResponse
    {
        $cart = $this->carts->find($request) ?? abort(404);
        $this->carts->update($cart, $item, $request->integer('quantity'));

        return $this->respond($request, $cart);
    }

    public function destroy(Request $request, int $item): JsonResponse
    {
        $cart = $this->carts->find($request) ?? abort(404);
        $this->carts->remove($cart, $item);

        return $this->respond($request, $cart);
    }

    public function applyCoupon(ApplyCouponRequest $request): JsonResponse
    {
        $cart = $this->carts->find($request) ?? abort(404);
        $this->carts->applyCoupon($cart, $request->validated('code'), $request->user('sanctum'));

        return $this->respond($request, $cart);
    }

    public function removeCoupon(Request $request): JsonResponse
    {
        $cart = $this->carts->find($request) ?? abort(404);
        $this->carts->removeCoupon($cart);

        return $this->respond($request, $cart);
    }

    private function respond(Request $request, Cart $cart, int $status = 200): JsonResponse
    {
        $cart->unsetRelation('items');
        $shipping = $request->filled('shipping_method_id')
            ? ShippingMethod::query()->active()->find($request->integer('shipping_method_id'))
            : null;
        $quote = $this->carts->quote($cart, $shipping, $request->user('sanctum'));

        return response()
            ->json(['data' => new CartResource($quote, $cart->token)], $status)
            ->header(CartService::TOKEN_HEADER, $cart->token);
    }

    /** @return array<string, mixed> */
    private function emptyCart(): array
    {
        return [
            'token' => null,
            'items' => [],
            'item_count' => 0,
            'coupon' => null,
            'coupon_error' => null,
            'shipping_method' => null,
            'totals' => ['subtotal' => 0, 'discount' => 0, 'shipping' => 0, 'shipping_pending' => false, 'tax' => 0, 'tax_included' => true, 'total' => 0, 'currency' => 'MAD'],
            'has_issues' => false,
        ];
    }
}
