<?php

namespace App\Http\Responses;

use App\Models\User;
use Laravel\Fortify\Contracts\LoginResponse as LoginResponseContract;
use Symfony\Component\HttpFoundation\Response;

class LoginResponse implements LoginResponseContract
{
    public function toResponse($request): Response
    {
        $user = $request->user();
        $portal = $request->wantsJson()
            ? null
            : $request->session()->pull('auth_portal');
        $destination = match ($portal) {
            'community' => $user?->hasRole(User::MEMBER_ROLE)
                ? route('community.index')
                : route('community.login'),
            'admin' => $user?->hasRole('admin')
                ? route('admin.dashboard')
                : route('admin.login'),
            'author' => $user?->hasAnyRole(['admin', User::AUTHOR_ROLE, 'editor', 'contributor'])
                ? route('dashboard')
                : route('author.login'),
            default => $user?->hasAnyRole(User::EDITORIAL_ROLES)
                ? route('dashboard')
                : route('community.index'),
        };

        if ($request->wantsJson()) {
            return response()->json([
                'two_factor' => false,
                'redirect' => $destination,
            ]);
        }

        return redirect()->intended($destination);
    }
}
