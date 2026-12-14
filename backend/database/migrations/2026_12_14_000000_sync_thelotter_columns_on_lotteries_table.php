<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * thelotter_slug, thelotter_id and jackpot_usd were added to the production database by hand
 * and never had a migration, so fresh databases (local setups, tests) were missing them.
 * Each column is only added where it doesn't exist, so on production this does nothing.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('lotteries', function (Blueprint $table) {
            if (! Schema::hasColumn('lotteries', 'thelotter_id')) {
                $table->integer('thelotter_id')->nullable();
            }
            if (! Schema::hasColumn('lotteries', 'jackpot_usd')) {
                $table->decimal('jackpot_usd', 15, 2)->nullable();
            }
            if (! Schema::hasColumn('lotteries', 'thelotter_slug')) {
                $table->string('thelotter_slug')->nullable();
            }
        });
    }

    public function down(): void
    {
        // Deliberately empty: production had these columns before this migration existed,
        // so rolling back must not drop them.
    }
};
