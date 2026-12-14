<?php

namespace Tests\Feature;

use App\Models\Page;
use App\Models\Post;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ContentCleanupOnSaveTest extends TestCase
{
    use RefreshDatabase;

    private const DIRTY = '<p>Story</p><p><img src="blob:https://gemini.google.com/x" alt=""></p><p>&nbsp;</p>';

    public function test_saving_a_post_strips_broken_images(): void
    {
        $this->actingAs(User::factory()->create())
            ->post(route('admin.posts.store'), [
                'title' => 'Draw night',
                'content' => self::DIRTY,
                'active' => '1',
            ])->assertRedirect();

        $this->assertSame('<p>Story</p>', Post::firstOrFail()->content);
    }

    public function test_saving_a_page_strips_broken_images(): void
    {
        $this->actingAs(User::factory()->create())
            ->post(route('admin.pages.store'), [
                'title' => 'How to play',
                'page_type' => array_key_first(Page::TYPES),
                'content' => self::DIRTY,
                'active' => '1',
            ])->assertRedirect();

        $this->assertSame('<p>Story</p>', Page::firstOrFail()->content);
    }
}
