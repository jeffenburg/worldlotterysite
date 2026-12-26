<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\LinkClick;
use App\Models\PageView;
use App\Services\PeriodStats;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class VisitController extends Controller
{
    public function __invoke(Request $request, PeriodStats $periodStats)
    {
        $period = $request->query('period');
        $period = is_string($period) && isset(PeriodStats::PERIODS[$period]) ? $period : '30d';

        // Clicks were recorded long before visits, so the two are only compared from the first visit on.
        $first = PageView::min('created_at');
        $first = $first ? Carbon::parse($first)->utc() : now();
        $start = $periodStats->start($period, PageView::query())->max($first);

        $views = PageView::where('visitor', LinkClick::PERSON)->where('created_at', '>=', $start);
        $clicks = LinkClick::where('visitor', LinkClick::PERSON)->where('created_at', '>=', $start);

        return view('admin.visits.index', [
            'period' => $period,
            'everything' => $request->boolean('everything'),
            'first' => $first,
            'stats' => [
                'Today' => $this->totals(now()->startOfDay()),
                'Last 7 days' => $this->totals(now()->subDays(7)),
                'All time' => $this->totals(),
            ],
            'visitBars' => $periodStats->bars($period, PageView::query(), PageView::COUNT_VISITS),
            'clickBars' => $periodStats->bars($period, LinkClick::query()),
            'countries' => $this->countries($views, $clicks),
            'pages' => $this->pages($views, $clicks),
            'sources' => $views->clone()
                ->whereNotNull('source')
                ->select('source', DB::raw(PageView::COUNT_VISITS.' as visits'))
                ->groupBy('source')->orderByDesc('visits')->orderBy('source')
                ->limit(15)->toBase()->pluck('visits', 'source'),
        ]);
    }

    /** Visits per kind of visitor, and the pages people opened. */
    private function totals(?Carbon $since = null): array
    {
        $rows = PageView::query()
            ->when($since, fn ($query) => $query->where('created_at', '>=', $since))
            ->select('visitor', DB::raw(PageView::COUNT_VISITS.' as visits'), DB::raw('count(*) as pages'))
            ->groupBy('visitor')->toBase()->get()->keyBy('visitor');

        $totals = ['pages' => (int) ($rows[LinkClick::PERSON]->pages ?? 0)];
        foreach (array_keys(LinkClick::VISITORS) as $visitor) {
            $totals[$visitor] = (int) ($rows[$visitor]->visits ?? 0);
        }

        return $totals;
    }

    /** Visits, page views and clicks per country code ('' when it isn't known), most visits first. */
    private function countries(Builder $views, Builder $clicks): Collection
    {
        $clicksByCountry = $clicks->clone()
            ->select('country', DB::raw('count(*) as clicks'))
            ->groupBy('country')->toBase()->pluck('clicks', 'country');

        return $views->clone()
            ->select('country', DB::raw(PageView::COUNT_VISITS.' as visits'), DB::raw('count(*) as pages'))
            ->groupBy('country')->orderByDesc('visits')->orderBy('country')
            ->limit(30)->toBase()->get()
            ->map(fn ($row) => [
                'code' => $row->country,
                'visits' => (int) $row->visits,
                'pages' => (int) $row->pages,
                'clicks' => (int) ($clicksByCountry[$row->country ?? ''] ?? 0),
            ]);
    }

    /** Visits and clicks per page, most visits first. */
    private function pages(Builder $views, Builder $clicks): Collection
    {
        // A click stores the full address of the page it was on.
        $clicksByPath = [];
        $referers = $clicks->clone()
            ->whereNotNull('referer')
            ->select('referer', DB::raw('count(*) as clicks'))
            ->groupBy('referer')->toBase()->pluck('clicks', 'referer');
        foreach ($referers as $referer => $count) {
            if (LinkClick::isOurSite($referer)) {
                $path = parse_url($referer, PHP_URL_PATH) ?: '/';
                $clicksByPath[$path] = ($clicksByPath[$path] ?? 0) + (int) $count;
            }
        }

        return $views->clone()
            ->select('path', DB::raw(PageView::COUNT_VISITS.' as visits'))
            ->groupBy('path')->orderByDesc('visits')->orderBy('path')
            ->limit(30)->toBase()->get()
            ->map(fn ($row) => ['path' => $row->path, 'visits' => (int) $row->visits, 'clicks' => $clicksByPath[$row->path] ?? 0]);
    }
}
