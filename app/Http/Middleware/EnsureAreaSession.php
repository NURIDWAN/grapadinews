<?php

namespace App\Http\Middleware;

use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class EnsureAreaSession
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next, string $area): Response
    {
        $user = Auth::user();

        if ($user && $this->belongsToAnotherArea($user, $area)) {
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            if ($area === 'community') {
                return $next($request);
            }

            return redirect()->route('login');
        }

        return $next($request);
    }

    private function belongsToAnotherArea(User $user, string $area): bool
    {
        $isEditorial = $user->hasAnyRole(User::EDITORIAL_ROLES);

        return $area === 'community'
            ? $isEditorial
            : ! $isEditorial;
    }
}
