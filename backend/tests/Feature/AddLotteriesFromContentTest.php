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

        $this->assertSame(16, Lottery::count());
        $this->assertSame(16, Page::where('page_type', Page::TYPE_LOTTERY)->count());

        // Only the two theLotter sells get a play link.
        $this->assertEqualsCanonicalizing(
            ['mexico-melate', 'portugal-totoloto'],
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

        $this->assertSame(16, Lottery::count());
        $this->assertSame('<p>Edited in the admin</p>', Page::where('slug', 'uk-lotto')->value('content'));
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
