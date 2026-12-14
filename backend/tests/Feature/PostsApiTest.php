<?php

namespace Tests\Feature;

use App\Models\Post;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PostsApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_posts_are_listed_newest_first_and_inactive_ones_hidden(): void
    {
        Post::create(['title' => 'Older', 'slug' => 'older', 'active' => true, 'published_at' => '2026-09-28 10:00:00']);
        Post::create(['title' => 'Newest', 'slug' => 'newest', 'active' => true, 'published_at' => '2026-12-11 08:00:00']);
        Post::create(['title' => 'Middle', 'slug' => 'middle', 'active' => true, 'published_at' => '2026-11-01 09:00:00']);
        Post::create(['title' => 'Hidden', 'slug' => 'hidden', 'active' => false, 'published_at' => '2026-12-12 09:00:00']);

        $this->getJson('/api/posts')
            ->assertOk()
            ->assertJsonPath('*.slug', ['newest', 'middle', 'older']);
    }
}
