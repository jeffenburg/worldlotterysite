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

    public function test_it_adds_nothing_when_one_name_is_wrong(): void
    {
        $this->artisan('pages:add-from-content play-from-ireland uk-lotto')->assertFailed();

        $this->assertSame(0, Page::count());
    }
}
