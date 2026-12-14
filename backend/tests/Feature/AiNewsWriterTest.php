<?php

namespace Tests\Feature;

use App\Models\Lottery;
use App\Models\Post;
use App\Models\User;
use App\Services\AiNewsWriter;
use App\Services\AiWriterException;
use App\Services\JackpotWinNews;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AiNewsWriterTest extends TestCase
{
    use RefreshDatabase;

    /** Replace the API call with a canned reply (or a failure), and record what was sent. */
    private function fakeWriter(array|AiWriterException $reply): object
    {
        config(['news.ai.api_key' => 'test-key']);
        $fake = new class(app(JackpotWinNews::class), $reply) extends AiNewsWriter
        {
            public ?string $sentUser = null;

            public function __construct(JackpotWinNews $news, private array|AiWriterException $reply)
            {
                parent::__construct($news);
            }

            protected function requestArticle(string $system, string $user): array
            {
                $this->sentUser = $user;
                if ($this->reply instanceof AiWriterException) {
                    throw $this->reply;
                }

                return $this->reply;
            }
        };
        $this->app->instance(AiNewsWriter::class, $fake);

        return $fake;
    }

    private function article(array $overrides = []): array
    {
        return [
            'title' => 'Powerball jackpot climbs to $300 million',
            'excerpt' => 'The Powerball jackpot keeps rolling.',
            'meta_title' => 'Powerball jackpot hits $300 million',
            'meta_description' => 'The Powerball jackpot has reached $300 million ahead of the next draw.',
            'content_html' => '<p><strong>Big news.</strong></p><script>alert(1)</script><h2>More</h2><p><a href="/lotteries/usa-powerball">Powerball</a></p>',
            'facts_to_check' => ['Powerball started in 1992'],
            ...$overrides,
        ];
    }

    public function test_the_page_needs_a_login(): void
    {
        $this->get('/admin/write-with-ai')->assertRedirect('/admin/login');
    }

    public function test_the_page_explains_when_no_api_key_is_set(): void
    {
        config(['news.ai.api_key' => null]);

        $this->actingAs(User::factory()->create())
            ->get('/admin/write-with-ai')
            ->assertOk()
            ->assertSee('Not set up yet')
            ->assertSee('This week in lotteries');
    }

    public function test_big_jackpots_become_ready_made_ideas(): void
    {
        Lottery::create(['name' => 'Powerball', 'slug' => 'usa-powerball', 'active' => true, 'thelotter_slug' => 'usa-powerball',
            'jackpot' => 300_000_000, 'jackpot_currency' => 'USD', 'jackpot_usd' => 300_000_000, 'next_draw_at' => now()->addDay()]);
        config(['news.ai.api_key' => 'test-key']);

        $this->actingAs(User::factory()->create())
            ->get('/admin/write-with-ai')
            ->assertOk()
            ->assertSee('Powerball jackpot is $300 million');
    }

    public function test_a_theme_becomes_an_unpublished_draft_with_checks(): void
    {
        Lottery::create(['name' => 'Powerball', 'slug' => 'usa-powerball', 'active' => true, 'thelotter_slug' => 'usa-powerball',
            'jackpot' => 300_000_000, 'jackpot_currency' => 'USD', 'jackpot_usd' => 300_000_000, 'next_draw_at' => now()->addDay()]);
        $fake = $this->fakeWriter($this->article());

        $response = $this->actingAs(User::factory()->create())
            ->post('/admin/write-with-ai', ['theme' => 'Why the Powerball jackpot keeps growing']);

        $post = Post::sole();
        $response->assertRedirect(route('admin.posts.edit', $post))->assertSessionHas('ai_checks', ['Powerball started in 1992']);
        $this->assertFalse($post->active);
        $this->assertSame('powerball-jackpot-climbs-to-300-million', $post->slug);
        $this->assertStringNotContainsString('<script', $post->content);
        $this->assertStringContainsString('<a href="/lotteries/usa-powerball">', $post->content);

        // The model got our live data and the editor's words.
        $this->assertStringContainsString('Powerball (', $fake->sentUser);
        $this->assertStringContainsString('$300 million', $fake->sentUser);
        $this->assertStringContainsString('thelotter_slug: usa-powerball', $fake->sentUser);
        $this->assertStringContainsString('Why the Powerball jackpot keeps growing', $fake->sentUser);

        // The draft page shows the fact-check box.
        $this->actingAs(User::factory()->create())
            ->withSession(['ai_checks' => ['Powerball started in 1992']])
            ->get(route('admin.posts.edit', $post))
            ->assertSee('please check before publishing')
            ->assertSee('Powerball started in 1992');
    }

    public function test_a_picked_idea_is_used_when_no_theme_is_typed(): void
    {
        $fake = $this->fakeWriter($this->article(['title' => 'This week in lotteries']));

        $this->actingAs(User::factory()->create())
            ->post('/admin/write-with-ai', ['idea' => 'roundup'])
            ->assertRedirect();

        $this->assertStringContainsString('weekly round-up', $fake->sentUser);
        $this->assertSame('this-week-in-lotteries', Post::sole()->slug);
    }

    public function test_slugs_never_clash_with_existing_posts(): void
    {
        Post::create(['title' => 'Old', 'slug' => 'powerball-jackpot-climbs-to-300-million', 'content' => 'x', 'active' => true, 'published_at' => now()]);
        $this->fakeWriter($this->article());

        $this->actingAs(User::factory()->create())->post('/admin/write-with-ai', ['theme' => 'Powerball']);

        $this->assertTrue(Post::where('slug', 'powerball-jackpot-climbs-to-300-million-2')->exists());
    }

    public function test_nothing_is_saved_when_the_ai_fails(): void
    {
        $this->fakeWriter(new AiWriterException('The AI service is busy right now.'));

        $this->actingAs(User::factory()->create())
            ->from('/admin/write-with-ai')
            ->post('/admin/write-with-ai', ['theme' => 'Anything'])
            ->assertRedirect('/admin/write-with-ai')
            ->assertSessionHas('error', 'The AI service is busy right now.');

        $this->assertSame(0, Post::count());
    }

    public function test_an_empty_request_asks_for_an_idea(): void
    {
        $this->fakeWriter($this->article());

        $this->actingAs(User::factory()->create())
            ->from('/admin/write-with-ai')
            ->post('/admin/write-with-ai', ['theme' => '  '])
            ->assertSessionHas('error');

        $this->assertSame(0, Post::count());
    }
}
