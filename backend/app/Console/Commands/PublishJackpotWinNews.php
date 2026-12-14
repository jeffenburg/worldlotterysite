<?php

namespace App\Console\Commands;

use App\Services\JackpotWinNews;
use Illuminate\Console\Command;

class PublishJackpotWinNews extends Command
{
    protected $signature = 'news:jackpot-wins {--dry-run : Show the posts that would be created without saving them}';

    protected $description = 'Write a news post for each big jackpot that has just been won';

    public function handle(JackpotWinNews $news): int
    {
        if (! config('news.jackpot_wins.enabled')) {
            $this->info('Jackpot news is turned off (JACKPOT_NEWS_ENABLED=false).');

            return self::SUCCESS;
        }

        $posts = $news->run((bool) $this->option('dry-run'));

        foreach ($posts as $post) {
            $this->line(($this->option('dry-run') ? '[dry run] ' : '').($post->active ? 'Published: ' : 'Draft: ').$post->title.' ('.$post->slug.')');
        }
        $this->info($posts->count().' jackpot news post(s).');

        return self::SUCCESS;
    }
}
