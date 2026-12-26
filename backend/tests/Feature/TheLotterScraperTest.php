<?php

namespace Tests\Feature;

use App\Models\Lottery;
use App\Models\LotteryDraw;
use App\Services\TheLotterScraper;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Schema;
use RuntimeException;
use Tests\TestCase;

class TheLotterScraperTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        // The migration makes this unused column required, but the scraper doesn't fill it.
        Schema::table('lottery_draws', fn (Blueprint $table) => $table->json('numbers')->nullable()->change());
    }

    private function chispazo(string $shownDraw): Lottery
    {
        $state = ['lotteryResultDetailsViewModel' => [
            'drawResultViewModel' => ['drawResult' => [
                'lotteryRef' => 205,
                'drawLocalDateTime' => $shownDraw,
                'drawGameResultsInfo' => [['winningNumbersRegular' => '3;8;9;15;22']],
            ]],
            'drawsInfo' => ['draws' => [
                ['id' => 3, 'localDrawDate' => '2026-12-27T15:00:00.000Z'],
                ['id' => 2, 'localDrawDate' => '2026-12-26T21:15:00.000Z'],
                ['id' => 1, 'localDrawDate' => '2026-12-26T15:00:00.000Z'],
            ]],
        ]];

        Http::fake(['*' => Http::response('<script>window.TLE["__LOTTERY-RESULT-DETAILS_STATE__"] = '.json_encode($state).'</script>')]);

        return Lottery::create(['name' => 'Chispazo', 'slug' => 'mexico-chispazo', 'thelotter_slug' => 'mexico-chispazo', 'active' => true]);
    }

    public function test_the_last_draw_of_the_day_is_saved(): void
    {
        $lottery = $this->chispazo('2026-12-26T21:15:00');

        $result = app(TheLotterScraper::class)->scrape($lottery);

        $this->assertSame([3, 8, 9, 15, 22], $result['main']);
        $this->assertSame(1, LotteryDraw::count());
    }

    public function test_an_earlier_draw_on_the_same_day_is_not_saved(): void
    {
        $lottery = $this->chispazo('2026-12-26T15:00:00');

        try {
            app(TheLotterScraper::class)->scrape($lottery);
            $this->fail('The afternoon draw was saved.');
        } catch (RuntimeException $e) {
            $this->assertStringContainsString('Not the last draw of the day', $e->getMessage());
        }

        $this->assertSame(0, LotteryDraw::count());
        $this->assertSame(205, (int) $lottery->fresh()->thelotter_id); // the jackpot scrape still needs this
    }
}
