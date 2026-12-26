<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Some lotteries are drawn more than once a day (see config/lotteries.php), so a date alone no longer
 * identifies a draw. draw_time is the local time ("13:00") for those, and '' for every other lottery:
 * an empty string rather than null, because a unique index treats nulls as all different.
 *
 * Run this before deploying the code that goes with it, because the API sorts draws by draw_time.
 * Draws already stored for those lotteries get their time from the scraper, which matches them by number.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('lottery_draws', function (Blueprint $table) {
            $table->string('draw_time', 5)->default('')->after('draw_date');
        });

        // The new index first, so the old one can go without leaving lottery_id's foreign key without an index.
        Schema::table('lottery_draws', function (Blueprint $table) {
            $table->unique(['lottery_id', 'draw_date', 'draw_time']);
        });
        if (Schema::hasIndex('lottery_draws', ['lottery_id', 'draw_date'], 'unique')) {
            Schema::table('lottery_draws', function (Blueprint $table) {
                $table->dropUnique(['lottery_id', 'draw_date']);
            });
        }
    }

    public function down(): void
    {
        // Only one draw a day fits the old index, so keep the last of each day.
        foreach (DB::table('lottery_draws')->where('draw_time', '!=', '')->get(['id', 'lottery_id', 'draw_date', 'draw_time']) as $draw) {
            $later = DB::table('lottery_draws')
                ->where(['lottery_id' => $draw->lottery_id, 'draw_date' => $draw->draw_date])
                ->where('draw_time', '>', $draw->draw_time)
                ->exists();
            if ($later) {
                DB::table('lottery_draws')->where('id', $draw->id)->delete();
            }
        }

        Schema::table('lottery_draws', function (Blueprint $table) {
            $table->unique(['lottery_id', 'draw_date']);
        });
        Schema::table('lottery_draws', function (Blueprint $table) {
            $table->dropUnique(['lottery_id', 'draw_date', 'draw_time']);
            $table->dropColumn('draw_time');
        });
    }
};
