<?php

namespace App\Services;

use Jaybizzle\CrawlerDetect\CrawlerDetect;

/** Turns a user agent into something readable, like "Chrome on Windows" or "AhrefsBot (crawler)". */
class BrowserName
{
    // The first match wins, because most browsers also name the ones they're built on.
    private const BROWSERS = [
        '~\bFBA[NV]/|FB_IAB~' => 'Facebook app',
        '~\bInstagram\b~' => 'Instagram app',
        '~\bGSA/~' => 'Google app',
        '~\bEdg(e|A|iOS)?/~' => 'Edge',
        '~\bOPR/|\bOpera\b|\bOPiOS/~' => 'Opera',
        '~SamsungBrowser/~' => 'Samsung Internet',
        '~\bYaBrowser/~' => 'Yandex Browser',
        '~\bVivaldi/~' => 'Vivaldi',
        '~\bUC ?Browser/~' => 'UC Browser',
        '~\bDuckDuckGo/|\bDdg/~' => 'DuckDuckGo',
        '~\bMiuiBrowser/~' => 'Xiaomi Browser',
        '~\bFirefox/|\bFxiOS/~' => 'Firefox',
        '~\bChromium/~' => 'Chromium',
        '~\bChrome/|\bCriOS/~' => 'Chrome',
        '~\bMSIE |\bTrident/~' => 'Internet Explorer',
        '~\bVersion/.*Safari/~' => 'Safari',
        '~\bAppleWebKit/.*Mobile/~' => 'In-app browser',
    ];

    private const SYSTEMS = [
        '~\biPhone\b~' => 'iPhone',
        '~\biPad\b~' => 'iPad',
        '~\bAndroid\b~' => 'Android',
        '~\bWindows\b~' => 'Windows',
        '~\bCrOS\b~' => 'ChromeOS',
        '~\bMac OS X\b|\bMacintosh\b~' => 'Mac',
        '~\bLinux\b|\bX11\b~' => 'Linux',
    ];

    private static ?CrawlerDetect $crawlers = null;

    public static function readable(?string $userAgent): string
    {
        $userAgent = trim((string) $userAgent);
        if ($userAgent === '') {
            return 'Not given';
        }

        self::$crawlers ??= new CrawlerDetect(['HTTP_USER_AGENT' => '']);
        if (self::$crawlers->isCrawler($userAgent)) {
            return trim((string) self::$crawlers->getMatches(), " /;(\t").' (crawler)';
        }

        $browser = self::first(self::BROWSERS, $userAgent);
        $system = self::first(self::SYSTEMS, $userAgent);

        return match (true) {
            $browser && $system => "{$browser} on {$system}",
            default => $browser ?? $system ?? 'Unknown browser',
        };
    }

    private static function first(array $names, string $userAgent): ?string
    {
        foreach ($names as $pattern => $name) {
            if (preg_match($pattern, $userAgent)) {
                return $name;
            }
        }

        return null;
    }
}
