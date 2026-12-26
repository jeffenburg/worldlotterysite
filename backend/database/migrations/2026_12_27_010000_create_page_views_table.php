<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Pages opened on the public site, for the admin's Visits page. Run this before deploying the code
 * that goes with it, or visits aren't saved and the Visits page shows an error.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('page_views', function (Blueprint $table) {
            $table->id();
            $table->string('path');
            // The site they came from, "direct" when there was none, or null when they were already on ours.
            $table->string('source', 100)->nullable();
            $table->string('country', 2)->nullable();
            // A code for one browser on one day. No IP address is stored.
            $table->string('visitor_id', 32)->index();
            $table->string('visitor', 10);
            $table->timestampTz('created_at')->useCurrent();

            $table->index(['visitor', 'created_at']);
            $table->index('created_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('page_views');
    }
};
