<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;

final class Concerns
{
    public static function isAdmin(Request $request): bool
    {
        return $request->routeIs('admin.*');
    }

    public static function money(mixed $value): ?float
    {
        return $value === null ? null : round((float) $value, 2);
    }
}
