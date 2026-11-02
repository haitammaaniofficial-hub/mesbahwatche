<?php

namespace App\Enums;

enum BannerPlacement: string
{
    case Hero = 'hero';
    case Promo = 'promo';
    case Story = 'story';
    case Social = 'social';
}
