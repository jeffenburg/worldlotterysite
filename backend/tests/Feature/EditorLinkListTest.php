<?php

namespace Tests\Feature;

use App\Models\Lottery;
use App\Models\Page;
use App\Models\Post;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class EditorLinkListTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_cannot_see_the_link_list(): void
    {
        $this->getJson(route('admin.editor-links.index'))->assertUnauthorized();
    }

    public function test_link_list_groups_play_links_and_site_pages(): void
    {
        Lottery::create(['name' => 'Mega Millions', 'slug' => 'usa-mega-millions', 'thelotter_slug' => 'usa-megamillions', 'active' => true]);
        Lottery::create(['name' => 'El Gordo', 'slug' => 'spain-el-gordo', 'thelotter_slug' => 'spain-el-gordo', 'active' => true]);
        Lottery::create(['name' => 'No Affiliate', 'slug' => 'no-affiliate', 'thelotter_slug' => null, 'active' => true]);
        Lottery::create(['name' => 'Retired', 'slug' => 'retired', 'thelotter_slug' => 'retired', 'active' => false]);
        Page::create(['title' => 'How to play', 'slug' => 'how-to-play', 'page_type' => Page::TYPE_GUIDE, 'active' => true]);
        Page::create(['title' => 'Homepage', 'slug' => 'home', 'page_type' => Page::TYPE_HOMEPAGE, 'active' => true]);
        Post::create(['title' => 'Big win', 'slug' => 'big-win', 'active' => true, 'published_at' => now()]);

        $groups = $this->actingAs(User::factory()->create())
            ->getJson(route('admin.editor-links.index'))
            ->assertOk()
            ->json();

        $byTitle = collect($groups)->mapWithKeys(fn ($g) => [$g['title'] => collect($g['menu'])->pluck('value', 'title')->all()]);

        // Play links use the theLotter slug (not our own slug), so they resolve on theLotter.
        $this->assertSame([
            'theLotter homepage' => '/go/home/article',
            'Play El Gordo' => '/go/spain-el-gordo/article',
            'Play Mega Millions' => '/go/usa-megamillions/article',
        ], $byTitle['Play now (theLotter, tracked)']);

        $this->assertSame('/lotteries/usa-mega-millions', $byTitle['Lottery pages on our site']['Mega Millions']);
        $this->assertArrayNotHasKey('Retired', $byTitle['Lottery pages on our site']);
        $this->assertSame(['How to play' => '/pages/how-to-play'], $byTitle['Guides']);
        $this->assertSame(['Big win' => '/news/big-win'], $byTitle['News']);
    }

    public function test_empty_groups_are_left_out(): void
    {
        $titles = collect($this->actingAs(User::factory()->create())
            ->getJson(route('admin.editor-links.index'))
            ->json())->pluck('title')->all();

        $this->assertSame(['Play now (theLotter, tracked)'], $titles);
    }

    public function test_editor_is_configured_with_the_link_list(): void
    {
        config(['services.tinymce.api_key' => 'test-key']);

        $this->actingAs(User::factory()->create())
            ->get(route('admin.pages.create'))
            ->assertOk()
            ->assertSee('link_list: '.json_encode(route('admin.editor-links.index')), false);
    }
}
