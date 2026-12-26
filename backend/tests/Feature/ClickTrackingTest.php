<?php

namespace Tests\Feature;

use App\Models\LinkClick;
use App\Models\User;
use App\Services\BrowserName;
use App\Services\ClickClassifier;
use App\Services\PeriodStats;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class ClickTrackingTest extends TestCase
{
    use RefreshDatabase;

    private const CHROME = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36';

    private const OLD_SAFARI = 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.6 Mobile/15E148 Safari/604.1';

    private const GOOGLEBOT = 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)';

    private const OUR_PAGE = 'https://www.worldlotterysite.com/lotteries/usa-powerball';

    private function click(array $attributes = []): LinkClick
    {
        return LinkClick::forceCreate([
            'slug' => 'usa-powerball', 'target_url' => 'https://www.thelotter.com/', 'visitor' => 'person', 'created_at' => now(), ...$attributes,
        ]);
    }

    public static function clicks(): array
    {
        return [
            'browser reports a click' => [self::CHROME, null, 'yes', 'person'],
            'browser opened it by itself' => [self::CHROME, self::OUR_PAGE, 'no', 'unsure'],
            'claims to be Chrome without its headers' => [self::CHROME, self::OUR_PAGE, 'none', 'unsure'],
            'old browser on one of our pages' => [self::OLD_SAFARI, self::OUR_PAGE, 'none', 'person'],
            'old browser from nowhere' => [self::OLD_SAFARI, null, 'none', 'unsure'],
            'stored earlier, from our page' => [self::CHROME, self::OUR_PAGE, null, 'person'],
            'stored earlier, from nowhere' => [self::CHROME, null, null, 'unsure'],
            'stored earlier, from a lookalike address' => [self::CHROME, 'https://www.worldlotterysite.com.example.org/', null, 'unsure'],
            'names itself a crawler' => [self::GOOGLEBOT, self::OUR_PAGE, 'yes', 'crawler'],
            'a script' => ['python-requests/2.32.3', self::OUR_PAGE, null, 'crawler'],
            'no browser name' => [null, self::OUR_PAGE, 'yes', 'crawler'],
        ];
    }

    #[DataProvider('clicks')]
    public function test_a_click_is_put_down_to_a_person_or_a_crawler(?string $userAgent, ?string $referer, ?string $gesture, string $expected): void
    {
        $this->assertSame($expected, app(ClickClassifier::class)->classify($userAgent, $referer, $gesture));

        // The address the click is stored through gives the same answer.
        $this->postJson('/api/clicks', [
            'slug' => 'usa-powerball', 'target_url' => 'https://www.thelotter.com/', 'user_agent' => $userAgent, 'referer' => $referer, 'gesture' => $gesture,
        ])->assertNoContent();
        $this->assertSame($expected, LinkClick::sole()->visitor);
    }

    public function test_too_many_clicks_from_one_address_turn_the_whole_burst_into_a_crawler(): void
    {
        $send = fn (string $ip) => $this->postJson('/api/clicks', [
            'slug' => 'usa-powerball', 'target_url' => 'https://www.thelotter.com/', 'user_agent' => self::CHROME, 'gesture' => 'yes', 'ip' => $ip,
        ])->assertNoContent();

        $earlier = $this->click(['ip' => '203.0.113.5', 'created_at' => now()->subHours(3)]);
        $send('203.0.113.9');
        foreach (range(1, 10) as $ignored) {
            $send('203.0.113.5');
        }
        $this->assertSame(0, LinkClick::where('visitor', 'crawler')->count());

        $send('203.0.113.5');
        $this->assertSame(11, LinkClick::where('visitor', 'crawler')->count());
        $this->assertSame('person', $earlier->fresh()->visitor);
        $this->assertSame('person', LinkClick::where('ip', '203.0.113.9')->sole()->visitor);

        // Going over the stored clicks again comes to the same result (the earlier one has no browser name).
        $this->artisan('clicks:classify')->assertSuccessful();
        $this->assertSame(12, LinkClick::where('visitor', 'crawler')->count());
        $this->assertSame('person', LinkClick::where('ip', '203.0.113.9')->sole()->visitor);
    }

    public function test_the_graph_adds_clicks_up_by_day_week_and_month(): void
    {
        $this->travelTo('2026-12-26 12:00:00');
        $this->click(['created_at' => '2026-12-26 00:00:00']);
        $this->click(['created_at' => '2026-12-25 23:59:59']);
        $this->click(['created_at' => '2026-12-25 08:00:00', 'visitor' => 'crawler']);
        $this->click(['created_at' => '2026-10-31 08:00:00']);
        $stats = app(PeriodStats::class);

        $days = $stats->bars('7d', LinkClick::query());
        $this->assertCount(7, $days);
        $this->assertSame(['25 Dec', 1, 1], [$days[5]['label'], $days[5]['person'], $days[5]['crawler']]);
        $this->assertSame(['26 Dec', 1, 0], [$days[6]['label'], $days[6]['person'], $days[6]['crawler']]);

        // 21 December is the Monday of this week.
        $weeks = $stats->bars('90d', LinkClick::query());
        $this->assertSame(['21 Dec', 2], [end($weeks)['label'], end($weeks)['person']]);

        $this->assertCount(12, $stats->bars('12m', LinkClick::query()));
        $this->assertSame([['Oct 2026', 1], ['Nov 2026', 0], ['Dec 2026', 2]], array_map(fn ($bar) => [$bar['label'], $bar['person']], $stats->bars('all', LinkClick::query())));
    }

    public function test_the_scale_is_round_and_reaches_the_highest_bar(): void
    {
        $this->assertSame([0, 1], PeriodStats::scale(0));
        $this->assertSame([0, 1, 2, 3], PeriodStats::scale(3));
        $this->assertSame([0, 5, 10, 15], PeriodStats::scale(13));
        $this->assertSame([0, 500, 1000, 1500], PeriodStats::scale(1234));
    }

    public function test_the_clicks_page_opens_for_every_period_and_filters_by_visitor(): void
    {
        $this->actingAs(User::factory()->create());
        $this->get('/admin/clicks')->assertOk()->assertSee('No clicks to show.')
            ->assertSee('css/admin.css?v='.substr(md5_file(public_path('css/admin.css')), 0, 8));

        $this->click(['slug' => 'by-a-person', 'country' => 'GB']);
        $this->click(['slug' => 'by-a-crawler', 'country' => 'US', 'visitor' => 'crawler']);
        foreach (array_keys(PeriodStats::PERIODS) as $period) {
            $this->get("/admin/clicks?period={$period}&everything=1&visitor=all")->assertOk()->assertSee('by-a-crawler');
        }
        $this->get('/admin/clicks')->assertOk()->assertSee('by-a-person')->assertDontSee('by-a-crawler');
        $this->get('/admin/clicks?period=nonsense&visitor[]=x')->assertOk();
    }

    public function test_the_table_shows_readable_browsers_pages_and_flags(): void
    {
        $this->assertSame('Chrome on Windows', BrowserName::readable(self::CHROME));
        $this->assertSame('Safari on iPhone', BrowserName::readable(self::OLD_SAFARI));
        $this->assertSame('Edge on Windows', BrowserName::readable(self::CHROME.' Edg/143.0.0.0'));
        $this->assertSame('Samsung Internet on Android', BrowserName::readable('Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/28.0 Chrome/130.0.0.0 Mobile Safari/537.36'));
        $this->assertSame('Googlebot (crawler)', BrowserName::readable(self::GOOGLEBOT));
        $this->assertSame('Not given', BrowserName::readable(null));

        $short = fn (?string $referer) => (new LinkClick(['referer' => $referer]))->shortReferer();
        $this->assertSame('/lotteries/usa-powerball', $short(self::OUR_PAGE));
        $this->assertSame('/', $short('https://www.worldlotterysite.com'));
        $this->assertSame('/results?x=1', $short('https://worldlotterysite.com/results?x=1'));
        $this->assertSame('google.com/', $short('https://www.google.com/'));
        $this->assertNull($short(null));

        $this->click(['user_agent' => self::CHROME, 'referer' => self::OUR_PAGE, 'country' => 'MX', 'city' => 'Puebla']);
        $this->actingAs(User::factory()->create())->get('/admin/clicks')
            ->assertOk()->assertSee('Chrome on Windows')->assertSee('flags/mx.svg')->assertSee('Puebla, MX');
    }
}
