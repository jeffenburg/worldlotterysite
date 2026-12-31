<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class LinkClick extends Model
{
    public const PERSON = 'person';

    public const UNSURE = 'unsure';

    public const CRAWLER = 'crawler';

    // Who clicked, as decided by App\Services\ClickClassifier.
    public const VISITORS = [self::PERSON => 'People', self::UNSURE => 'Unsure', self::CRAWLER => 'Crawlers'];

    public $timestamps = false;

    protected $fillable = [
        'slug',
        'placement',
        'target_url',
        'ip',
        'country',
        'region',
        'city',
        'user_agent',
        'referer',
        'gesture',
        'visitor',
        'created_at',
    ];

    // Whether an address is on the public site.
    public static function isOurSite(?string $url): bool
    {
        $host = strtolower((string) parse_url((string) $url, PHP_URL_HOST));

        return in_array($host, ['www.worldlotterysite.com', 'worldlotterysite.com'], true);
    }

    /** The page the link was on: just its path on our site, and without the https:// elsewhere. */
    public function shortReferer(): ?string
    {
        if (! $this->referer) {
            return null;
        }

        return self::isOurSite($this->referer)
            ? preg_replace('~^https?://[^/?#]+/?~i', '/', $this->referer)
            : preg_replace('~^https?://(www\.)?~i', '', $this->referer);
    }

    protected $casts = [
        'created_at' => 'datetime',
    ];
}
