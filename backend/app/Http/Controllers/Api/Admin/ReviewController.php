<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateReviewRequest;
use App\Http\Resources\ReviewResource;
use App\Models\Review;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class ReviewController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $reviews = Review::query()
            ->with('product:id,name,slug')
            ->when($request->query('status'), fn ($q, $s) => $q->where('status', $s))
            ->when($request->integer('rating'), fn ($q, $r) => $q->where('rating', $r))
            ->latest()
            ->paginate($request->integer('per_page', 20))
            ->withQueryString();

        $counts = Review::query()->selectRaw('status, COUNT(*) as total')->groupBy('status')->pluck('total', 'status');

        return ReviewResource::collection($reviews)->additional(['status_counts' => $counts]);
    }

    public function update(UpdateReviewRequest $request, Review $review): ReviewResource
    {
        $review->update($request->validated());

        return new ReviewResource($review->load('product:id,name,slug'));
    }

    public function destroy(Review $review): Response
    {
        $review->delete();

        return response()->noContent();
    }
}
