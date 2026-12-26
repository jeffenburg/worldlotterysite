<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Remembers every jackpot win that has had an automatic news post, so a post that's deleted
 * (or given a new slug) in the admin isn't written again by the next hourly run.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('jackpot_news_log', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->timestampTz('created_at')->useCurrent();
        });

        // The automatic posts already on the site.
        DB::table('posts')->where('slug', 'like', '%-jackpot-won-%')->pluck('slug')
            ->each(fn (string $slug) => DB::table('jackpot_news_log')->insert(['slug' => $slug]));
    }

    public function down(): void
    {
        Schema::dropIfExists('jackpot_news_log');
    }
};
