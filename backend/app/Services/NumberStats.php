<?php

namespace App\Services;

use App\Models\Lottery;
use Illuminate\Support\Facades\DB;

/**
 * How often each number has come up across every stored draw of a lottery.
 * Done with two aggregate queries, so it stays cheap however much history builds up.
 */
class NumberStats
{
    /**
     * @return array{draw_count: int, first_draw_date: ?string, last_draw_date: ?string, main: list<array{number: int, count: int}>, bonus: list<array{number: int, count: int}>}
     */
    public function forLottery(Lottery $lottery): array
    {
        $summary = DB::table('lottery_draws')
            ->where('lottery_id', $lottery->id)
            ->selectRaw('count(*) as draw_count, min(draw_date) as first_draw_date, max(draw_date) as last_draw_date')
            ->first();

        // 'main' numbers, and bonus balls ('bonus' / 'additional'). Multipliers (Power Play) aren't balls.
        $counts = DB::table('lottery_draw_numbers')
            ->join('lottery_draws', 'lottery_draws.id', '=', 'lottery_draw_numbers.lottery_draw_id')
            ->where('lottery_draws.lottery_id', $lottery->id)
            ->whereIn('lottery_draw_numbers.type', ['main', 'bonus', 'additional'])
            ->selectRaw("case when lottery_draw_numbers.type = 'main' then 'main' else 'bonus' end as kind")
            ->selectRaw('lottery_draw_numbers.number as number, count(*) as count')
            ->groupBy('kind', 'lottery_draw_numbers.number')
            ->get();

        $list = fn (string $kind) => $counts
            ->where('kind', $kind)
            ->map(fn ($row) => ['number' => (int) $row->number, 'count' => (int) $row->count])
            ->sortBy([['count', 'desc'], ['number', 'asc']])
            ->values()
            ->all();

        return [
            'draw_count' => (int) $summary->draw_count,
            'first_draw_date' => $summary->first_draw_date ? substr((string) $summary->first_draw_date, 0, 10) : null,
            'last_draw_date' => $summary->last_draw_date ? substr((string) $summary->last_draw_date, 0, 10) : null,
            'main' => $list('main'),
            'bonus' => $list('bonus'),
        ];
    }
}
