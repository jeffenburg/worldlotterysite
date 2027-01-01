<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * TheLotter gave EuroDreams' top prize as a monthly amount for some draws and as the total for others, and we
 * stored both. The scraper now always stores the total (see config/lotteries.php). This corrects the draws
 * already stored. It changes data only, and can run before or after the code is deployed.
 */
return new class extends Migration
{
    public function up(): void
    {
        $draws = fn () => DB::table('lottery_draws')->whereIn('lottery_id', DB::table('lotteries')->where('slug', 'eurodreams')->select('id'));

        $draws()->where('jackpot', '>', 0)->where('jackpot', '<', 1_000_000)->update(['jackpot' => DB::raw('jackpot * 360')]);

        // The top prize was €50,000 a month in every draw from 15 October 2026 until it was won on 3 December
        // (FDJ). TheLotter gave the ordinary prize for two of them, 26 October and 12 November.
        $draws()->where('draw_date', '>=', '2026-10-15')->where('draw_date', '<', '2026-12-04')->update(['jackpot' => 18_000_000]);
    }

    public function down(): void
    {
        // Nothing to undo: the old figures were wrong.
    }
};
