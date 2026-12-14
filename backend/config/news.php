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
    ],

];
