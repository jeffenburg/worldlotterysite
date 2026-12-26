<?php

use App\Models\Lottery;
use App\Models\Page;
use App\Models\Post;
use App\Services\ClickClassifier;
use App\Services\NumberStats;
use App\Services\VisitRecorder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/lotteries', function () {
    return Lottery::where('active', true)
        ->with('latestDraw.numbers')
        // Postgres sorts empty values first in descending order; lotteries without a jackpot belong last.
        ->orderByRaw('COALESCE(jackpot_usd, 0) DESC')
        ->orderBy('name')
        ->get();
});

Route::get('/lotteries/{slug}', function ($slug, NumberStats $stats) {
    $lottery = Lottery::where('slug', $slug)
        ->where('active', true)
        ->with(['draws' => function ($query) {
            $query->with('numbers')->limit(8);
        }])
        ->firstOrFail();

    // Number totals cover every stored draw, not just the 8 recent ones above.
    $lottery->setAttribute('number_stats', $stats->forLottery($lottery));

    return $lottery;
});

// Every stored draw with its numbers, newest first. Used by the "Check my results" page.
Route::get('/lotteries/{slug}/draws', function ($slug) {
    $lottery = Lottery::where('slug', $slug)->where('active', true)->firstOrFail();

    return $lottery->draws()
        ->select(['id', 'lottery_id', 'draw_date', 'draw_time', 'jackpot', 'jackpot_currency'])
        ->with('numbers:id,lottery_draw_id,type,number,position')
        ->get();
});

Route::get('/pages', function () {
    return Page::where('active', true)->get();
});

Route::get('/pages/{slug}', function ($slug) {
    return Page::where('slug', $slug)
        ->where('active', true)
        ->firstOrFail();
});

Route::get('/posts', function () {
    return Post::where('active', true)
        ->orderByDesc('published_at')
        ->orderByDesc('id')
        ->get();
});

Route::get('/posts/{slug}', function ($slug) {
    return Post::where('slug', $slug)
        ->where('active', true)
        ->firstOrFail();
});

// Called server-side by the Next.js /go/{slug} redirect handler.
Route::post('/clicks', function (Request $request, ClickClassifier $classifier) {
    $data = $request->validate([
        'slug' => ['required', 'string', 'max:255'],
        'placement' => ['nullable', 'string', 'max:255'],
        'target_url' => ['required', 'url', 'max:2048'],
        'ip' => ['nullable', 'ip'],
        'country' => ['nullable', 'string', 'size:2'],
        'region' => ['nullable', 'string', 'max:255'],
        'city' => ['nullable', 'string', 'max:255'],
        'user_agent' => ['nullable', 'string', 'max:2000'],
        'referer' => ['nullable', 'string', 'max:2048'],
        'gesture' => ['nullable', 'in:yes,no,none'],
    ]);

    $classifier->record($data);

    return response()->noContent();
})->middleware('throttle:120,1');

// Called server-side by the Next.js /visit handler, so every visitor shares the few addresses it runs on.
// The limit has a name of its own, or visits would use up the one for clicks.
Route::post('/visits', function (Request $request, VisitRecorder $visits) {
    $visits->record($request->validate([
        'path' => ['required', 'string', 'max:255', 'starts_with:/'],
        'source' => ['nullable', 'string', 'max:100'],
        'country' => ['nullable', 'string', 'size:2'],
        'ip' => ['nullable', 'ip'],
        'user_agent' => ['nullable', 'string', 'max:2000'],
        'active' => ['required', 'boolean'],
        'automated' => ['required', 'boolean'],
    ]));

    return response()->noContent();
})->middleware('throttle:1200,1,visits');
