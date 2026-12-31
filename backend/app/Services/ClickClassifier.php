<?php

namespace App\Services;

use App\Models\LinkClick;
use App\Models\PageView;
use Carbon\CarbonInterface;
use DomainException;
use Jaybizzle\CrawlerDetect\CrawlerDetect;

/**
 * Decides whether a click on a play link came from a person or a crawler.
 *
 * What the browser says about a click can be faked, and is: crawlers report real clicks and name pages of ours they
 * never opened. So a click only counts as a person's when the same browser was also seen being used on the site that
 * day (App\Services\VisitRecorder). Without that it is "unsure", as are all clicks from before visits were counted.
 *
 * "gesture" comes from the Sec-Fetch headers, read in the /go/ route:
 *   yes   the browser reports a click or tap
 *   no    the browser opened the address without one
 *   none  no such headers: an old browser, or a program that isn't a browser
 *   null  the click was recorded before we stored this
 *
 * After changing a rule, press "Sort again" on the live admin's Clicks page.
 */
class ClickClassifier
{
    // More clicks than this from one IP address within an hour is a program working through the links.
    public const MAX_PER_HOUR = 10;

    // The first version of each browser to send the Sec-Fetch headers. A newer one without them is something else.
    // Safari started in 16.4.
    private const SENDS_HEADERS_SINCE = ['~\bChrome/(\d+)~' => 80, '~\bFirefox/(\d+)~' => 90, '~\bVersion/(\d+)\S* .*Safari/~' => 17];

    private CrawlerDetect $crawlers;

    public function __construct()
    {
        // Without a list of its own, CrawlerDetect also reads the headers of the current request.
        $this->crawlers = new CrawlerDetect(['HTTP_USER_AGENT' => '']);
    }

    /** @param  ?string  $seenAs  the verdict on this browser's page views that day, or null when it had none */
    public function classify(?string $userAgent, ?string $gesture, ?string $seenAs): string
    {
        if ($seenAs === LinkClick::CRAWLER || $this->isCrawler($userAgent)) {
            return LinkClick::CRAWLER;
        }

        $believable = $gesture !== 'no' && ! ($gesture === 'none' && $this->shouldSendHeaders($userAgent));

        return $seenAs === LinkClick::PERSON && $believable ? LinkClick::PERSON : LinkClick::UNSURE;
    }

    /** Whether the browser name is missing, or on the list of known crawlers and scripts. */
    public function isCrawler(?string $userAgent): bool
    {
        $userAgent = trim((string) $userAgent);

        return $userAgent === '' || $this->crawlers->isCrawler($userAgent);
    }

    /** Stores a click with its verdict. If it is one too many from its address, the hour's others change with it. */
    public function record(array $data): LinkClick
    {
        $ids = $this->visitorIds($data['ip'] ?? null, $data['user_agent'] ?? null, now());
        $seen = PageView::whereIn('visitor_id', $ids)->pluck('visitor', 'visitor_id');
        $visitor = $this->classify($data['user_agent'] ?? null, $data['gesture'] ?? null, $this->seenAs($ids, $seen->all()));

        if (! empty($data['ip'])) {
            $sameAddress = LinkClick::where('ip', $data['ip'])->where('created_at', '>=', now()->subHour());
            if ($sameAddress->count() >= self::MAX_PER_HOUR) {
                $sameAddress->update(['visitor' => LinkClick::CRAWLER]);
                $visitor = LinkClick::CRAWLER;
            }
        }

        return LinkClick::create([...$data, 'visitor' => $visitor, 'created_at' => now()]);
    }

    /**
     * Looks again at the last day's clicks by one browser, after a page view changed what we know about it.
     * On a phone, the tap on a play link can be the first sign of a person, and the click can be stored before it.
     */
    public function reconsider(?string $ip, ?string $userAgent, string $seenAs): void
    {
        $clicks = LinkClick::where('ip', $ip)->where('user_agent', $userAgent)
            ->where('created_at', '>=', now()->startOfDay())
            ->where('visitor', '!=', LinkClick::CRAWLER)->get();
        foreach ($clicks as $click) {
            $click->update(['visitor' => $this->classify($userAgent, $click->gesture, $seenAs)]);
        }
    }

