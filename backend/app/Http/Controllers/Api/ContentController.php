<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Storefront\ContactRequest;
use App\Http\Requests\Storefront\NewsletterRequest;
use App\Http\Resources\FaqResource;
use App\Http\Resources\PageResource;
use App\Models\ContactMessage;
use App\Models\Faq;
use App\Models\NewsletterSubscriber;
use App\Models\Page;
use App\Services\Settings\SettingsRepository;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ContentController extends Controller
{
    public function settings(SettingsRepository $settings): JsonResponse
    {
        return response()->json(['data' => $settings->public()]);
    }

    public function page(string $slug): PageResource
    {
        return new PageResource(Page::query()->where('slug', $slug)->where('is_published', true)->firstOrFail());
    }

    public function faqs(): AnonymousResourceCollection
    {
        return FaqResource::collection(Faq::query()->where('is_active', true)->orderBy('category')->orderBy('position')->get());
    }

    public function newsletter(NewsletterRequest $request): JsonResponse
    {
        NewsletterSubscriber::query()->updateOrCreate(
            ['email' => mb_strtolower($request->validated('email'))],
            ['source' => $request->validated('source'), 'unsubscribed_at' => null],
        );

        return response()->json(['message' => 'Merci ! Vous êtes bien inscrit(e).'], 201);
    }

    public function contact(ContactRequest $request): JsonResponse
    {
        ContactMessage::query()->create([
            ...$request->safe()->except('website'),
            'ip_address' => $request->ip(),
        ]);

        return response()->json(['message' => 'Message envoyé. Nous vous répondons au plus vite.'], 201);
    }
}
