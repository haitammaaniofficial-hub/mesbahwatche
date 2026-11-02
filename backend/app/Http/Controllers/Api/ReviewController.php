<?php

namespace App\Http\Controllers\Api;

use App\Enums\OrderStatus;
use App\Enums\ReviewStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Storefront\StoreReviewRequest;
use App\Http\Resources\ReviewResource;
use App\Models\Order;
use App\Models\Product;
use App\Services\Orders\PhoneNumber;
use App\Services\Settings\SettingsRepository;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ReviewController extends Controller
{
    public function index(Request $request, string $slug): JsonResponse
    {
        $product = Product::query()->visible()->where('slug', $slug)->firstOrFail();

        $reviews = $product->approvedReviews()
            ->when($request->integer('rating'), fn ($q, $r) => $q->where('rating', $r))
            ->orderByDesc('is_verified_purchase')
            ->latest()
            ->paginate(6);

        $distribution = $product->approvedReviews()
            ->selectRaw('rating, COUNT(*) as total')
            ->groupBy('rating')
            ->pluck('total', 'rating');

        return ReviewResource::collection($reviews)->additional([
            'summary' => [
                'average' => $product->reviews_count ? $product->rating_avg : null,
                'count' => $product->reviews_count,
                'distribution' => collect(range(5, 1))->mapWithKeys(fn ($r) => [$r => (int) ($distribution[$r] ?? 0)]),
            ],
        ])->response();
    }

    /** Reviews are always moderated; "verified purchase" requires a delivered order. */
    public function store(StoreReviewRequest $request, string $slug, SettingsRepository $settings): JsonResponse
    {
        $product = Product::query()->visible()->where('slug', $slug)->firstOrFail();
        $user = $request->user('sanctum');

        $order = $this->deliveredOrderFor($product, $user?->id, $request->validated('order_number'), $request->validated('phone'));

        if ($order === null && $settings->get('reviews.require_purchase', true)) {
            return response()->json([
                'message' => 'Seuls les clients ayant reçu ce produit peuvent laisser un avis. Indiquez votre numéro de commande et votre téléphone.',
                'errors' => ['order_number' => ['Commande livrée introuvable pour ce produit.']],
            ], 422);
        }

        if ($order && $product->reviews()->where('order_id', $order->id)->exists()) {
            return response()->json(['message' => 'Vous avez déjà laissé un avis pour cette commande.'], 422);
        }

        $product->reviews()->create([
            ...$request->safe()->only(['author_name', 'city', 'rating', 'title', 'body']),
            'user_id' => $user?->id,
            'order_id' => $order?->id,
            'is_verified_purchase' => $order !== null,
            'status' => ReviewStatus::Pending,
        ]);

        return response()->json(['message' => 'Merci ! Votre avis sera publié après vérification.'], 201);
    }

    private function deliveredOrderFor(Product $product, ?int $userId, ?string $number, ?string $phone): ?Order
    {
        $query = Order::query()
            ->where('status', OrderStatus::Delivered)
            ->whereHas('items', fn ($q) => $q->where('product_id', $product->id));

        if ($userId) {
            $byUser = (clone $query)->where('user_id', $userId)->latest()->first();
            if ($byUser) {
                return $byUser;
            }
        }
        if ($number && $phone) {
            return $query->where('number', mb_strtoupper(trim($number)))
                ->where('customer_phone', PhoneNumber::normalize($phone))
                ->first();
        }

        return null;
    }
}