    /** Marks today's clicks by browsers whose page views turned out to be a crawler's. */
    public function rejectVisitors(array $visitorIds, ?string $country): void
    {
        $visitorIds = array_flip($visitorIds);
        $clicks = LinkClick::where('country', $country)->where('visitor', '!=', LinkClick::CRAWLER)
            ->where('created_at', '>=', now()->startOfDay())->get()
            ->filter(fn ($click) => isset($visitorIds[DailyVisitor::id($click->ip, $click->user_agent, $click->created_at)]));
        LinkClick::whereIn('id', $clicks->modelKeys())->update(['visitor' => LinkClick::CRAWLER]);
    }

    /**
     * Applies the rules to every stored click. Page views have to be sorted first (VisitRecorder::sortAll).
     *
     * @return array<string, int> clicks per verdict
     *
     * @throws DomainException when run with another APP_KEY than the page views were recorded with
     */
    public function sortAll(): array
    {
        $seen = PageView::query()->toBase()->distinct()->pluck('visitor', 'visitor_id')->all();

        $matched = false;
        $verdicts = [];
        $byAddress = [];
        foreach (LinkClick::query()->select(['id', 'ip', 'user_agent', 'gesture', 'created_at'])->lazyById(1000) as $click) {
            // Without any page views on record there is nothing to look up.
            $ids = $seen ? $this->visitorIds($click->ip, $click->user_agent, $click->created_at) : [];
            $seenAs = $this->seenAs($ids, $seen);
            $matched = $matched || $seenAs !== null;
            $verdicts[$click->id] = $this->classify($click->user_agent, $click->gesture, $seenAs);
            if ($click->ip) {
                $byAddress[$click->ip][] = ['id' => $click->id, 'at' => $click->created_at->getTimestamp()];
            }
        }

        // With another APP_KEY than the live site's, nobody is recognised and every person would turn into "unsure".
        if ($seen && $verdicts && ! $matched) {
            throw new DomainException("None of the clicks could be matched to a visit, so nothing was changed. This only works on the live site's own admin, not on a local copy.");
        }

        foreach ($byAddress as $clicks) {
            usort($clicks, fn ($a, $b) => $a['at'] <=> $b['at']);
            foreach ($clicks as $last => $click) {
                $first = $last - self::MAX_PER_HOUR;
                if ($first >= 0 && $clicks[$first]['at'] >= $click['at'] - 3600) {
                    foreach (range($first, $last) as $i) {
                        $verdicts[$clicks[$i]['id']] = LinkClick::CRAWLER;
                    }
                }
            }
        }

        $totals = array_fill_keys(array_keys(LinkClick::VISITORS), 0);
        foreach (collect($verdicts)->keys()->groupBy(fn ($id) => $verdicts[$id]) as $visitor => $ids) {
            $totals[$visitor] = $ids->count();
            foreach ($ids->chunk(1000) as $chunk) {
                LinkClick::whereIn('id', $chunk->all())->update(['visitor' => $visitor]);
            }
        }

        return $totals;
    }

    /** The browser's code for the day, and the day before's for someone who was already here before midnight (UTC). */
    private function visitorIds(?string $ip, ?string $userAgent, CarbonInterface $at): array
    {
        return array_values(array_unique([
            DailyVisitor::id($ip, $userAgent, $at),
            DailyVisitor::id($ip, $userAgent, $at->copy()->subHour()),
        ]));
    }

    private function seenAs(array $visitorIds, array $seen): ?string
    {
        $verdicts = array_intersect_key($seen, array_flip($visitorIds));
        foreach ([LinkClick::CRAWLER, LinkClick::PERSON, LinkClick::UNSURE] as $verdict) {
            if (in_array($verdict, $verdicts, true)) {
                return $verdict;
            }
        }

        return null;
    }

    private function shouldSendHeaders(string $userAgent): bool
    {
        foreach (self::SENDS_HEADERS_SINCE as $pattern => $version) {
            if (preg_match($pattern, $userAgent, $match) && (int) $match[1] >= $version) {
                return true;
            }
        }

        return false;
    }
}
