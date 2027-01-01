<?php

namespace Tests\Feature;

use App\Models\Lottery;
use App\Models\Page;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AddLotteriesFromContentTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_adds_every_listed_lottery_with_its_page(): void
    {
        $this->artisan('lotteries:add-from-content')->assertSuccessful();

        $this->assertSame(36, Lottery::count());
        $this->assertSame(36, Page::where('page_type', Page::TYPE_LOTTERY)->count());

        // Added with live data. France Loto, Otoslotto and BonoLoto are listed for their pages only. Tris Clásico is left out on purpose (see CLAUDE.md).
        $this->assertEqualsCanonicalizing(
            [
            'austria-lotto', 'canada-lotto-649', 'canada-ontario-49', 'eurodreams', 'japan-mini-loto', 'mexico-chispazo', 'mexico-melate',
            'mexico-melate-retro', 'peru-kabala', 'poland-mini-lotto', 'portugal-totoloto',
            'romania-joker', 'romania-lotto-649',
            'south-africa-daily-lotto', 'south-africa-lotto',
            'south-africa-powerball', 'win-for-italia-team',
        ],
            Lottery::whereNotNull('thelotter_slug')->pluck('thelotter_slug')->all(),
        );

        $this->getJson('/api/pages/colombia-baloto')->assertOk()->assertJsonPath('page_type', 'lottery');
        $this->getJson('/api/lotteries/colombia-baloto')->assertOk()->assertJsonPath('country', 'Colombia');
    }

    public function test_running_it_again_leaves_existing_lotteries_and_edits_alone(): void
    {
        $this->artisan('lotteries:add-from-content')->assertSuccessful();
        Page::where('slug', 'uk-lotto')->update(['content' => '<p>Edited in the admin</p>']);

        $this->artisan('lotteries:add-from-content')->assertSuccessful();

        $this->assertSame(36, Lottery::count());
        $this->assertSame('<p>Edited in the admin</p>', Page::where('slug', 'uk-lotto')->value('content'));
    }

    public function test_replacing_pages_saves_a_copy_of_the_old_ones_first(): void
    {
        $this->useStoragePath();
        Page::create(['title' => 'Old', 'slug' => 'swiss-lotto', 'page_type' => Page::TYPE_GUIDE, 'content' => '<p>Old text é</p>', 'active' => false]);
        Page::create(['title' => 'Other', 'slug' => 'some-guide', 'content' => '<p>Untouched</p>', 'active' => true]);

        $this->artisan('lotteries:add-from-content --replace-pages --dry-run')->assertSuccessful();
        $this->assertSame('<p>Old text é</p>', Page::where('slug', 'swiss-lotto')->value('content'));
        $this->assertSame([], glob(storage_path('app/page-backups/*.json')));

        $this->artisan('lotteries:add-from-content --replace-pages')->assertSuccessful();

        $page = Page::where('slug', 'swiss-lotto')->first();
        $this->assertStringContainsString('Swiss Lotto is', $page->content);
        $this->assertSame(Page::TYPE_LOTTERY, $page->page_type);
        $this->assertTrue($page->active);
        $this->assertSame('<p>Untouched</p>', Page::where('slug', 'some-guide')->value('content'));

        $backups = glob(storage_path('app/page-backups/*.json'));
        $this->assertCount(1, $backups);
        $saved = json_decode(file_get_contents($backups[0]), true);
        $this->assertSame(['swiss-lotto'], array_column($saved, 'slug'));
        $this->assertSame('<p>Old text é</p>', $saved[0]['content']);
    }

    private function useStoragePath(): void
    {
        $folder = sys_get_temp_dir().'/lottery-test-'.uniqid();
        mkdir($folder);
        $this->app->useStoragePath($folder);
        $this->beforeApplicationDestroyed(fn () => \Illuminate\Support\Facades\File::deleteDirectory($folder));
    }

    public function test_dry_run_saves_nothing(): void
    {
        $this->artisan('lotteries:add-from-content --dry-run')->assertSuccessful();

        $this->assertSame(0, Lottery::count());
        $this->assertSame(0, Page::count());
    }

    public function test_lotteries_without_a_known_jackpot_are_listed_last(): void
    {
        Lottery::create(['name' => 'Unknown', 'slug' => 'unknown', 'active' => true, 'jackpot_usd' => null]);
        Lottery::create(['name' => 'Small', 'slug' => 'small', 'active' => true, 'jackpot_usd' => 5]);
        Lottery::create(['name' => 'Big', 'slug' => 'big', 'active' => true, 'jackpot_usd' => 500]);

        $this->getJson('/api/lotteries')->assertOk()->assertJsonPath('*.slug', ['big', 'small', 'unknown']);
    }
}
