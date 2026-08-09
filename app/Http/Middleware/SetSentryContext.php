<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SetSentryContext
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next)
    {
        if (auth()->check()) {
            \Sentry\configureScope(function (\Sentry\State\Scope $scope) {
                $scope->setUser([
                    'id'    => auth()->id(),
                    'email' => auth()->user()->email,
                ]);
                $scope->setTag('tenant', 'demo-tenant'); // في TOGETHER: tenant()->uuid
            });
        }
        return $next($request);
    }
}