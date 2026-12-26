<?php

namespace App\Services;

use App\Models\LinkClick;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

/** Totals over a period, for the graphs on the admin's Visits and Clicks pages. Days are UTC. */
class PeriodStats
{
    // Length in days (null is everything) and what one bar covers.
    public const PERIODS = [
        '7d' => ['label' => '7 days', 'days' => 7, 'bar' => 'day'],
        '30d' => ['label' => '30 days', 'days' => 30, 'bar' => 'day'],
        '90d' => ['label' => '90 days', 'days' => 90, 'bar' => 'week'],
        '12m' => ['label' => '12 months', 'days' => 365, 'bar' => 'month'],
        'all' => ['label' => 'All time', 'days' => null, 'bar' => 'month'],
    ];

    /** The first day of a period. Weeks and months start on their first day, so that every bar but the last is whole. */
    public function start(string $period, Builder $query): Carbon
    {
        ['days' => $days, 'bar' => $bar] = self::PERIODS[$period];
        if ($days === null) {
            $first = $query->clone()->min('created_at');

            return $this->barStart($first ? Carbon::parse($first)->utc() : now(), $bar);
        }

        return $period === '12m'
            ? now()->startOfMonth()->subMonths(11)
            : $this->barStart(now()->subDays($days - 1), $bar);
    }

    /**
     * One entry per bar, empty ones included. The query is for a table with created_at and visitor columns.
     *
     * @param  string  $count  what to count, as SQL. It has to add up across days.
     * @return list<array{label: string, title: string, person: int, unsure: int, crawler: int}>
     */
    public function bars(string $period, Builder $query, string $count = 'count(*)'): array
    {
        $bar = self::PERIODS[$period]['bar'];
        $start = $this->start($period, $query);

        $bars = [];
        for ($day = $start->copy(); $day <= now(); $day = $day->copy()->add(1, $bar)) {
            $bars[$day->toDateString()] = [
                'label' => $day->format($bar === 'month' ? 'M Y' : 'j M'),
                'title' => match ($bar) {
                    'day' => $day->format('D j M Y'),
                    'week' => 'Week of '.$day->format('j M Y'),
                    'month' => $day->format('F Y'),
                },
                ...array_fill_keys(array_keys(LinkClick::VISITORS), 0),
            ];
        }

        $rows = $query->clone()
            ->select('visitor', DB::raw('date(created_at) as day'), DB::raw("{$count} as total"))
            ->where('created_at', '>=', $start)
            ->groupBy('day', 'visitor')
            ->toBase()
            ->get();
        foreach ($rows as $row) {
            $key = $this->barStart(Carbon::parse($row->day), $bar)->toDateString();
            if (isset($bars[$key])) {
                $bars[$key][$row->visitor] += (int) $row->total;
            }
        }

        return array_values($bars);
    }

    /** Round values for the graph's scale, from 0 up to at least the highest bar. */
    public static function scale(int $highest): array
    {
        $step = 1;
        for ($power = 1; $step * 4 < $highest; $power *= 10) {
            foreach ([1, 2, 5] as $first) {
                $step = $first * $power;
                if ($step * 4 >= $highest) {
                    break;
                }
            }
        }

        return range(0, max(1, (int) ceil($highest / $step)) * $step, $step);
    }

    private function barStart(Carbon $day, string $bar): Carbon
    {
        return match ($bar) {
            'day' => $day->copy()->startOfDay(),
            'week' => $day->copy()->startOfWeek(Carbon::MONDAY),
            'month' => $day->copy()->startOfMonth(),
        };
    }
}
