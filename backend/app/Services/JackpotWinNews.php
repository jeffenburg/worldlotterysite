<?php

namespace App\Services;

use App\Models\Lottery;
use App\Models\LotteryDraw;
use App\Models\Post;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

/**
 * Spots jackpots that have just been won and writes a news post about each one.
 *
 * A jackpot counts as won when the lottery's current (next-draw) jackpot is well below the jackpot of its
 * latest draw: the prize reset, so someone took it. Every post is built from that lottery's own data
 * (winning numbers, how long the jackpot rolled, whether it's a record in our archive, the next jackpot),
 * and each part has several phrasings, picked per post, so posts don't read like copies of each other.
 */
class JackpotWinNews
{
    // The next jackpot must be below this share of the won one. Ordinary draws only ever grow the jackpot
    // or hold it at a cap, so a drop this big means a reset.
    private const RESET_RATIO = 0.6;

    private const EXTRA_LABELS = [
        'usa-powerball' => ['Powerball', 'Powerball'],
        'australian-powerball' => ['Powerball', 'Powerball'],
        'south-africa-powerball' => ['PowerBall', 'PowerBall'],
        'usa-mega-millions' => ['Mega Ball', 'Mega Ball'],
        'euromillions' => ['Lucky Star', 'Lucky Stars'],
        'eurojackpot' => ['Euro number', 'Euro numbers'],
    ];

    private const SYMBOLS = [
        'USD' => '$', 'EUR' => '€', 'GBP' => '£', 'AUD' => 'A$', 'CAD' => 'C$', 'NZD' => 'NZ$',
        'JPY' => '¥', 'ZAR' => 'R', 'BRL' => 'R$', 'CHF' => 'CHF ', 'PLN' => 'zł ', 'HUF' => 'Ft ',
        'RON' => 'lei ', 'PEN' => 'S/ ', 'MXN' => 'MX$', 'COP' => 'COL$', 'SEK' => 'kr ',
    ];

    /** @return Collection<int, Post> the posts created */
    public function run(bool $dryRun = false): Collection
    {
        return Lottery::where('active', true)->get()
            ->flatMap(fn (Lottery $lottery) => $this->detect($lottery))
            ->reject(fn (array $win) => $this->alreadyPosted($win['slug'], $dryRun))
            ->map(fn (array $win) => $dryRun ? new Post($this->postFields($win)) : $this->createPost($win))
            ->values();
    }

    // The log outlives the post, so a post deleted in the admin stays deleted.
    private function alreadyPosted(string $slug, bool $dryRun): bool
    {
        if (DB::table('jackpot_news_log')->where('slug', $slug)->exists()) {
            return true;
        }
        if (! Post::where('slug', $slug)->exists()) {
            return false;
        }
        if (! $dryRun) {
            DB::table('jackpot_news_log')->insertOrIgnore(['slug' => $slug]);
        }

        return true;
    }

    private function createPost(array $win): Post
    {
        return DB::transaction(function () use ($win) {
            DB::table('jackpot_news_log')->insert(['slug' => $win['slug']]);

            return Post::create($this->postFields($win));
        });
    }

    /**
     * Jackpots won in this lottery's recent draws that are worth a post. A draw's jackpot was won when
     * the jackpot offered at the draw after it (or the current one, for the latest draw) is much lower.
     *
     * @return list<array>
     */
    public function detect(Lottery $lottery): array
    {
        $config = config('news.jackpot_wins');
        if (in_array($lottery->slug, $config['skip'], true)) {
            return [];
        }
        $current = (float) $lottery->jackpot;

        // No current jackpot (not announced, or a scrape that found nothing) isn't evidence of a win,
        // and without a dollar value we can't apply the size threshold.
        if ($current <= 0 || (float) $lottery->jackpot_usd <= 0) {
            return [];
        }
        $usdRate = (float) $lottery->jackpot_usd / $current;
        $cutoff = now()->subDays($config['max_age_days'])->startOfDay();

        $draws = $lottery->draws()->with('numbers')->get() // newest first
            // A second draw without a winner has no known jackpot, and would hide what happened to the first one's.
            ->reject(fn (LotteryDraw $draw) => $draw->isSecond() && (float) $draw->jackpot <= 0)
            ->values();
        $wins = [];

        foreach ($draws as $i => $won) {
            if ($won->draw_date->lt($cutoff)) {
                break;
            }
            $amount = (float) $won->jackpot;
            $currency = $won->jackpot_currency ?: $lottery->jackpot_currency;
            if ($amount <= 0 || ($lottery->jackpot_currency && $currency !== $lottery->jackpot_currency)) {
                continue;
            }

            // The jackpot offered next: the newer draw's, or the current one for the latest draw.
            $newer = $i > 0 ? $draws[$i - 1] : null;
            if ($newer) {
                $next = (float) $newer->jackpot;
                $nextDate = $newer->draw_date;
            } else {
                $next = $current;
                $nextDate = $lottery->next_draw_at;
                // The next draw must come after the won one, or the current jackpot may not be updated yet.
                if (! $nextDate || $nextDate->lte($won->draw_date->copy()->endOfDay())) {
                    continue;
                }
            }

            if ($next <= 0 || $next >= $amount * self::RESET_RATIO || $amount * $usdRate < $config['min_usd']) {
                continue;
            }

            [$rollovers, $runStart, $runIsPartial] = $this->run_of_rollovers($draws->slice($i)->values());

            $wins[] = [
                'lottery' => $lottery,
                'draw' => $won,
                'amount' => $amount,
                'currency' => $currency,
                'next_amount' => $next,
                'next_date' => $nextDate,
                'next_is_current' => $newer === null,
                'rollovers' => $rollovers,
                'run_start' => $runStart,
                'run_is_partial' => $runIsPartial,
                'is_record' => $amount >= (float) $draws->max('jackpot'),
                'archive_start' => $draws->last()->draw_date,
                'slug' => $lottery->slug.'-jackpot-won-'.$won->draw_date->format('Y-m-d'),
            ];
        }

        return $wins;
    }

