<?php

return [
    // Lotteries drawn more than once a day: our slug => the time zone they're drawn in.
    // Every draw of these is stored, with its local time. Every other lottery has one draw per date.
    'several_draws_a_day' => [
        'italy-millionday' => 'Europe/Rome',
        'mexico-chispazo' => 'America/Mexico_City',
    ],
];
