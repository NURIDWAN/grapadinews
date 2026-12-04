<?php

namespace App\Http\Responses;

use Laravel\Fortify\Contracts\RegisterResponse as RegisterResponseContract;
use Symfony\Component\HttpFoundation\Response;

class RegisterResponse implements RegisterResponseContract
{
    public function toResponse($request): Response
    {
        if ($request->wantsJson()) {
            return response()->json([], Response::HTTP_CREATED);
        }

        $portal = $request->session()->pull('auth_portal');
        $destination = $portal === 'author'
            ? route('dashboard')
            : route('community.index');

        return redirect()->intended($destination);
    }
}
