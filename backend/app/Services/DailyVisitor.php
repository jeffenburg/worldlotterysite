<?php

namespace App\Services;

use Carbon\CarbonInterface;

/**
 * A code for one browser on one day (UTC). It is different the next day, so nobody can be followed from day to day.
 * It depends on APP_KEY, so codes only match when they are made on the live backend: page views store the code
 * but not the IP address it came from.
 */
class DailyVisitor
{
    public static function id(?string $ip, ?string $userAgent, CarbonInterface $at): string
    {
        return substr(hash_hmac('sha256', $at->copy()->utc()->toDateString()."|{$ip}|{$userAgent}", config('app.key')), 0, 32);
    }
}
