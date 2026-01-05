<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class CheckApiKey
{
public function handle($request, Closure $next)
{
    $headerKey = trim($request->header('X-API-KEY'));
    $envKey = trim(env('APP_KEY'));

    if ($headerKey !== $envKey) {
        return response()->json([
            'error' => 'Unauthorized request',
            'received' => $headerKey,
            'expected' => $envKey,
        ], 401);
    }

    return $next($request);
}

}

