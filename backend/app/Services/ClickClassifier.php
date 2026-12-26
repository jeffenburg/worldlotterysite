<?php

namespace App\Services;

use App\Models\LinkClick;
use Illuminate\Support\Carbon;
use Jaybizzle\CrawlerDetect\CrawlerDetect;

/**
 * Decides whether a click on a play link came from a person or a crawler.
 *
 * The best evidence is "gesture": the /go/ route reads the Sec-Fetch headers, with which a browser says whether
 * somebody clicked or tapped to open the address.
 *   yes   the browser reports a click or tap
 *   no    the browser opened the address without one
 *   none  no such headers: an old browser, or a program that isn't a browser
 *   null  the click was recorded before we stored this
 *
 * None of it is proof. A crawler that drives a real browser and really clicks passes as a person, so anything
 * doubtful is "unsure" rather than guessed. After changing a rule, run `php artisan clicks:classify`.
 */
class ClickClassifier
{
    // More clicks than this from one IP address within an hour is a program working through the links.
    public const MAX_PER_HOUR = 10;

    private CrawlerDetect $crawlers;

    public function __construct()
    {
        // Without a list of its own, CrawlerDetect also reads the headers of the current request.
        $this->crawlers = new CrawlerDetect(['HTTP_USER_AGENT' => '']);
    }

    public function classify(?string $userAgent, ?string $referer, ?string $gesture): string
    {
        $userAgent = trim((string) $userAgent);
        if ($userAgent === '' || $this->crawlers->isCrawler($userAgent)) {
            return LinkClick::CRAWLER;
        }
        if ($gesture === 'yes') {
            return LinkClick::PERSON;
        }
        // Chrome has sent these headers since version 80, so without them it probably isn't Chrome.
        $fakeChrome = $gesture === 'none' && preg_match('~\bChrome/(\d+)~', $userAgent, $m) && (int) $m[1] >= 80;
        if ($gesture === 'no' || $fakeChrome) {
            return LinkClick::UNSURE;
        }

        // Browsers say which of our pages the link was on. Programs that go straight to the address mostly don't.
        return $this->isOurPage($referer) ? LinkClick::PERSON : LinkClick::UNSURE;
    }

    /** Stores a click with its verdict. If it is one too many from its address, the hour's others change with it. */
    public function record(array $data): LinkClick
    {
        $visitor = $this->classify($data['user_agent'] ?? null, $data['referer'] ?? null, $data['gesture'] ?? null);

        if (! empty($data['ip'])) {
            $sameAddress = LinkClick::where('ip', $data['ip'])->where('created_at', '>=', now()->subHour());
            if ($sameAddress->count() >= self::MAX_PER_HOUR) {
                $sameAddress->update(['visitor' => LinkClick::CRAWLER]);
                $visitor = LinkClick::CRAWLER;
            }
        }

        return LinkClick::create([...$data, 'visitor' => $visitor]);
    }

    /**
     * Applies the rules to every stored click.
     *
     * @return array<string, int> clicks per verdict
     */
    public function classifyAll(): array
    {
        $verdicts = [];
        $byAddress = [];
        foreach (LinkClick::query()->select(['id', 'ip', 'user_agent', 'referer', 'gesture', 'created_at'])->lazyById(1000) as $click) {
            $verdicts[$click->id] = $this->classify($click->user_agent, $click->referer, $click->gesture);
            if ($click->ip) {
                $byAddress[$click->ip][] = ['id' => $click->id, 'at' => $click->created_at];
            }
        }

        foreach ($byAddress as $clicks) {
            usort($clicks, fn ($a, $b) => $a['at'] <=> $b['at']);
            foreach ($clicks as $last => $click) {
                $first = $last - self::MAX_PER_HOUR;
                if ($first >= 0 && $clicks[$first]['at'] >= Carbon::parse($click['at'])->subHour()) {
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

    private function isOurPage(?string $referer): bool
    {
        $host = strtolower((string) parse_url((string) $referer, PHP_URL_HOST));

        return in_array($host, ['www.worldlotterysite.com', 'worldlotterysite.com'], true);
    }
}
