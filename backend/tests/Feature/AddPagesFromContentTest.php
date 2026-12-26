<?php

namespace Tests\Feature;

use App\Models\Page;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AddPagesFromContentTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_adds_guides_as_unpublished_drafts(): void
    {
        $this->artisan('pages:add-from-content play-from-ireland jugar-desde-peru --dry-run')->assertSuccessful();
        $this->assertSame(0, Page::count());

        $this->artisan('pages:add-from-content play-from-ireland jugar-desde-peru')->assertSuccessful();

        $this->assertSame(2, Page::where('active', false)->count());
        $this->assertSame(Page::TYPE_GUIDE_ES, Page::where('slug', 'jugar-desde-peru')->value('page_type'));
        $this->assertStringContainsString('{draws America/Lima: usa-powerball', Page::where('slug', 'jugar-desde-peru')->value('content'));
        $this->getJson('/api/pages/play-from-ireland')->assertNotFound();
    }

    public function test_it_leaves_existing_pages_alone(): void
    {
        Page::create(['title' => 'Mine', 'slug' => 'play-from-ireland', 'content' => '<p>Edited</p>', 'active' => true]);

        $this->artisan('pages:add-from-content play-from-ireland')->assertSuccessful();

        $this->assertSame('<p>Edited</p>', Page::where('slug', 'play-from-ireland')->value('content'));
    }

    public function test_it_adds_every_spanish_lottery_text_published(): void
    {
        Page::create(['title' => 'Mine', 'slug' => 'mexico-melate-es', 'page_type' => Page::TYPE_LOTTERY_ES, 'content' => '<p>Editado</p>', 'active' => true]);
        Page::create(['title' => 'Melate', 'slug' => 'mexico-melate', 'page_type' => Page::TYPE_LOTTERY, 'content' => '<p>English</p>', 'active' => true]);

        $this->artisan('pages:add-from-content --type=lottery_es --publish --dry-run')->assertSuccessful();
        $this->assertSame(2, Page::count());

        // Running it twice adds nothing the second time.
        $this->artisan('pages:add-from-content --type=lottery_es --publish')->assertSuccessful();
        $this->artisan('pages:add-from-content --type=lottery_es --publish')->assertSuccessful();

        $this->assertSame(10, Page::where('page_type', Page::TYPE_LOTTERY_ES)->where('active', true)->count());
        $this->assertSame('<p>Editado</p>', Page::where('slug', 'mexico-melate-es')->value('content'));
        $this->assertSame('<p>English</p>', Page::where('slug', 'mexico-melate')->value('content'));
        $this->assertStringContainsString('¿Se puede jugar Baloto', $this->getJson('/api/pages/colombia-baloto-es')->assertOk()->json('content'));
    }

    public function test_it_needs_names_or_a_known_type(): void
    {
        $this->artisan('pages:add-from-content')->assertFailed();
        $this->artisan('pages:add-from-content --type=lottery')->assertFailed();
        $this->artisan('pages:add-from-content play-from-ireland --type=lottery_es')->assertFailed();

        $this->assertSame(0, Page::count());
    }

    public function test_it_adds_nothing_when_one_name_is_wrong(): void
    {
        $this->artisan('pages:add-from-content play-from-ireland uk-lotto')->assertFailed();

        $this->assertSame(0, Page::count());
    }
}
