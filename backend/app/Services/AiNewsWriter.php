<?php

namespace App\Services;

use Anthropic\Client;
use Anthropic\Core\Exceptions\APIConnectionException;
use Anthropic\Core\Exceptions\APIStatusException;
use Anthropic\Core\Exceptions\AuthenticationException;
use Anthropic\Core\Exceptions\RateLimitException;
use App\Models\Lottery;
use App\Models\LotteryDraw;
use App\Models\Page;
use App\Models\Post;
use Illuminate\Support\Str;

/**
 * Writes draft news articles with Claude (the Anthropic API), from the site's own live data:
 * current jackpots, recent results and wins, upcoming draws, and the pages it can link to.
 * Drafts are always saved unpublished, with a list of anything the editor should double-check.
 */
class AiNewsWriter
{
    /** Tags kept in the article HTML; everything else is stripped. */
    private const ALLOWED_TAGS = '<p><h2><h3><ul><ol><li><strong><em><a><table><thead><tbody><tr><th><td><br>';

    private const SYSTEM_PROMPT = <<<'PROMPT'
    You write news articles for World Lottery Site (worldlotterysite.com), a small, independent lottery information site. Readers are ordinary people from around the world who play lotteries for fun, many of them online through theLotter, which buys official tickets on their behalf. The site earns a commission when readers buy tickets through its links, and it is honest about that.

    Accuracy comes first. The <site_data> block holds the site's own live data: jackpots, results, winning numbers, draw dates and the pages you can link to. Treat it as the source of truth for every figure, date and number you use. For general background (how a lottery works, its history, long-standing records) you may use what you know, but only facts you are confident are true and stable. Every fact in the article that does not come from <site_data> goes in facts_to_check, worded so the editor can verify it quickly. Never invent winners, where tickets were sold, quotes, sales figures or dates. If the request asks for something the data and your knowledge can't support, write the most useful accurate article you can and say what's missing in facts_to_check.

    Voice: playful but fact-based, plain English, short sentences and paragraphs, British spelling. No hype ("guaranteed", "you could be next", "don't miss out"). Never suggest some numbers are more likely to win: hot and cold numbers are fun, not predictive. Lotteries are entertainment, so encourage playing for fun within a budget.

    The article (content_html):
    - 350 to 700 words of HTML, using only <p>, <h2>, <h3>, <ul>, <ol>, <li>, <strong>, <em>, <a> and simple tables. No <h1> (the title is shown separately), no images, no inline styles.
    - Open with a one-paragraph summary in bold: <p><strong>...</strong></p>. Then <h2> sections.
    - Links: only the internal links listed in <site_data>, written exactly as given (relative URLs). Link a lottery's name to its page the first time it's mentioned, and point to results or the checker where it helps.
    - One play button, placed where it fits naturally: <p class="button"><a href="/go/THELOTTER_SLUG/news" target="_blank" rel="noopener">Play LOTTERY NAME online</a></p>, using a thelotter_slug from <site_data>, or /go/home/news for a piece about several lotteries.
    - End with a short italic line: figures come from the site's results tracker and official sources may differ slightly, play responsibly, 18+ only.
    - Money like "$781 million", "€67.1 million", "£2.5 million". Dates like "14 December 2026".

    The other fields:
    - title: specific and under 70 characters, no clickbait.
    - excerpt: one or two plain sentences summarising the story, for the news list.
    - meta_title: under 60 characters, for search results.
    - meta_description: 120 to 155 characters, for search results.
    - facts_to_check: short items, each naming one fact to verify. An empty list if everything came from <site_data>.
    PROMPT;

