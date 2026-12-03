<?php

namespace App\Enums;

enum OpportunityCategory: string
{
    case Partnership = 'partnership';
    case Business = 'business';
    case ProductService = 'product_service';
    case Property = 'property';
    case Investment = 'investment';
    case Other = 'other';

    public function label(): string
    {
        return match ($this) {
            self::Partnership => 'PARTNERSHIP',
            self::Business => 'PROMOSI USAHA',
            self::ProductService => 'PRODUK & JASA',
            self::Property => 'PROPERTY',
            self::Investment => 'INVESTMENT',
            self::Other => 'OPPORTUNITY',
        };
    }
}
