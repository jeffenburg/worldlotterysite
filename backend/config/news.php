<?php

return [

    // Automatic "jackpot won" news posts (php artisan news:jackpot-wins, scheduled hourly).
    'jackpot_wins' => [
        'enabled' => env('JACKPOT_NEWS_ENABLED', true),

        // true: posts go live straight away. false: they're saved as inactive drafts to review in the admin.
        'publish' => env('JACKPOT_NEWS_PUBLISH', true),

        // Only jackpots at least this big (in US dollars) get a post, so small games don't flood the news page.
        'min_usd' => (float) env('JACKPOT_NEWS_MIN_USD', 20_000_000),

        // Only draws this recent are considered, so a first run never back-fills old wins.
        'max_age_days' => 7,

        // Lotteries whose jackpot can drop without anyone winning it. France Loto resets after special draws
        // such as the Grand Loto de Noël, and that draw's prize gets stored against the next ordinary one.
        // theLotter sometimes gives EuroDreams' ordinary prize in the middle of a run of bigger ones.
        'skip' => ['france-loto', 'eurodreams'],
    ],

    // "Write with AI" in the admin: drafts news articles with Claude from the site's live data.
    // Needs an API key from the Claude Console (console.anthropic.com), set on the server as ANTHROPIC_API_KEY.
    'ai' => [
        'api_key' => env('ANTHROPIC_API_KEY'),
        'model' => env('NEWS_AI_MODEL', 'claude-opus-5-5'),
        // low, medium, high, xhigh or max: higher thinks harder, takes longer and costs more.
        'effort' => env('NEWS_AI_EFFORT', 'medium'),
    ],

];
