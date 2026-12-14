<?php

use Illuminate\Support\Facades\Schedule;

Schedule::command('lotteries:jackpots')
    ->everyFifteenMinutes();

Schedule::command('lotteries:results')
    ->everyFifteenMinutes();
// After the scrapes: a news post for each big jackpot that's just been won (see config/news.php).
Schedule::command('news:jackpot-wins')
    ->hourlyAt(20);
