<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UploadRequest;
use App\Support\ImageStorage;
use App\Support\Media;
use Illuminate\Http\JsonResponse;

class UploadController extends Controller
{
    public function __invoke(UploadRequest $request, ImageStorage $storage): JsonResponse
    {
        $path = $storage->store($request->file('file'), $request->validated('folder'));

        return response()->json(['path' => $path, 'url' => Media::url($path)], 201);
    }
}
