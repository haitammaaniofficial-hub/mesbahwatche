<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Restricts a route to back-office users holding an admin-scoped token.
 * Usage: `backoffice` (staff or admin) or `backoffice:admin` (admin only).
 */
class EnsureBackOffice
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();

        $allowed = $user
            && $user->isBackOffice()
            && $user->tokenCan('admin')
            && ($roles === [] || in_array($user->role->value, $roles, true));

        if (! $allowed) {
            return response()->json(['message' => 'Accès refusé.'], 403);
        }

        return $next($request);
    }
}