    /** Where each country's draws happen, so draw days are given in local time (a 10:59pm ET draw is the next day in UTC). */
    private const TIMEZONES = [
        'United States' => 'America/New_York', 'Canada' => 'America/Toronto', 'Brazil' => 'America/Sao_Paulo',
        'Colombia' => 'America/Bogota', 'Peru' => 'America/Lima', 'United Kingdom' => 'Europe/London',
        'Ireland' => 'Europe/Dublin', 'Europe' => 'Europe/Paris', 'France' => 'Europe/Paris', 'Spain' => 'Europe/Madrid',
        'Italy' => 'Europe/Rome', 'Germany' => 'Europe/Berlin', 'Austria' => 'Europe/Vienna', 'Switzerland' => 'Europe/Zurich',
        'Poland' => 'Europe/Warsaw', 'Hungary' => 'Europe/Budapest', 'Romania' => 'Europe/Bucharest',
        'South Africa' => 'Africa/Johannesburg', 'Japan' => 'Asia/Tokyo', 'Australia' => 'Australia/Sydney',
        'New Zealand' => 'Pacific/Auckland',
    ];

    public function __construct(private JackpotWinNews $news) {}

    public function isConfigured(): bool
    {
        return filled(config('news.ai.api_key'));
    }

    /**
     * Ready-made ideas from the current data, for editors who don't want to type a theme.
     *
     * @return list<array{key: string, label: string, detail: string, brief: string}>
     */
    public function ideas(): array
    {
        $lotteries = Lottery::where('active', true)->get();
        $ideas = [[
            'key' => 'roundup',
            'label' => 'This week in lotteries',
            'detail' => 'A round-up of the biggest jackpots right now, recent wins and the coming draws.',
            'brief' => 'Write a weekly round-up: the biggest jackpots on offer right now, any big jackpots won recently, and the most interesting draws coming up in the next few days.',
        ]];

        $big = $lotteries->filter(fn (Lottery $l) => (float) $l->jackpot > 0 && (float) $l->jackpot_usd >= 50_000_000)
            ->sortByDesc(fn (Lottery $l) => (float) $l->jackpot_usd)->take(3);
        foreach ($big as $lottery) {
            $amount = $this->news->money((float) $lottery->jackpot, $lottery->jackpot_currency);
            $when = $lottery->next_draw_at ? ' on '.$lottery->next_draw_at->format('l j F') : '';
            $ideas[] = [
                'key' => 'jackpot-'.$lottery->slug,
                'label' => "{$lottery->name} jackpot is {$amount}",
                'detail' => "A preview of the next {$lottery->name} draw{$when}.",
                'brief' => "Write a preview of the next {$lottery->name} draw{$when}, with its jackpot of {$amount}: how big that is, how long it has been rolling if the data shows it, the latest winning numbers, and how to play.",
            ];
        }

        foreach ($lotteries as $lottery) {
            foreach ($this->news->detect($lottery) as $win) {
                $amount = $this->news->money($win['amount'], $win['currency']);
                $date = $win['draw']->draw_date->format('j F');
                $ideas[] = [
                    'key' => 'win-'.$win['slug'],
                    'label' => "{$lottery->name}: {$amount} jackpot won on {$date}",
                    'detail' => 'A fuller feature on the win: the numbers, the run of rollovers and what happens next.',
                    'brief' => "Write a feature about the {$amount} {$lottery->name} jackpot won in the draw on {$date}: the winning numbers, how long the jackpot had rolled, how it compares with other big jackpots, and what the jackpot is now.",
                ];
            }
        }

        return $ideas;
    }

    /**
     * Ask Claude for an article about $brief and save it as an unpublished draft.
     *
     * @return array{post: Post, facts_to_check: list<string>}
     *
     * @throws AiWriterException with a message that's safe to show the editor
     */
    public function draft(string $brief): array
    {
        if (! $this->isConfigured()) {
            throw new AiWriterException('The AI writer isn\'t set up yet: the ANTHROPIC_API_KEY setting is missing.');
        }

        $user = "<site_data>\n".$this->siteData()."\n</site_data>\n\n"
            .'Today is '.now()->format('l j F Y').".\n\n"
            ."The editor's request:\n".trim($brief);

        $article = $this->requestArticle(self::SYSTEM_PROMPT, $user);

        $post = Post::create([
            'title' => Str::limit(trim($article['title']), 250, ''),
            'slug' => $this->uniqueSlug($article['title']),
            'excerpt' => trim($article['excerpt']),
            'content' => trim(strip_tags($article['content_html'], self::ALLOWED_TAGS)),
            'meta_title' => Str::limit(trim($article['meta_title']), 250, ''),
            'meta_description' => Str::limit(trim($article['meta_description']), 250, ''),
            'image_url' => null,
            'published_at' => now(),
            'active' => false,
        ]);

        return ['post' => $post, 'facts_to_check' => array_values(array_filter(array_map('trim', $article['facts_to_check'])))];
    }

