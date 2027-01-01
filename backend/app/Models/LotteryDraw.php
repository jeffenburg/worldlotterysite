<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class LotteryDraw extends Model
{
    // draw_time of a second draw held on the same ticket. It sorts after the first one, whose draw_time is ''.
    public const SECOND = '2';

    protected $fillable = [
        'lottery_id',
        'draw_date',
        'draw_time',
        'jackpot',
        'jackpot_currency',
        'source_url',
    ];

    protected $casts = [
        'jackpot' => 'decimal:2',
        'draw_date' => 'date',
    ];

    public function isSecond(): bool
    {
        return $this->draw_time === self::SECOND;
    }

    public function lottery()
    {
        return $this->belongsTo(Lottery::class);
    }

    public function numbers()
    {
        return $this->hasMany(LotteryDrawNumber::class)->orderBy('position');
    }
}