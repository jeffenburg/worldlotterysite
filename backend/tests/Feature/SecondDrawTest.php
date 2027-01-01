<?php

namespace Tests\Feature;

use App\Models\Lottery;
use App\Services\JackpotWinNews;
use App\Services\TheLotterScraper;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Factory;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class SecondDrawTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        // The live table no longer has these unused columns, and "numbers" would hide the relation of that name.
        Schema::table('lottery_draws', fn (Blueprint $table) => $table->dropColumn(['numbers', 'bonus_numbers']));
    }

    private function lottery(string $slug = 'romania-joker'): Lottery
    {
        return Lottery::create([
            'name' => $slug, 'slug' => $slug, 'thelotter_slug' => $slug, 'active' => true,
            'jackpot' => 500_000, 'jackpot_usd' => 100_000, 'jackpot_currency' => 'RON', 'next_draw_at' => '2027-01-03 16:15:00',
        ]);
    }

    /** @param float|null $won what a winner of the second draw's jackpot got */
    private function scrape(Lottery $lottery, ?float $won, string $second = '7;11;14;16;32'): void
    {
        $prize = fn (int $game, int $guess, int $extra, ?float $amount) => ['gameNumber' => $game, 'guess' => $guess, 'additional' => $extra, 'localWinningAmount' => $amount];
        $state = ['lotteryResultDetailsViewModel' => [
            'lotteryInfoViewModel' => ['lotteryInformation' => ['additionalNumberName' => 'additional']],
            'drawResultViewModel' => ['activeDrawId' => 1, 'drawResult' => [
                'drawLocalDateTime' => '2026-12-31T18:15:00',
                'drawGameResultsInfo' => [
                    ['gameNumber' => 1, 'winningNumbersRegular' => '5;31;32;36;43', 'winningNumbersAdditional' => '2'],
                    ['gameNumber' => 2, 'winningNumbersRegular' => $second, 'winningNumbersAdditional' => '6'],
                ],
                'drawPrizeBreakdowns' => [$prize(1, 5, 1, null), $prize(2, 5, 0, 153_346.99), $prize(2, 5, 1, $won)],
            ]],
            'drawsInfo' => ['draws' => [['id' => 1, 'localJackpot' => 2_390_000]]],
        ]];
        Http::swap(new Factory);
        Http::fake(['*' => Http::response('<script>window.TLE["__LOTTERY-RESULT-DETAILS_STATE__"] = '.json_encode($state).'</script>')]);
        app(TheLotterScraper::class)->scrape($lottery);
    }

    private function stored(Lottery $lottery): array
    {
        return $lottery->draws()->with('numbers')->get()
            ->map(fn ($d) => [$d->draw_time, $d->numbers->pluck('number')->sort()->join(','), $d->jackpot])->all();
    }

    public function test_the_second_draw_is_stored_next_to_the_first_and_leads(): void
    {
        $lottery = $this->lottery();

        // Its prizes can come later than its numbers. Scraping again updates the same two draws.
        $this->scrape($lottery, null);
        $this->assertSame([['2', '6,7,11,14,16,32', null], ['', '2,5,31,32,36,43', '2390000.00']], $this->stored($lottery));
        $this->scrape($lottery, 3_023_684.52);
        $this->assertSame([['2', '6,7,11,14,16,32', '3023684.52'], ['', '2,5,31,32,36,43', '2390000.00']], $this->stored($lottery));

        $this->getJson('/api/lotteries')->assertJsonPath('0.latest_draw.draw_time', '2');
        $this->getJson('/api/lotteries/romania-joker/draws')->assertJsonCount(2)->assertJsonPath('1.draw_time', '');
    }

    public function test_a_shared_jackpot_is_not_stored_as_one_winners_part(): void
    {
        $this->scrape($lottery = $this->lottery(), 1_500_000);
        $this->assertSame('2390000.00', $lottery->draws()->first()->jackpot);
    }

    public function test_days_without_a_second_draw_and_other_lotteries_keep_one(): void
    {
        $this->scrape($joker = $this->lottery(), null, second: '');
        $this->scrape($other = $this->lottery('france-loto'), null);

        $this->assertCount(1, $this->stored($joker));
        $this->assertCount(1, $this->stored($other));
    }

    public function test_a_win_gets_one_news_post_whichever_draw_it_was_in(): void
    {
        config(['news.jackpot_wins.min_usd' => 1000]);
        $this->travelTo('2027-01-01 12:00:00');
        $lottery = $this->lottery();

        // Only the first draw can have been won here: the jackpot fell, and the second has no winner.
        $this->scrape($lottery, null);
        $this->assertSame([2_390_000.0], array_column(app(JackpotWinNews::class)->detect($lottery), 'amount'));

        $this->scrape($lottery, 3_023_684.52);
        $this->assertSame([3_023_684.52], array_column(app(JackpotWinNews::class)->detect($lottery), 'amount'));
    }
}
