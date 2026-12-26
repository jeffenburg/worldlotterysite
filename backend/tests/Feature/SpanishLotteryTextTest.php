<?php

namespace Tests\Feature;

use App\Models\Lottery;
use App\Models\Page;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SpanishLotteryTextTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Lottery::create(['name' => 'Melate', 'slug' => 'mexico-melate', 'active' => true]);
        Page::create(['title' => 'Melate', 'slug' => 'mexico-melate', 'page_type' => Page::TYPE_LOTTERY, 'active' => true]);
        $this->actingAs(User::factory()->create());
    }

    private function savePage(array $fields)
    {
        return $this->post(route('admin.pages.store'), ['title' => 'Melate', 'page_type' => Page::TYPE_LOTTERY_ES, 'active' => '1', ...$fields]);
    }

    public function test_the_spanish_ending_is_added_to_the_slug(): void
    {
        $this->savePage(['slug' => 'mexico-melate'])->assertSessionHasNoErrors();

        $page = Page::where('page_type', Page::TYPE_LOTTERY_ES)->sole();
        $this->assertSame('mexico-melate-es', $page->slug);

        // Saving it again from the edit form keeps the slug.
        $this->put(route('admin.pages.update', $page), ['title' => 'Melate', 'slug' => 'mexico-melate-es', 'page_type' => Page::TYPE_LOTTERY_ES, 'content' => '<p>Nuevo</p>', 'active' => '1'])
            ->assertSessionHasNoErrors();
        $this->assertSame(['mexico-melate-es', '<p>Nuevo</p>'], [$page->fresh()->slug, $page->fresh()->content]);
    }

    public function test_a_slug_that_matches_no_lottery_is_refused(): void
    {
        $this->savePage(['slug' => 'mexico-melatte-es'])->assertSessionHasErrors('slug');

        $this->assertSame(0, Page::where('page_type', Page::TYPE_LOTTERY_ES)->count());
    }

    public function test_the_edit_form_offers_the_spanish_type(): void
    {
        $page = Page::create(['title' => 'Melate', 'slug' => 'mexico-melate-es', 'page_type' => Page::TYPE_LOTTERY_ES, 'active' => true]);

        $this->get(route('admin.pages.edit', $page))->assertOk()->assertSee('value="lottery_es" selected', false);
    }
}
