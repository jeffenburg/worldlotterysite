<?php

namespace App\Services;

use App\Models\LinkClick;
use App\Models\PageView;

/**
 * Stores page views, and decides whether they came from a person or a crawler.
 *
 * Page views are sent by a script on the page, which already leaves out crawlers that don't run scripts.
 * All of a visitor's page views on one day share a verdict: "person" once they have moved the mouse, scrolled,
 * tapped or typed on any page, "crawler" when the browser says it is one, and "unsure" until either happens.
 */
class VisitRecorder
{
    // More page views than this by one visitor within an hour is a program, not somebody reading.
    public const MAX_PER_HOUR = 60;

    public function __construct(private ClickClassifier $classifier) {}

    /** @param  array{path: string, source?: ?string, country?: ?string, ip?: ?string, user_agent?: ?string, active: bool, automated: bool}  $data */
    public function record(array $data): PageView
    {
        $visitorId = $this->visitorId($data['ip'] ?? null, $data['user_agent'] ?? null);
        $earlier = PageView::where('visitor_id', $visitorId);
        $before = $earlier->clone()->value('visitor');

        $visitor = match (true) {
            $before === LinkClick::CRAWLER,
            $data['automated'],
            $this->classifier->isCrawler($data['user_agent'] ?? null),
            $earlier->clone()->where('created_at', '>=', now()->subHour())->count() >= self::MAX_PER_HOUR => LinkClick::CRAWLER,
            $before === LinkClick::PERSON, $data['active'] => LinkClick::PERSON,
            default => LinkClick::UNSURE,
        };
        if ($before !== null && $before !== $visitor) {
            $earlier->update(['visitor' => $visitor]);
        }

        return PageView::create([
            'path' => $data['path'],
            'source' => $data['source'] ?? null,
            'country' => $data['country'] ?? null,
            'visitor_id' => $visitorId,
            'visitor' => $visitor,
            'created_at' => now(),
        ]);
    }

    /** The same for one browser all day (UTC), and different the next, so nobody can be followed from day to day. */
    private function visitorId(?string $ip, ?string $userAgent): string
    {
        return substr(hash_hmac('sha256', now()->toDateString()."|{$ip}|{$userAgent}", config('app.key')), 0, 32);
    }
}
