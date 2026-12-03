<?php

namespace App\Enums;

enum MembershipTier: string
{
    case Free = 'free';
    case Pro = 'pro';
    case Founding = 'founding';

    public function label(): string
    {
        return match ($this) {
            self::Free => 'FREE MEMBER',
            self::Pro => 'PREMIUM MEMBER',
            self::Founding => 'FOUNDING MEMBER',
        };
    }

    public function title(): string
    {
        return match ($this) {
            self::Free => 'Free Member',
            self::Pro => 'Premium Member',
            self::Founding => 'Founding Member',
        };
    }

    public function isPaid(): bool
    {
        return $this !== self::Free;
    }

    public function monthlyPrice(): int
    {
        return match ($this) {
            self::Free => 0,
            self::Pro => 10000,
            self::Founding => 0,
        };
    }
}
