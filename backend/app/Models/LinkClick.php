<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class LinkClick extends Model
{
    public const PERSON = 'person';

    public const UNSURE = 'unsure';

    public const CRAWLER = 'crawler';

    // Who clicked, as decided by App\Services\ClickClassifier.
    public const VISITORS = [self::PERSON => 'People', self::UNSURE => 'Unsure', self::CRAWLER => 'Crawlers'];

    public $timestamps = false;

    protected $fillable = [
        'slug',
        'placement',
        'target_url',
        'ip',
        'country',
        'region',
        'city',
        'user_agent',
        'referer',
        'gesture',
        'visitor',
    ];

    protected $casts = [
        'created_at' => 'datetime',
    ];
}
