<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\ContactMessage;
use App\Models\NewsletterSubscriber;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class MessageController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        return response()->json(ContactMessage::query()->latest()->paginate($request->integer('per_page', 20)));
    }

    public function markRead(ContactMessage $message): JsonResponse
    {
        $message->update(['is_read' => true]);

        return response()->json(['data' => $message]);
    }

    public function destroy(ContactMessage $message): Response
    {
        $message->delete();

        return response()->noContent();
    }

    public function subscribers(Request $request): JsonResponse
    {
        return response()->json(NewsletterSubscriber::query()->whereNull('unsubscribed_at')->latest()->paginate($request->integer('per_page', 50)));
    }
}
