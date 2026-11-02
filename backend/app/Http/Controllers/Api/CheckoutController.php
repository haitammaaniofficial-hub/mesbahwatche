<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Storefront\CheckoutRequest;
use App\Http\Resources\OrderResource;
use App\Http\Resources\ShippingMethodResource;
use App\Models\ShippingMethod;
use App\Services\Cart\CartService;
use App\Services\Orders\CheckoutData;
use App\Services\Orders\OrderPlacementService;
use App\Services\Payments\PaymentGateway;
use App\Services\Payments\PaymentManager;
use App\Services\Settings\SettingsRepository;
use Illuminate\Http\JsonResponse;

class CheckoutController extends Controller
{
    /** Delivery and payment options shown during checkout. */
    public function options(PaymentManager $payments, SettingsRepository $settings): JsonResponse
    {
        return response()->json([
            'shipping_methods' => ShippingMethodResource::collection(ShippingMethod::query()->active()->get()),
            'payment_methods' => array_values(array_map(fn (PaymentGateway $g) => [
                'code' => $g->code(),
                'label' => $g->label(),
                'description' => $g->description(),
            ], $payments->available())),
            'cities' => $settings->get('shipping.cities', []),
        ]);
    }

    public function store(CheckoutRequest $request, CartService $carts, OrderPlacementService $placement): JsonResponse
    {
        $cart = $carts->find($request);
        if ($cart === null) {
            return response()->json(['message' => 'Votre panier est vide.'], 422);
        }

        ['order' => $order, 'payment' => $payment] = $placement->place(
            $cart,
            CheckoutData::fromArray($request->validated()),
            $request->user('sanctum'),
            $request,
        );

        return response()->json([
            'data' => new OrderResource($order),
            'access_token' => $order->access_token,
            'redirect_url' => $payment->redirectUrl,
        ], 201);
    }
}