    /**
     * One call to the Messages API with a structured-output schema, so the reply is always the
     * fields we need. Kept separate so tests can replace it without calling the API.
     *
     * @return array{title: string, excerpt: string, meta_title: string, meta_description: string, content_html: string, facts_to_check: list<string>}
     */
    protected function requestArticle(string $system, string $user): array
    {
        $client = new Client(
            apiKey: config('news.ai.api_key'),
            requestOptions: ['timeout' => 240.0, 'maxRetries' => 2],
        );

        try {
            $message = $client->beta->messages->create(
                model: config('news.ai.model'),
                maxTokens: 16000,
                system: $system,
                messages: [['role' => 'user', 'content' => $user]],
                outputConfig: [
                    'effort' => config('news.ai.effort'),
                    'format' => ['type' => 'json_schema', 'schema' => self::schema()],
                ],
                // If the model declines on policy grounds, the API retries on its default fallback model.
                betas: ['server-side-fallback-2026-07-01'],
                fallbacks: 'default',
            );
        } catch (AuthenticationException) {
            throw new AiWriterException('The AI writer\'s API key was rejected. Check the ANTHROPIC_API_KEY setting.');
        } catch (RateLimitException) {
            throw new AiWriterException('The AI service is busy right now. Wait a minute and try again.');
        } catch (APIStatusException $e) {
            report($e);
            throw new AiWriterException('The AI service returned an error ('.$e->getMessage().'). If it mentions credit or billing, top up the account in the Claude Console.');
        } catch (APIConnectionException $e) {
            report($e);
            throw new AiWriterException('Couldn\'t reach the AI service, or it took too long. Please try again.');
        }

        if ($message->stopReason === 'refusal') {
            throw new AiWriterException('The AI declined to write this one. Try wording the idea differently.');
        }
        if ($message->stopReason === 'max_tokens') {
            throw new AiWriterException('The article came out too long and was cut off. Try a narrower idea.');
        }

        foreach ($message->content as $block) {
            if ($block->type === 'text') {
                $data = json_decode($block->text, true);
                if (is_array($data) && filled($data['title'] ?? null) && filled($data['content_html'] ?? null)) {
                    return $data + ['facts_to_check' => []];
                }
            }
        }

        throw new AiWriterException('The AI reply couldn\'t be read. Please try again.');
    }

    /** JSON schema for the reply (structured outputs). */
    private static function schema(): array
    {
        $text = ['type' => 'string'];

        return [
            'type' => 'object',
            'properties' => [
                'title' => $text,
                'excerpt' => $text,
                'meta_title' => $text,
                'meta_description' => $text,
                'content_html' => $text,
                'facts_to_check' => ['type' => 'array', 'items' => $text],
            ],
            'required' => ['title', 'excerpt', 'meta_title', 'meta_description', 'content_html', 'facts_to_check'],
            'additionalProperties' => false,
        ];
    }

