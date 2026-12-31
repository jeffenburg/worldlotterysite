<?php

namespace Tests\Feature;

use App\Models\LinkClick;
use App\Models\PageView;
use App\Models\User;
use App\Services\BrowserName;
use App\Services\ClickClassifier;
use App\Services\DailyVisitor;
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
            'clicked, and seen using the site' => [self::CHROME, 'yes', 'person', 'person'],
            'clicked, but never seen on the site' => [self::CHROME, 'yes', null, 'unsure'],
            'clicked, but did nothing on the site' => [self::CHROME, 'yes', 'unsure', 'unsure'],
            'clicked, but a crawler on the site' => [self::CHROME, 'yes', 'crawler', 'crawler'],
            'browser opened it by itself' => [self::CHROME, 'no', 'person', 'unsure'],
            'claims to be Chrome without its headers' => [self::CHROME, 'none', 'person', 'unsure'],
            'claims to be a new Safari without its headers' => [str_replace('Version/15.6', 'Version/18.3.1', self::OLD_SAFARI), 'none', 'person', 'unsure'],
            'claims to be a new Firefox without its headers' => ['Mozilla/5.0 (X11; Linux x86_64; rv:128.0) Gecko/20100101 Firefox/128.0', 'none', 'person', 'unsure'],
            'old browser' => [self::OLD_SAFARI, 'none', 'person', 'person'],
            'stored before gestures' => [self::CHROME, null, 'person', 'person'],
            'names itself a crawler' => [self::GOOGLEBOT, 'yes', 'person', 'crawler'],
            'a script' => ['python-requests/2.32.3', null, null, 'crawler'],
            'no browser name' => [null, 'yes', null, 'crawler'],
        ];
    }

    #[DataProvider('clicks')]
    public function test_a_click_is_put_down_to_a_person_or_a_crawler(?string $userAgent, ?string $gesture, ?string $seenAs, string $expected): void
    {
        $this->assertSame($expected, app(ClickClassifier::class)->classify($userAgent, $gesture, $seenAs));

        // The address the click is stored through gives the same answer, and naming one of our pages changes nothing.
        if ($seenAs) {
            $this->seen('203.0.113.5', $userAgent, $seenAs);
        }
        $this->send('203.0.113.5', ['user_agent' => $userAgent, 'gesture' => $gesture]);
        $this->assertSame($expected, LinkClick::sole()->visitor);
    }

    private function seen(string $ip, ?string $userAgent = self::CHROME, string $visitor = 'person'): void
    {
        PageView::forceCreate(['path' => '/', 'visitor_id' => DailyVisitor::id($ip, $userAgent, now()), 'visitor' => $visitor, 'created_at' => now()]);
    }

    private function send(string $ip, array $data = []): void
    {
        $this->postJson('/api/clicks', [
            'slug' => 'usa-powerball', 'target_url' => 'https://www.thelotter.com/', 'user_agent' => self::CHROME, 'referer' => self::OUR_PAGE, 'gesture' => 'yes', 'ip' => $ip, ...$data,
        ])->assertNoContent();
    }

    public function test_a_visit_counts_for_its_own_browser_and_day_only(): void
    {
        $this->travelTo('2026-12-27 23:50:00');
        $this->seen('203.0.113.5');
        $this->send('203.0.113.6');
        $this->send('203.0.113.5', ['user_agent' => self::OLD_SAFARI, 'gesture' => 'none']);
        $this->assertSame(['unsure', 'unsure'], LinkClick::pluck('visitor')->all());

        // Still the same person just after midnight, but not an hour later.
        $this->travelTo('2026-12-28 00:10:00');
        $this->send('203.0.113.5');
        $this->travelTo('2026-12-28 01:10:00');
        $this->send('203.0.113.5');
        $this->assertSame(['person', 'unsure'], LinkClick::orderBy('id')->skip(2)->take(2)->pluck('visitor')->all());
    }

    public function test_too_many_clicks_from_one_address_turn_the_whole_burst_into_a_crawler(): void
    {
        $this->travelTo('2026-12-27 12:00:00');
        $this->seen('203.0.113.5');
        $this->seen('203.0.113.9');
        $earlier = $this->click(['ip' => '203.0.113.5', 'user_agent' => self::CHROME, 'created_at' => now()->subHours(3)]);
        $this->send('203.0.113.9');
        foreach (range(1, 10) as $ignored) {
            $this->send('203.0.113.5');
        }
        $this->assertSame(0, LinkClick::where('visitor', 'crawler')->count());

        $this->send('203.0.113.5');
        $before = LinkClick::orderBy('id')->pluck('visitor')->all();
        $this->assertSame(11, LinkClick::where('visitor', 'crawler')->count());
        $this->assertSame('person', $earlier->fresh()->visitor);
        $this->assertSame('person', LinkClick::where('ip', '203.0.113.9')->sole()->visitor);

        // Going over the stored clicks again comes to the same result.
        app(ClickClassifier::class)->sortAll();
        $this->assertSame($before, LinkClick::orderBy('id')->pluck('visitor')->all());
    }

    public function test_the_admin_can_sort_everything_stored_again(): void
    {
        $this->post('/admin/clicks/sort')->assertRedirect('/admin/login');
        $this->actingAs(User::factory()->create());
        $this->travelTo('2026-12-27 12:00:00');

        $this->seen('203.0.113.5');
        $real = $this->click(['ip' => '203.0.113.5', 'user_agent' => self::CHROME, 'gesture' => 'yes', 'visitor' => 'unsure']);
        $fake = $this->click(['ip' => '198.51.100.1', 'user_agent' => self::CHROME, 'gesture' => 'yes']);
        $old = $this->click(['ip' => '203.0.113.5', 'user_agent' => self::CHROME, 'referer' => self::OUR_PAGE, 'created_at' => '2026-12-20 12:00:00']);

        $this->post('/admin/clicks/sort')->assertRedirect('/admin/clicks')
            ->assertSessionHas('success', 'Sorted again. Clicks: 1 by people, 2 unsure and 0 by crawlers. Visits: 1 by people, 0 unsure and 0 by crawlers.');
        $this->assertSame(['person', 'unsure', 'unsure'], [$real->fresh()->visitor, $fake->fresh()->visitor, $old->fresh()->visitor]);

        // A local copy has another key, so it recognises nobody and must leave the live data alone.
        config(['app.key' => 'base64:'.base64_encode(str_repeat('x', 32))]);
        $this->post('/admin/clicks/sort')->assertRedirect('/admin/clicks')->assertSessionHas('error');
        $this->assertSame('person', $real->fresh()->visitor);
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
