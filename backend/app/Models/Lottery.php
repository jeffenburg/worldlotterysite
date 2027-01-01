<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Lottery extends Model
{
    protected $fillable = [
        'name',
        'slug',
        'country',
        'description',
        'jackpot',
        'jackpot_currency',
        'jackpot_usd',
        'next_draw_at',
        'active',
        'thelotter_name',
        'thelotter_slug',
        'thelotter_id',
        'main_numbers_count',
        'bonus_numbers_count',
    ];

    protected $casts = [
        'jackpot' => 'decimal:2',
        'jackpot_usd' => 'decimal:2',
        'next_draw_at' => 'datetime',
        'active' => 'boolean',
        'main_numbers_count' => 'integer',
        'bonus_numbers_count' => 'integer',
    ];

    // What to multiply a scraped jackpot by to get the whole prize: the number of months when theLotter gave the
    // monthly amount of a prize paid by the month (see config/lotteries.php), otherwise 1.
    public function jackpotMultiplier(int|float|string|null $jackpot): int
    {
        // The smallest total is in the millions and the largest monthly amount in the tens of thousands.
        return $jackpot < 1_000_000 ? config("lotteries.top_prize_months.{$this->slug}", 1) : 1;
    }

    // Newest first. draw_time only differs for lotteries drawn more than once a day.
    public function draws()
    {
        return $this->hasMany(LotteryDraw::class)->orderByDesc('draw_date')->orderByDesc('draw_time');
    }

    // Most recent draw for this lottery, loaded efficiently as a single relation.
    public function latestDraw()
    {
        return $this->hasOne(LotteryDraw::class)->latestOfMany(['draw_date', 'draw_time']);
    }
}