<?php

namespace App\Enums;

enum CommunityPostType: string
{
    case General = 'general';
    case Opportunity = 'opportunity';
    case EventShare = 'event_share';

    public function label(): string
    {
        return match ($this) {
            self::General => 'Diskusi',
            self::Opportunity => 'Peluang Bisnis',
            self::EventShare => 'Event',
        };
    }
}
