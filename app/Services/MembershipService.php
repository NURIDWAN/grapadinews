<?php

namespace App\Services;

use App\Enums\MembershipTier;
use App\Models\User;
use Illuminate\Support\Carbon;

class MembershipService
{
    public const int FREE_POST_QUOTA = 10;

    public const int PREMIUM_MONTHLY_PRICE = 10000;

    public static function resolvedTier(User $user): MembershipTier
    {
        $tier = $user->membership_tier instanceof MembershipTier
            ? $user->membership_tier
            : MembershipTier::tryFrom((string) $user->membership_tier) ?? MembershipTier::Free;

        if ($user->hasRole('admin')) {
            return $tier === MembershipTier::Founding ? MembershipTier::Founding : MembershipTier::Pro;
        }

        if (! $tier->isPaid()) {
            return MembershipTier::Free;
        }

        if ($user->membership_expires_at !== null && $user->membership_expires_at->isPast()) {
            return MembershipTier::Free;
        }

        return $tier;
    }

    public static function hasActivePremium(User $user): bool
    {
        return self::resolvedTier($user)->isPaid();
    }

    public static function remainingFreePosts(User $user): ?int
    {
        if (self::hasActivePremium($user)) {
            return null;
        }

        return max(0, self::FREE_POST_QUOTA - (int) $user->free_posts_used);
    }

    public static function canCreateCommunityPost(User $user): bool
    {
        if (self::hasActivePremium($user)) {
            return true;
        }

        return (int) $user->free_posts_used < self::FREE_POST_QUOTA;
    }

    public static function consumePostQuota(User $user): bool
    {
        if (self::hasActivePremium($user)) {
            return true;
        }

        return User::query()
            ->whereKey($user->id)
            ->where('free_posts_used', '<', self::FREE_POST_QUOTA)
            ->increment('free_posts_used') === 1;
    }

    public static function quotaExceededMessage(): string
    {
        return sprintf(
            'Kuota %d posting gratis komunitas Anda telah habis. Aktifkan Premium untuk terus memposting.',
            self::FREE_POST_QUOTA,
        );
    }

    public static function activatePremium(User $user, int $months = 1, MembershipTier $tier = MembershipTier::Pro): void
    {
        $baseDate = $user->membership_expires_at instanceof Carbon && $user->membership_expires_at->isFuture()
            ? $user->membership_expires_at->copy()
            : now();

        $user->forceFill([
            'membership_tier' => $tier,
            'membership_expires_at' => $baseDate->addMonths(max(1, $months)),
            'is_verified_member' => true,
        ])->save();
    }
}
