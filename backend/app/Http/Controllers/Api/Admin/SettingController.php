<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SettingsRequest;
use App\Models\Setting;
use App\Services\Settings\SettingsRepository;
use Illuminate\Http\JsonResponse;

class SettingController extends Controller
{
    public function index(SettingsRepository $settings): JsonResponse
    {
        return response()->json(['data' => $settings->grouped()]);
    }

    /** Only keys that already exist (seeded) can be written. */
    public function update(SettingsRequest $request, SettingsRepository $settings): JsonResponse
    {
        $known = Setting::query()->pluck('key')->all();
        $values = array_intersect_key($request->validated('settings'), array_flip($known));

        $settings->setMany(array_map(
            fn ($v) => is_string($v) ? strip_tags($v) : $v,
            $values,
        ));

        return response()->json(['data' => $settings->grouped(), 'message' => 'Paramètres enregistrés.']);
    }
}
