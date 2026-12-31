<?php

use App\Http\Controllers\Admin\AiWriterController;
use App\Http\Controllers\Admin\AuthController;
use App\Http\Controllers\Admin\ClickController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\EditorImageController;
use App\Http\Controllers\Admin\EditorLinkController;
use App\Http\Controllers\Admin\LotteryController;
use App\Http\Controllers\Admin\PageController;
use App\Http\Controllers\Admin\PostController;
use App\Http\Controllers\Admin\VisitController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::prefix('admin')->name('admin.')->group(function () {
    Route::middleware('guest')->group(function () {
        Route::get('login', [AuthController::class, 'showLogin'])->name('login');
        Route::post('login', [AuthController::class, 'login'])->middleware('throttle:5,1')->name('login.attempt');
    });

    Route::middleware('auth')->group(function () {
        Route::post('logout', [AuthController::class, 'logout'])->name('logout');
        Route::get('/', DashboardController::class)->name('dashboard');

        Route::resource('lotteries', LotteryController::class)->except('show');
        Route::resource('pages', PageController::class)->except('show');
        Route::resource('posts', PostController::class)->except('show');
        Route::get('write-with-ai', [AiWriterController::class, 'index'])->name('ai-writer.index');
        // Each draft is a paid API call, so cap how many can be requested in an hour.
        Route::post('write-with-ai', [AiWriterController::class, 'store'])->middleware('throttle:20,60')->name('ai-writer.store');
        Route::get('visits', VisitController::class)->name('visits.index');
        Route::get('clicks', [ClickController::class, 'index'])->name('clicks.index');
        Route::post('clicks/sort', [ClickController::class, 'sort'])->middleware('throttle:6,1,sort')->name('clicks.sort');
        Route::post('editor-images', EditorImageController::class)->middleware('throttle:60,1')->name('editor-images.store');
        Route::get('editor-links', EditorLinkController::class)->name('editor-links.index');
    });
});
