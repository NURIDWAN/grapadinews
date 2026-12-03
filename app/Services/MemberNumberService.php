<?php

namespace App\Services;

use App\Models\User;

class MemberNumberService
{
    public static function format(int $userId, ?int $year = null): string
    {
        $resolvedYear = $year ?? (int) now()->format('Y');

        return sprintf('GC-%d-%06d', $resolvedYear, $userId);
    }

    public static function assignToUser(User $user): void
    {
        if (! empty($user->member_number)) {
            return;
        }

        $since = $user->member_since ?? $user->created_at ?? now();
        $year = (int) $since->format('Y');

        $user->forceFill([
            'member_number' => self::format($user->id, $year),
            'member_since' => $since,
        ])->saveQuietly();
    }
}
