<?php

namespace Tests\Feature;

use App\Models\Lottery;
use App\Models\LotteryDrawNumber;
use App\Models\Post;
use App\Services\JackpotWinNews;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class JackpotWinNewsTest extends TestCase
{
    use RefreshDatabase;

    private function lottery(float $current, float $currentUsd, array $attributes = []): Lottery
    {
        return Lottery::create([
            'name' => 'Powerball', 'slug' => 'usa-powerball', 'active' => true, 'thelotter_slug' => 'usa-powerball',
            'jackpot' => $current, 'jackpot_currency' => 'USD', 'jackpot_usd' => $currentUsd,
            'next_draw_at' => now()->addDay(), ...$attributes,
        ]);
    }

    private function draw(Lottery $lottery, string $date, float $jackpot, array $main = [1, 2, 3, 4, 5], ?int $powerball = 6): void
    {
        $id = DB::table('lottery_draws')->insertGetId([
            'lottery_id' => $lottery->id, 'draw_date' => $date, 'jackpot' => $jackpot, 'jackpot_currency' => 'USD',
            'numbers' => '[]', 'created_at' => now(), 'updated_at' => now(),
        ]);
        foreach ($main as $i => $n) {
            LotteryDrawNumber::create(['lottery_draw_id' => $id, 'type' => 'main', 'number' => $n, 'position' => $i + 1]);
        }
        if ($powerball) {
            LotteryDrawNumber::create(['lottery_draw_id' => $id, 'type' => 'additional', 'number' => $powerball, 'position' => 6]);
        }
    }

    public function test_a_reset_jackpot_becomes_one_news_post_with_the_real_figures(): void
    {
        $lottery = $this->lottery(20_000_000, 20_000_000);
        $this->draw($lottery, now()->subDays(12)->toDateString(), 500_000_000); // an earlier, bigger run that was won
        $this->draw($lottery, now()->subDays(9)->toDateString(), 50_000_000);
        $this->draw($lottery, now()->subDays(6)->toDateString(), 60_000_000);
        $this->draw($lottery, now()->subDays(4)->toDateString(), 70_000_000);
        $this->draw($lottery, now()->subDays(2)->toDateString(), 80_000_000, [15, 34, 41, 53, 56], 21);

        $this->artisan('news:jackpot-wins')->assertSuccessful();

        $post = Post::sole();
        $this->assertStringContainsString('usa-powerball-jackpot-won-', $post->slug);
        $this->assertTrue($post->active);
        $this->assertStringContainsString('$80 million', $post->title.$post->excerpt);
        $this->assertStringContainsString('15, 34, 41, 53, 56, Powerball 21', $post->content);
        $this->assertStringContainsString('3', $post->content); // three rollovers before the win
        $this->assertStringContainsString('$50 million', $post->content); // where the run started
        $this->assertStringContainsString('$20 million', $post->content); // the next jackpot
        $this->assertStringNotContainsString('biggest', $post->content); // $500M in the archive was bigger
        $this->assertStringContainsString('/go/usa-powerball/news', $post->content);

        // Running again doesn't duplicate it.
        $this->artisan('news:jackpot-wins')->assertSuccessful();
        $this->assertSame(1, Post::count());
    }

    public function test_a_lottery_whose_jackpot_can_drop_unwon_gets_no_post(): void
    {
        $lottery = $this->lottery(2_000_000, 2_200_000, ['name' => 'France Loto', 'slug' => 'france-loto']);
        $this->draw($lottery, now()->subDays(1)->toDateString(), 20_000_000 * 2);

        $this->artisan('news:jackpot-wins')->assertSuccessful();

        $this->assertSame(0, Post::count());
    }

    public function test_a_deleted_post_is_not_written_again(): void
    {
        $lottery = $this->lottery(20_000_000, 20_000_000);
        $this->draw($lottery, now()->subDays(2)->toDateString(), 80_000_000);
        $this->artisan('news:jackpot-wins')->assertSuccessful();

        Post::sole()->delete();
        $this->artisan('news:jackpot-wins')->assertSuccessful();

        $this->assertSame(0, Post::count());
    }

    public function test_a_post_from_before_the_log_stays_deleted_too(): void
    {
        $lottery = $this->lottery(20_000_000, 20_000_000);
        $this->draw($lottery, now()->subDays(2)->toDateString(), 80_000_000);
        $this->artisan('news:jackpot-wins')->assertSuccessful();
        DB::table('jackpot_news_log')->delete();

        $this->artisan('news:jackpot-wins')->assertSuccessful(); // sees the post and logs it
        Post::sole()->delete();
        $this->artisan('news:jackpot-wins')->assertSuccessful();

        $this->assertSame(0, Post::count());
    }

    public function test_no_post_when_the_jackpot_just_keeps_growing(): void
    {
        $lottery = $this->lottery(90_000_000, 90_000_000);
        $this->draw($lottery, now()->subDays(2)->toDateString(), 80_000_000);

        $this->assertCount(0, app(JackpotWinNews::class)->run());
    }

    public function test_no_post_when_the_current_jackpot_is_zero_or_missing(): void
    {
        $lottery = $this->lottery(0, 0);
        $this->draw($lottery, now()->subDays(2)->toDateString(), 80_000_000);

        $this->assertCount(0, app(JackpotWinNews::class)->run());
    }

    public function test_small_jackpots_and_old_draws_are_skipped(): void
    {
        $small = $this->lottery(1_000_000, 1_000_000);
        $this->draw($small, now()->subDays(2)->toDateString(), 5_000_000); // won, but only $5M

        $old = $this->lottery(20_000_000, 20_000_000, ['slug' => 'old-one', 'name' => 'Old One']);
        $this->draw($old, now()->subDays(30)->toDateString(), 300_000_000); // won a month ago

        $this->assertCount(0, app(JackpotWinNews::class)->run());
    }

    public function test_a_win_followed_by_a_newer_draw_is_still_caught(): void
    {
        $lottery = $this->lottery(60_000_000, 60_000_000);
        $this->draw($lottery, now()->subDays(6)->toDateString(), 700_000_000); // won
        $this->draw($lottery, now()->subDays(3)->toDateString(), 50_000_000); // reset, not won

        $posts = app(JackpotWinNews::class)->run();

        $this->assertCount(1, $posts);
        $this->assertStringContainsString('$700 million', $posts[0]->title.$posts[0]->excerpt);
        $this->assertStringContainsString('$50 million', $posts[0]->content);
    }

    public function test_posts_can_be_saved_as_drafts_instead(): void
    {
        config(['news.jackpot_wins.publish' => false]);
        $lottery = $this->lottery(20_000_000, 20_000_000);
        $this->draw($lottery, now()->subDays(2)->toDateString(), 80_000_000);

        app(JackpotWinNews::class)->run();

        $this->assertFalse(Post::sole()->active);
    }
}
