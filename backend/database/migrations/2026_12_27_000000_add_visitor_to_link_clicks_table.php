<?php

use App\Services\ClickClassifier;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Whether each click came from a person or a crawler (see App\Services\ClickClassifier), and the
 * evidence for it. Clicks already stored are classified here from what was recorded at the time.
 *
 * Run this before deploying the code that goes with it, or new clicks can't be saved.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('link_clicks', function (Blueprint $table) {
            $table->string('gesture', 4)->nullable();
            $table->string('visitor', 10)->default('unsure');
            $table->index(['visitor', 'created_at']);
        });

        app(ClickClassifier::class)->classifyAll();
    }

    public function down(): void
    {
        Schema::table('link_clicks', function (Blueprint $table) {
            $table->dropIndex(['visitor', 'created_at']);
            $table->dropColumn(['gesture', 'visitor']);
        });
    }
};
