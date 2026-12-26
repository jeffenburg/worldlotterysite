<?php

namespace Tests\Feature;

use App\Models\Lottery;
use App\Services\TheLotterScraper;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Factory;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class SeveralDrawsADayTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        // The live table no longer has these unused columns, and "numbers" would hide the relation of that name.
        Schema::table('lottery_draws', fn (Blueprint $table) => $table->dropColumn(['numbers', 'bonus_numbers']));
    }

    private function lottery(string $slug = 'italy-millionday'): Lottery
    {
        return Lottery::create(['name' => 'Test', 'slug' => $slug, 'thelotter_slug' => $slug, 'active' => true]);
    }

    /**
     * Runs the scraper with theLotter offering these draws: [local time => numbers, or null while pending],
     * newest first. The page itself opens on the first one, as theLotter's does.
     */
    private function scrape(Lottery $lottery, string $romeTime, array $draws): void
    {
        Carbon::setTestNow(Carbon::parse($romeTime, 'Europe/Rome'));

        $times = array_keys($draws);
        $result = fn (int $id) => [
            'lotteryRef' => 191,
            'drawRef' => $id,
            'drawLocalDateTime' => str_replace(' ', 'T', $times[$id - 1]).':00',
            'drawGameResultsInfo' => $draws[$times[$id - 1]] ? [['winningNumbersRegular' => $draws[$times[$id - 1]]]] : [],
        ];
        $state = ['lotteryResultDetailsViewModel' => [
            'drawResultViewModel' => ['activeDrawId' => 1, 'drawResult' => $result(1)],
            'drawsInfo' => ['draws' => array_map(
                fn (int $i) => ['id' => $i + 1, 'localDrawDate' => str_replace(' ', 'T', $times[$i]).':00.000Z', 'localJackpot' => 1000000],
                array_keys($times),
            )],
        ]];

        Http::swap(new Factory);
        Http::fake([
            '*/api/draw-info*' => fn (Request $request) => Http::response(['drawResult' => $result((int) $request['drawId'])]),
            '*' => Http::response('<script>window.TLE["__LOTTERY-RESULT-DETAILS_STATE__"] = '.json_encode($state).'</script>'),
        ]);

        app(TheLotterScraper::class)->scrape($lottery);
    }

    private function stored(Lottery $lottery): array
    {
        return $lottery->draws()->with('numbers')->get()
            ->map(fn ($d) => $d->draw_date->format('Y-m-d').' '.$d->draw_time.' '.$d->numbers->pluck('number')->join(','))->all();
    }

    public function test_the_first_draw_is_saved_while_the_page_already_shows_the_next_one(): void
    {
        $lottery = $this->lottery();
        $this->scrape($lottery, '2027-01-05 15:00', ['2027-01-05 20:30' => null, '2027-01-05 13:00' => '1;2;3;4;5']);

        $this->assertSame(['2027-01-05 13:00 1,2,3,4,5'], $this->stored($lottery));
    }

    public function test_both_draws_of_the_day_are_kept_and_the_newest_leads(): void
    {
        $lottery = $this->lottery();
        // The evening draw is stored first here, so the order can't come from when rows were added.
        $this->scrape($lottery, '2027-01-05 21:00', ['2027-01-05 20:30' => '6;7;8;9;10', '2027-01-05 13:00' => null]);
        $this->scrape($lottery, '2027-01-05 21:15', ['2027-01-05 20:30' => '6;7;8;9;10', '2027-01-05 13:00' => '1;2;3;4;5']);

        $this->assertSame(['2027-01-05 20:30 6,7,8,9,10', '2027-01-05 13:00 1,2,3,4,5'], $this->stored($lottery));
        $this->getJson('/api/lotteries')->assertJsonPath('0.latest_draw.draw_time', '20:30');
        $this->getJson('/api/lotteries/italy-millionday')->assertJsonPath('draws.0.draw_time', '20:30')->assertJsonPath('number_stats.draw_count', 2);
        $this->getJson('/api/lotteries/italy-millionday/draws')->assertJsonPath('1.draw_time', '13:00')->assertJsonMissingPath('0.source_url');

        // Nothing is missing any more, so no draw is fetched again.
        $this->scrape($lottery, '2027-01-05 21:30', ['2027-01-05 20:30' => '6;7;8;9;10', '2027-01-05 13:00' => '1;2;3;4;5']);
        Http::assertSentCount(1);
    }

    public function test_draws_saved_before_they_had_times_are_recognised_and_the_other_one_is_added(): void
    {
        $lottery = $this->lottery();
        $this->scrape($lottery, '2027-01-04 21:00', ['2027-01-04 20:30' => '6;7;8;9;10']);
        $lottery->draws()->update(['draw_time' => '']);

        // The older draw isn't filled in: our history starts on the 4th.
        $this->scrape($lottery, '2027-01-05 09:00', [
            '2027-01-05 13:00' => null, '2027-01-04 20:30' => '6;7;8;9;10', '2027-01-04 13:00' => '1;2;3;4;5', '2027-01-03 20:30' => '1;2;3;4;6',
        ]);

        $this->assertSame(['2027-01-04 20:30 6,7,8,9,10', '2027-01-04 13:00 1,2,3,4,5'], $this->stored($lottery));
    }

    public function test_other_lotteries_still_have_one_draw_per_date(): void
    {
        $lottery = $this->lottery('france-loto');
        $this->scrape($lottery, '2027-01-05 21:00', ['2027-01-05 20:35' => '1;2;3;4;5']);
        $this->scrape($lottery, '2027-01-05 22:00', ['2027-01-05 20:35' => '1;2;3;4;6']);

        $this->assertSame(['2027-01-05  1,2,3,4,6'], $this->stored($lottery));
    }
}
