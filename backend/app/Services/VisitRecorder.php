<?php

namespace App\Services;

use App\Models\LinkClick;
use App\Models\PageView;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

/**
 * Stores page views, and decides whether they came from a person or a crawler.
 *
 * Page views are sent by a script on the page, which already leaves out crawlers that don't run scripts.
 * All of a visitor's page views on one day share a verdict: "person" once they have moved the mouse, scrolled,
 * tapped or typed on any page, "crawler" when the browser says it is one, and "unsure" until either happens.
 *
 * Some crawlers scroll and move the mouse too. Those give themselves away as a batch: many browsers from one country
 * within an hour that each open some page directly, never following a link, and nearly all a different page.
 */
class VisitRecorder
{
    // More page views than this by one visitor within an hour is a program, not somebody reading.
    public const MAX_PER_HOUR = 60;

    // A batch is at least this many such visitors within an hour, on at least half as many different pages.
    public const BATCH = 10;

    public function __construct(private ClickClassifier $classifier) {}

    /** @param  array{path: string, source?: ?string, country?: ?string, ip?: ?string, user_agent?: ?string, active: bool, automated: bool}  $data */
    public function record(array $data): PageView
    {
        $visitorId = DailyVisitor::id($data['ip'] ?? null, $data['user_agent'] ?? null, now());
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

        $view = PageView::create([
            'path' => $data['path'],
            'source' => $data['source'] ?? null,
            'country' => $data['country'] ?? null,
            'visitor_id' => $visitorId,
            'visitor' => $visitor,
            'created_at' => now(),
        ]);

        if ($view->source === 'direct') {
            $batch = $this->batches(PageView::where('country', $view->country)->where('created_at', '>=', now()->subHour()));
            if ($batch) {
                PageView::whereIn('visitor_id', $batch)->update(['visitor' => LinkClick::CRAWLER]);
                $this->classifier->rejectVisitors($batch, $view->country);
                $view->refresh();
            }
        }
        if ($before !== $view->visitor && $view->visitor !== LinkClick::UNSURE) {
            $this->classifier->reconsider($data['ip'] ?? null, $data['user_agent'] ?? null, $view->visitor);
        }

        return $view;
    }

    /**
     * Applies the batch rule to every stored page view. The other rules can't be applied again, because what they
     * go by isn't stored.
     *
     * @return array<string, int> visits per verdict
     */
    public function sortAll(): array
    {
        foreach (array_chunk($this->batches(PageView::query()), 1000) as $visitorIds) {
            PageView::whereIn('visitor_id', $visitorIds)->update(['visitor' => LinkClick::CRAWLER]);
        }

        $totals = PageView::query()->groupBy('visitor')->toBase()->pluck(DB::raw(PageView::COUNT_VISITS.' as visits'), 'visitor');

        return array_map(intval(...), [...array_fill_keys(array_keys(LinkClick::VISITORS), 0), ...$totals]);
    }

    /** Codes of the visitors in the query's page views who were part of a batch. */
    private function batches(Builder $views): array
    {
        // Only those who opened every page directly. Following any link, or coming from another site, rules them out.
        $visitors = $views->toBase()
            ->select('visitor_id', DB::raw('min(country) as country'), DB::raw('min(path) as path'), DB::raw('min(created_at) as first'))
            ->groupBy('visitor_id')
            ->havingRaw("sum(case when source = 'direct' then 0 else 1 end) = 0")
            ->orderBy('first')
            ->get()
            ->groupBy('country');

        $found = [];
        foreach ($visitors as $group) {
            $times = $group->map(fn ($visitor) => Carbon::parse($visitor->first)->getTimestamp())->all();
            $first = 0;
            foreach ($times as $last => $time) {
                while ($times[$first] < $time - 3600) {
                    $first++;
                }
                $hour = $group->slice($first, $last - $first + 1);
                if ($hour->count() >= self::BATCH && $hour->unique('path')->count() * 2 >= $hour->count()) {
                    foreach ($hour as $visitor) {
                        $found[$visitor->visitor_id] = true;
                    }
                }
            }
        }

        return array_map(strval(...), array_keys($found));
    }
}
