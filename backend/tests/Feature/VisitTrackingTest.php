<?php

namespace Tests\Feature;

use App\Models\LinkClick;
use App\Models\PageView;
use App\Models\User;
use App\Services\VisitRecorder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class VisitTrackingTest extends TestCase
{
    use RefreshDatabase;

    private const CHROME = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36';

    protected function setUp(): void
    {
        parent::setUp();
        $this->travelTo('2026-12-27 12:00:00');
    }

    private function visit(array $data = []): void
    {
        $this->postJson('/api/visits', [
            'path' => '/', 'source' => 'google.com', 'country' => 'GB', 'ip' => '203.0.113.5', 'user_agent' => self::CHROME,
            'active' => true, 'automated' => false, ...$data,
        ])->assertNoContent();
    }

    private function visits(string $visitor): int
    {
        return PageView::where('visitor', $visitor)->distinct()->count('visitor_id');
    }

    public function test_one_person_is_one_visit_a_day_and_the_address_is_not_stored(): void
    {
        $this->visit();
        $this->visit(['path' => '/results', 'source' => null]);
        $this->assertSame([2, 1], [PageView::count(), $this->visits('person')]);

        $this->visit(['ip' => '203.0.113.6']);
        $this->assertSame(2, $this->visits('person'));

        $this->travel(1)->days();
        $this->visit();
        $this->assertSame(3, $this->visits('person'));

        $this->assertStringNotContainsString('203.0.113', PageView::all()->toJson());
    }

    public function test_someone_who_does_nothing_at_first_becomes_a_person_once_they_do(): void
    {
        $this->visit(['active' => false]);
        $this->assertSame(['unsure'], PageView::pluck('visitor')->all());

        $this->visit(['path' => '/results']);
        $this->visit(['path' => '/news', 'active' => false]);
        $this->assertSame(['person', 'person', 'person'], PageView::pluck('visitor')->all());
    }

    public function test_crawlers_are_told_apart(): void
    {
        $this->visit(['user_agent' => 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)']);
        $this->visit(['automated' => true, 'ip' => '203.0.113.7']);
        $this->assertSame([2, 0], [$this->visits('crawler'), $this->visits('person')]);
        // Still a crawler on its next page, whatever that one says.
        $this->visit(['ip' => '203.0.113.7']);
        $this->assertSame(0, $this->visits('person'));

        for ($i = 0; $i < VisitRecorder::MAX_PER_HOUR; $i++) {
            $this->visit(['ip' => '203.0.113.8']);
        }
        $this->assertSame(1, $this->visits('person'));
        $this->visit(['ip' => '203.0.113.8']);
        $this->assertSame([3, 0], [$this->visits('crawler'), $this->visits('person')]);
    }

    public function test_a_batch_of_direct_visits_from_one_country_is_a_crawler(): void
    {
        $click = fn (string $ip) => $this->postJson('/api/clicks', [
            'slug' => 'usa-powerball', 'target_url' => 'https://www.thelotter.com/', 'user_agent' => self::CHROME, 'gesture' => 'yes', 'ip' => $ip, 'country' => 'SG',
        ])->assertNoContent();
        $sg = fn (int $i, array $data = []) => $this->visit(['ip' => "198.51.100.{$i}", 'country' => 'SG', 'source' => 'direct', 'path' => "/lotteries/{$i}", ...$data]);

        // Somebody from Singapore who came from Google, one who followed a link, and nine of the batch.
        $sg(100, ['source' => 'google.com']);
        $sg(101);
        $sg(101, ['source' => null]);
        foreach (range(1, 9) as $i) {
            $sg($i);
        }
        $click('198.51.100.1');
        $click('198.51.100.100');
        $this->assertSame([0, 2], [$this->visits('crawler'), LinkClick::where('visitor', 'person')->count()]);

        $sg(10);
        $this->assertSame([10, 2], [$this->visits('crawler'), $this->visits('person')]);
        $this->assertSame(['crawler', 'person'], LinkClick::orderBy('id')->pluck('visitor')->all());

        // The same goes for visits that are already stored.
        PageView::query()->update(['visitor' => 'person']);
        $this->assertSame(['person' => 2, 'unsure' => 0, 'crawler' => 10], app(VisitRecorder::class)->sortAll());
    }

    public function test_many_people_arriving_directly_are_not_a_batch(): void
    {
        // On a few pages, spread over the day, or from different countries.
        foreach (range(1, 12) as $i) {
            $this->visit(['ip' => "198.51.100.{$i}", 'source' => 'direct', 'path' => $i % 2 ? '/' : '/results']);
            $this->visit(['ip' => "192.0.2.{$i}", 'source' => 'direct', 'path' => "/lotteries/{$i}", 'country' => 'A'.chr(64 + $i)]);
        }
        foreach (range(1, 12) as $i) {
            $this->travel(10)->minutes();
            $this->visit(['ip' => "203.0.113.{$i}", 'source' => 'direct', 'path' => "/lotteries/{$i}", 'country' => 'FR']);
        }
        $this->assertSame([0, 36], [$this->visits('crawler'), $this->visits('person')]);
        $this->assertSame(0, app(VisitRecorder::class)->sortAll()['crawler']);
    }

    public function test_a_click_stored_just_before_the_first_sign_of_a_person_counts(): void
    {
        $this->visit(['active' => false]);
        $this->postJson('/api/clicks', [
            'slug' => 'usa-powerball', 'target_url' => 'https://www.thelotter.com/', 'user_agent' => self::CHROME, 'gesture' => 'yes', 'ip' => '203.0.113.5',
        ])->assertNoContent();
        $this->assertSame('unsure', LinkClick::sole()->visitor);

        $this->visit();
        $this->assertSame('person', LinkClick::sole()->visitor);
    }

    public function test_the_visits_page_compares_visits_with_clicks_since_counting_began(): void
    {
        $this->actingAs(User::factory()->create());
        $this->get('/admin/visits')->assertOk()->assertSee('No visits by people yet.');

        $click = fn (string $at) => LinkClick::forceCreate([
            'slug' => 'usa-powerball', 'target_url' => 'https://www.thelotter.com/', 'visitor' => 'person', 'country' => 'GB',
            'referer' => 'https://www.worldlotterysite.com/results?x=1', 'created_at' => $at,
        ]);
        $click('2026-12-27 08:00:00');
        $this->visit(['path' => '/results']);
        $this->visit(['path' => '/results', 'ip' => '203.0.113.6', 'country' => null]);
        $this->visit(['path' => '/results', 'ip' => '203.0.113.9', 'user_agent' => null]);
        $click('2026-12-27 12:00:01');
        $this->travel(1)->minutes();

        foreach (['7d', '30d', '90d', '12m', 'all'] as $period) {
            $page = $this->get("/admin/visits?period={$period}&everything=1")->assertOk();
            $this->assertEquals([
                ['code' => null, 'visits' => 1, 'pages' => 1, 'clicks' => 0],
                ['code' => 'GB', 'visits' => 1, 'pages' => 1, 'clicks' => 1],
            ], $page->viewData('countries')->sortBy('code')->values()->all());
            $this->assertEquals([['path' => '/results', 'visits' => 2, 'clicks' => 1]], $page->viewData('pages')->all());
            $this->assertEquals(['google.com' => 2], $page->viewData('sources')->all());
        }
        $page->assertSee('https://www.worldlotterysite.com/ignore-me')->assertSee('flags/gb.svg')->assertSee('United Kingdom')->assertSee('50.0%');
    }

    public function test_a_busy_minute_of_visits_does_not_stop_clicks_being_saved(): void
    {
        for ($i = 0; $i < 121; $i++) {
            $this->visit();
        }
        $this->postJson('/api/clicks', ['slug' => 'usa-powerball', 'target_url' => 'https://www.thelotter.com/'])->assertNoContent();
    }
}