    /**
     * How many draws in a row went without a jackpot winner before the won draw, and the draw the run
     * started from. Going back from the won draw, the jackpot shrinks (or holds at a cap) until the
     * previous reset. Also says whether the run goes back to our oldest stored draw (so it's "at least").
     *
     * @param  Collection<int, LotteryDraw>  $draws  newest first
     */
    private function run_of_rollovers(Collection $draws): array
    {
        $start = $draws->first();
        $count = 0;
        foreach ($draws->slice(1) as $earlier) {
            if ((float) $earlier->jackpot <= 0 || (float) $earlier->jackpot > (float) $start->jackpot) {
                return [$count, $start, false];
            }
            $start = $earlier;
            $count++;
        }

        return [$count, $start, true];
    }

    private function postFields(array $win): array
    {
        $lottery = $win['lottery'];
        $draw = $win['draw'];
        $name = $lottery->name;
        $amount = $this->money($win['amount'], $win['currency']);
        $date = $draw->draw_date->format('l j F Y');
        $shortDate = $draw->draw_date->format('j F');
        $weekday = $draw->draw_date->format('l');
        $numbers = $this->numbersText($lottery, $draw);
        $pick = $this->picker($win['slug']);

        $title = $pick([
            "{$name} jackpot of {$amount} won on {$shortDate}",
            "Someone just won the {$amount} {$name} jackpot",
            "{$amount} {$name} jackpot hit in {$weekday}'s draw",
            ...($win['rollovers'] >= 5 ? ["{$amount} {$name} jackpot finally falls"] : []),
        ]);

        $lead = $pick([
            "The {$name} jackpot has been won. A ticket matched every number in {$weekday}'s draw on {$date}, taking a jackpot of <strong>{$amount}</strong>.",
            "{$weekday}'s {$name} draw ({$date}) produced a jackpot winner, and the prize was a cool <strong>{$amount}</strong>.",
            "Somebody, somewhere, is having a very good week: the <strong>{$amount}</strong> {$name} jackpot was won in the draw on {$date}.",
        ]);

        $paragraphs = ["<p>{$lead}</p>"];
        $paragraphs[] = '<p>'.$pick([
            "The winning numbers were <strong>{$numbers}</strong>.",
            "If you played, these are the numbers to check: <strong>{$numbers}</strong>.",
            "The numbers that did it: <strong>{$numbers}</strong>.",
        ]).'</p>';

        if ($win['rollovers'] >= 2) {
            $startAmount = $this->money((float) $win['run_start']->jackpot, $win['currency']);
            $startDate = $win['run_start']->draw_date->format('j F');
            $n = $win['rollovers'];
            $paragraphs[] = '<p>'.($win['run_is_partial']
                ? $pick([
                    "It had been rolling for a while: our records show at least {$n} draws in a row without a jackpot winner, starting from {$startAmount} on {$startDate}.",
                    "The jackpot went unclaimed for at least {$n} draws in our records, climbing from {$startAmount} on {$startDate}.",
                ])
                : $pick([
                    "It had rolled over {$n} times since {$startDate}, when it stood at {$startAmount}.",
                    "The jackpot had been building since {$startDate}: {$n} draws without a winner took it from {$startAmount} to {$amount}.",
                    "That ends a run of {$n} rollovers, which started at {$startAmount} on {$startDate}.",
                ])).'</p>';
        }

        if ($win['is_record'] && $win['rollovers'] >= 1) {
            $since = $win['archive_start']->format('F Y');
            $paragraphs[] = '<p>'.$pick([
                "That's the biggest {$name} jackpot in our records, which go back to {$since}.",
                "No {$name} jackpot in our records (they start in {$since}) has been bigger.",
            ]).'</p>';
        }

        $paragraphs[] = '<p>'.$pick([
            "There's no word on the winner yet. Details such as where the ticket was sold, and whether the prize is shared, usually come from the lottery in the days after the draw.",
            "Who won it, and where the ticket was bought, hasn't been announced yet. Lotteries normally share those details once the winner comes forward.",
            "The lottery hasn't said yet whether there was one winning ticket or several, or where it was sold. Those details tend to follow within a few days.",
        ]).'</p>';

        $nextAmount = $this->money($win['next_amount'], $win['currency']);
        $nextDate = $win['next_date']->format('l j F');
        $paragraphs[] = '<p>'.($win['next_is_current']
            ? $pick([
                "The jackpot now resets. The next draw is on {$nextDate}, with an estimated jackpot of <strong>{$nextAmount}</strong>.",
                "Back to the start it goes: {$nextDate}'s draw has an estimated jackpot of <strong>{$nextAmount}</strong>.",
                "Next up is {$nextDate}, when the {$name} jackpot starts again at an estimated <strong>{$nextAmount}</strong>.",
            ])
            : $pick([
                "The jackpot then reset, and the following draw, on {$nextDate}, was worth <strong>{$nextAmount}</strong>.",
                "After the win the jackpot went back to <strong>{$nextAmount}</strong> for the draw on {$nextDate}.",
            ]).' <a href="/lotteries/'.$lottery->slug.'">See the current jackpot</a>.').'</p>';

        $links = [
            "<li><a href=\"/results/{$lottery->slug}\">Latest {$name} results</a></li>",
            "<li><a href=\"/check-my-results?lottery={$lottery->slug}\">Check your {$name} numbers</a> against every past draw</li>",
            "<li><a href=\"/lotteries/{$lottery->slug}\">{$name}: jackpot, odds and how to play</a></li>",
        ];
        $paragraphs[] = '<h2>More on '.e($name).'</h2><ul>'.implode('', $links).'</ul>';

        if ($lottery->thelotter_slug) {
            $paragraphs[] = "<p class=\"button\"><a href=\"/go/{$lottery->thelotter_slug}/news\" target=\"_blank\" rel=\"noopener\">Play {$name} online</a></p>";
        }

        $paragraphs[] = '<p><em>Figures come from our automatic results tracker and can differ slightly from the official announcement. Always check official results before claiming. Play responsibly: 18+ only.</em></p>';

        $plainLead = trim(html_entity_decode(strip_tags($lead)));
        $publish = (bool) config('news.jackpot_wins.publish');

        return [
            'title' => $title,
            'slug' => $win['slug'],
            'excerpt' => $plainLead,
            'content' => implode("\n", $paragraphs),
            'meta_title' => $title,
            'meta_description' => "{$name} jackpot of ".strip_tags($amount)." won on {$date}. The winning numbers, how long it rolled, and the next jackpot.",
            'published_at' => now(),
            'active' => $publish,
        ];
    }

