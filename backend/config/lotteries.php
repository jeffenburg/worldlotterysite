<?php

return [
    // Lotteries drawn more than once a day: our slug => the time zone they're drawn in.
    // Every draw of these is stored, with its local time. Every other lottery has one draw per date.
    'several_draws_a_day' => [
        'italy-millionday' => 'Europe/Rome',
        'mexico-chispazo' => 'America/Mexico_City',
    ],

    // Lotteries that sometimes hold a second draw on the same ticket: our slugs. The jackpot moves to it when
    // nobody wins the first draw. It's stored as a draw of its own, with the draw_time LotteryDraw::SECOND.
    'second_draws' => ['romania-loto-649', 'romania-joker'],

    // Lotteries whose top prize is paid by the month: our slug => how many months. TheLotter gives the monthly
    // amount for some draws (20,000) and the total for others (7,200,000). We always store the total.
    'top_prize_months' => [
        'eurodreams' => 360,
    ],
];