    /** Plain-text summary of the site's live data, for the model to write from. */
    public function siteData(): string
    {
        $lotteries = Lottery::where('active', true)->orderByDesc('jackpot_usd')->get();
        $since = now()->subDays(14)->startOfDay();
        $draws = LotteryDraw::with('numbers')
            ->whereIn('lottery_id', $lotteries->pluck('id'))
            ->where('draw_date', '>=', $since)
            ->orderByDesc('draw_date')
            ->orderByDesc('draw_time')
            ->get()
            ->groupBy('lottery_id');

        $lines = ['## Lotteries (biggest jackpot first)'];
        foreach ($lotteries as $l) {
            $jackpot = (float) $l->jackpot > 0 ? $this->news->money((float) $l->jackpot, $l->jackpot_currency) : 'not announced yet';
            $usd = (float) $l->jackpot_usd > 0 && $l->jackpot_currency !== 'USD' ? ' (about '.$this->news->money((float) $l->jackpot_usd, 'USD').')' : '';
            $zone = self::TIMEZONES[$l->country] ?? 'UTC';
            $next = $l->next_draw_at ? $l->next_draw_at->copy()->setTimezone($zone)->format('l j F Y, H:i')." local time ({$zone})" : 'unknown';
            $lines[] = "- {$l->name} ({$l->country}). Current jackpot: {$jackpot}{$usd}. Next draw: {$next}. "
                ."Page: /lotteries/{$l->slug}. Results: /results/{$l->slug}. Checker: /check-my-results?lottery={$l->slug}."
                .($l->thelotter_slug ? " thelotter_slug: {$l->thelotter_slug}." : '');
        }

        $lines[] = '';
        $lines[] = '## Recent jackpots won (last 7 days, at least $'.number_format(config('news.jackpot_wins.min_usd') / 1_000_000).' million)';
        $wins = $lotteries->flatMap(fn (Lottery $l) => $this->news->detect($l));
        foreach ($wins as $w) {
            $lines[] = "- {$w['lottery']->name}: ".$this->news->money($w['amount'], $w['currency'])
                .' won in the draw on '.$w['draw']->draw_date->format('j F Y')
                .", after {$w['rollovers']} rollovers".($w['run_is_partial']
                    ? ' (at least: it was already rolling on '.$w['run_start']->draw_date->format('j F').', when our records start)'
                    : ' (the run started on '.$w['run_start']->draw_date->format('j F').')')
                .'. Next jackpot: '.$this->news->money($w['next_amount'], $w['currency']).'.'
                .($w['is_record'] ? ' Biggest in our records, which start '.$w['archive_start']->format('j F Y').'.' : '');
        }
        if ($wins->isEmpty()) {
            $lines[] = '- None.';
        }

        $lines[] = '';
        $lines[] = '## Results from the last 14 days (jackpot on offer at each draw, winning numbers)';
        foreach ($lotteries as $l) {
            foreach ($draws->get($l->id, collect()) as $d) {
                $jackpot = (float) $d->jackpot > 0 ? $this->news->money((float) $d->jackpot, $d->jackpot_currency ?: $l->jackpot_currency) : 'unknown';
                $lines[] = "- {$l->name}, ".$d->draw_date->format('j F Y').($d->isSecond() ? ' (second draw)' : '').": jackpot {$jackpot}; numbers ".$this->news->numbersText($l, $d).'.';
            }
        }

        $lines[] = '';
        $lines[] = '## Other pages you can link to';
        $lines[] = '- All current jackpots: /lotteries';
        $lines[] = '- Latest results: /results';
        $lines[] = '- Results checker: /check-my-results';
        foreach (Page::where('page_type', 'guide')->where('active', true)->orderBy('title')->get(['title', 'slug']) as $p) {
            $lines[] = "- Guide \"{$p->title}\": /pages/{$p->slug}";
        }

        $lines[] = '';
        $lines[] = '## Recent news on the site (avoid repeating these; link where relevant)';
        foreach (Post::where('active', true)->orderByDesc('published_at')->limit(15)->get(['title', 'slug', 'published_at']) as $p) {
            $lines[] = '- '.optional($p->published_at)->format('j M Y').": \"{$p->title}\" /news/{$p->slug}";
        }

        return implode("\n", $lines);
    }

    private function uniqueSlug(string $title): string
    {
        $base = Str::slug(Str::limit($title, 80, '')) ?: 'news';
        $slug = $base;
        for ($i = 2; Post::where('slug', $slug)->exists(); $i++) {
            $slug = "{$base}-{$i}";
        }

        return $slug;
    }
}
