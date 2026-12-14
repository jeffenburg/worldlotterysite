<?php

namespace Tests\Feature;

use App\Models\Lottery;
use App\Models\LotteryDrawNumber;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class LotteryNumberStatsTest extends TestCase
{
    use RefreshDatabase;

    private function draw(Lottery $lottery, string $date, array $main, array $extra = []): void
    {
        $drawId = DB::table('lottery_draws')->insertGetId([
            'lottery_id' => $lottery->id,
            'draw_date' => $date,
            'numbers' => '[]',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $position = 1;
        foreach ($main as $number) {
            LotteryDrawNumber::create(['lottery_draw_id' => $drawId, 'type' => 'main', 'number' => $number, 'position' => $position++]);
        }
        foreach ($extra as [$type, $number]) {
            LotteryDrawNumber::create(['lottery_draw_id' => $drawId, 'type' => $type, 'number' => $number, 'position' => $position++]);
        }
    }

    public function test_number_totals_cover_every_draw_not_just_the_recent_ones(): void
    {
        $lottery = Lottery::create(['name' => 'Powerball', 'slug' => 'usa-powerball', 'active' => true]);
        $other = Lottery::create(['name' => 'Other', 'slug' => 'other', 'active' => true]);

        // 10 draws: more than the 8 recent draws the endpoint returns. 7 comes up in all 10.
        for ($i = 1; $i <= 10; $i++) {
            $this->draw($lottery, sprintf('2026-10-%02d', $i), [7, $i + 10], [['additional', 3], ['multiplier', 2]]);
        }
        $this->draw($other, '2026-10-01', [7, 7, 7]);

        $response = $this->getJson('/api/lotteries/usa-powerball')->assertOk();

        $response->assertJsonCount(8, 'draws')
            ->assertJsonPath('number_stats.draw_count', 10)
            ->assertJsonPath('number_stats.first_draw_date', '2026-10-01')
            ->assertJsonPath('number_stats.last_draw_date', '2026-10-10')
            ->assertJsonPath('number_stats.main.0', ['number' => 7, 'count' => 10])
            ->assertJsonPath('number_stats.main.1', ['number' => 11, 'count' => 1])
            ->assertJsonCount(11, 'number_stats.main')
            // The Power Play multiplier isn't counted as a ball.
            ->assertJsonPath('number_stats.bonus', [['number' => 3, 'count' => 10]]);
    }

    public function test_a_lottery_without_draws_has_empty_stats(): void
    {
        Lottery::create(['name' => 'New', 'slug' => 'new', 'active' => true]);

        $this->getJson('/api/lotteries/new')
            ->assertOk()
            ->assertJsonPath('number_stats.draw_count', 0)
            ->assertJsonPath('number_stats.main', [])
            ->assertJsonPath('number_stats.bonus', []);
    }

    public function test_all_draws_are_listed_newest_first_for_the_checker(): void
    {
        $lottery = Lottery::create(['name' => 'Powerball', 'slug' => 'usa-powerball', 'active' => true]);
        Lottery::create(['name' => 'Hidden', 'slug' => 'hidden', 'active' => false]);

        for ($i = 1; $i <= 10; $i++) {
            $this->draw($lottery, sprintf('2026-10-%02d', $i), [$i, $i + 20], [['additional', 3]]);
        }

        $this->getJson('/api/lotteries/usa-powerball/draws')
            ->assertOk()
            ->assertJsonCount(10)
            ->assertJsonPath('0.numbers.1.number', 30)
            ->assertJsonPath('9.numbers.0.number', 1)
            ->assertJsonPath('0.numbers.2.type', 'additional');

        $this->getJson('/api/lotteries/hidden/draws')->assertNotFound();
    }
}
