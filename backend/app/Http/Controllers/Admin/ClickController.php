<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\LinkClick;
use App\Services\ClickClassifier;
use App\Services\PeriodStats;
use App\Services\VisitRecorder;
use DomainException;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class ClickController extends Controller
{
    public function index(Request $request, PeriodStats $periodStats)
    {
        $search = trim((string) $request->query('q', ''));
        $period = $this->choice($request, 'period', PeriodStats::PERIODS, '30d');
        $visitor = $this->choice($request, 'visitor', [...LinkClick::VISITORS, 'all' => 'Everyone'], LinkClick::PERSON);
        // The graph shows people only unless asked for everything, because crawlers can dwarf them.
        $everything = $request->boolean('everything');

        $clicks = LinkClick::query()
            ->when($visitor !== 'all', fn ($query) => $query->where('visitor', $visitor))
            ->when($search, fn ($query) => $query->where(fn ($q) => $q
                ->where('slug', 'ilike', "%{$search}%")
                ->orWhere('placement', 'ilike', "%{$search}%")
                ->orWhere('country', 'ilike', "%{$search}%")))
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->paginate(50)
            ->withQueryString();

        $start = $periodStats->start($period, LinkClick::query());

        return view('admin.clicks.index', [
            'clicks' => $clicks,
            'search' => $search,
            'period' => $period,
            'visitor' => $visitor,
            'everything' => $everything,
            'bars' => $periodStats->bars($period, LinkClick::query()),
            'stats' => [
                'Today' => $this->totals(now()->startOfDay()),
                'Last 7 days' => $this->totals(now()->subDays(7)),
                'All time' => $this->totals(),
            ],
            'topSlugs' => $this->top('slug', $start),
            'topCountries' => $this->top('country', $start),
        ]);
    }

    /** Applies the current rules to everything stored, visits first because clicks depend on them. */
    public function sort(VisitRecorder $visits, ClickClassifier $clicks)
    {
        set_time_limit(300);
        try {
            [$visitTotals, $clickTotals] = DB::transaction(fn () => [$visits->sortAll(), $clicks->sortAll()]);
        } catch (DomainException $e) {
            return redirect()->route('admin.clicks.index')->with('error', $e->getMessage());
        }

        $list = fn (array $totals) => number_format($totals['person']).' by people, '.number_format($totals['unsure']).' unsure and '.number_format($totals['crawler']).' by crawlers';

        return redirect()->route('admin.clicks.index')
            ->with('success', "Sorted again. Clicks: {$list($clickTotals)}. Visits: {$list($visitTotals)}.");
    }

    private function choice(Request $request, string $name, array $allowed, string $default): string
    {
        $value = $request->query($name);

        return is_string($value) && isset($allowed[$value]) ? $value : $default;
    }

    /** Clicks per kind of visitor. */
    private function totals(?Carbon $since = null): array
    {
        $totals = LinkClick::query()
            ->when($since, fn ($query) => $query->where('created_at', '>=', $since))
            ->groupBy('visitor')
            ->toBase()
            ->pluck(DB::raw('count(*) as clicks'), 'visitor');

        return array_map(fn ($visitor) => (int) ($totals[$visitor] ?? 0), array_combine(array_keys(LinkClick::VISITORS), array_keys(LinkClick::VISITORS)));
    }

    /** The values people clicked most, with their number of clicks. */
    private function top(string $column, Carbon $since)
    {
        return LinkClick::query()
            ->select($column, DB::raw('count(*) as clicks'))
            ->where('visitor', LinkClick::PERSON)
            ->where('created_at', '>=', $since)
            ->whereNotNull($column)
            ->groupBy($column)
            ->orderByDesc('clicks')
            ->orderBy($column)
            ->limit(8)
            ->toBase()
            ->pluck('clicks', $column);
    }
}
