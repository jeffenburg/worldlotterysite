<?php

namespace App\Services;

/** Country names and flags by two-letter code, both from the flag-icons package (public/flags has its licence). */
class Countries
{
    private static ?array $names = null;

    public static function name(?string $code): string
    {
        self::$names ??= json_decode(file_get_contents(resource_path('data/countries.json')), true);

        return $code ? self::$names[strtoupper($code)] ?? $code : 'Unknown';
    }

    /** Address of the flag, or null when there isn't one. Windows doesn't show flag emoji, so these are pictures. */
    public static function flag(?string $code): ?string
    {
        $file = 'flags/'.strtolower((string) $code).'.svg';

        return $code && preg_match('/^[a-z]{2}$/i', $code) && is_file(public_path($file)) ? asset($file) : null;
    }
}
