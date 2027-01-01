<?php

namespace Tests\Feature;

use App\Models\Lottery;
use App\Services\TheLotterScraper;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Factory;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class EuroDreamsJackpotTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        // The live table no longer has these unused columns, and "numbers" would hide the relation of that name.
        Schema::table('lottery_draws', fn (Blueprint $table) => $table->dropColumn(['numbers', 'bonus_numbers']));
    }

    private function lottery(string $slug, int $id): Lottery
    {
        return Lottery::create(['name' => $slug, 'slug' => $slug, 'thelotter_slug' => $slug, 'thelotter_id' => $id, 'active' => true]);
    }

    private function scrapeDraw(Lottery $lottery, int $jackpot): float
    {
        $state = ['lotteryResultDetailsViewModel' => [
            'drawResultViewModel' => ['activeDrawId' => 1, 'drawResult' => [
                'drawLocalDateTime' => '2026-12-24T21:00:00',
                'drawGameResultsInfo' => [['winningNumbersRegular' => '1;12;13;23;32;40']],
            ]],
            'drawsInfo' => ['draws' => [['id' => 1, 'localJackpot' => $jackpot]]],
        ]];
        Http::swap(new Factory);
        Http::fake(['*' => Http::response('<script>window.TLE["__LOTTERY-RESULT-DETAILS_STATE__"] = '.json_encode($state).'</script>')]);
        app(TheLotterScraper::class)->scrape($lottery);

        return (float) $lottery->draws()->first()->jackpot;
    }

    public function test_draw_jackpots_are_stored_as_the_total(): void
    {
        $dreams = $this->lottery('eurodreams', 272);
        $this->assertSame(7_200_000.0, $this->scrapeDraw($dreams, 20_000));
        $this->assertSame(7_200_000.0, $this->scrapeDraw($dreams, 7_200_000));
        $this->assertSame(18_000_000.0, $this->scrapeDraw($dreams, 50_000));

        $this->assertSame(500_000.0, $this->scrapeDraw($this->lottery('south-africa-daily-lotto', 200), 500_000));
    }

    public function test_the_current_jackpot_is_stored_as_the_total(): void
    {
        $dreams = $this->lottery('eurodreams', 272);
        $daily = $this->lottery('south-africa-daily-lotto', 200);
        $items = [
            ['lotteryRef' => 272, 'jackpot' => 20_000, 'jackpotUsd' => 21_000],
            ['lotteryRef' => 200, 'jackpot' => 500_000, 'jackpotUsd' => 28_000],
        ];
        Http::fake(['*' => Http::response('"lotteryCatalogItems":'.json_encode($items).',"lotteryResults" "lotteryJackpotInfos":[{"lotteryId":272,"currencyIsoCode":"EUR"}]')]);

        $this->artisan('lotteries:jackpots')->assertSuccessful();

        $this->assertEquals([7_200_000, 7_560_000], [$dreams->refresh()->jackpot, $dreams->jackpot_usd]);
        $this->assertEquals([500_000, 28_000], [$daily->refresh()->jackpot, $daily->jackpot_usd]);
    }

    public function test_the_migration_corrects_stored_draws(): void
    {
        $dreams = $this->lottery('eurodreams', 272);
        $other = $this->lottery('south-africa-daily-lotto', 200);
        $stored = ['2026-10-12' => 7_200_000, '2026-10-26' => 20_000, '2026-10-29' => 50_000, '2026-11-12' => 7_200_000, '2026-12-03' => 18_000_000, '2026-12-07' => 7_200_000, '2026-12-24' => 20_000];
        foreach ($stored as $date => $jackpot) {
            $dreams->draws()->create(['draw_date' => $date, 'jackpot' => $jackpot]);
        }
        $other->draws()->create(['draw_date' => '2026-10-26', 'jackpot' => 500_000]);

        $migration = require database_path('migrations/2027_01_01_000000_store_eurodreams_jackpots_as_totals.php');
        $migration->up();
        $migration->up(); // Running it twice changes nothing more.

        $this->assertSame(
            ['2026-12-24' => 7.2, '2026-12-07' => 7.2, '2026-12-03' => 18.0, '2026-11-12' => 18.0, '2026-10-29' => 18.0, '2026-10-26' => 18.0, '2026-10-12' => 7.2],
            $dreams->draws()->get()->mapWithKeys(fn ($d) => [$d->draw_date->format('Y-m-d') => $d->jackpot / 1_000_000])->all(),
        );
        $this->assertEquals(500_000, $other->draws()->first()->jackpot);
    }
}