    // Picks one phrasing per post, the same one every time for that post (so reruns are stable).
    private function picker(string $seed): \Closure
    {
        $calls = 0;

        return function (array $options) use ($seed, &$calls) {
            return $options[crc32($seed.'#'.$calls++) % count($options)];
        };
    }

    public function numbersText(Lottery $lottery, LotteryDraw $draw): string
    {
        // getRelation: lottery_draws also has an old "numbers" JSON column, which $draw->numbers would return.
        $numbers = $draw->getRelation('numbers')->sortBy('position');
        $main = $numbers->where('type', 'main')->pluck('number')->implode(', ');
        $text = $main;

        $extra = $numbers->where('type', 'additional')->pluck('number');
        if ($extra->isNotEmpty()) {
            [$one, $many] = self::EXTRA_LABELS[$lottery->slug] ?? ['extra number', 'extra numbers'];
            $text .= ', '.($extra->count() === 1 ? $one : $many).' '.$extra->implode(' and ');
        }

        $bonus = $numbers->where('type', 'bonus')->pluck('number');
        if ($bonus->isNotEmpty()) {
            $text .= ', bonus '.$bonus->implode(' and ');
        }

        return $text;
    }

    public function money(float $amount, ?string $currency): string
    {
        $symbol = self::SYMBOLS[$currency] ?? (($currency ?? '').' ');
        // 157,606,502 -> "157.6 million", 2,040,000,000 -> "2.04 billion", 20,000,000 -> "20 million".
        $trim = fn (float $n, int $decimals) => rtrim(rtrim(number_format($n, $decimals, '.', ','), '0'), '.');

        if ($amount >= 1_000_000_000) {
            return $symbol.$trim($amount / 1_000_000_000, 2).' billion';
        }
        if ($amount >= 1_000_000) {
            return $symbol.$trim($amount / 1_000_000, 1).' million';
        }

        return $symbol.number_format($amount, 0, '.', ',');
    }
}
