<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** One page opened on the public site. See App\Services\VisitRecorder. */
class PageView extends Model
{
    // Visits: one person on one day, because visitor_id changes daily.
    public const COUNT_VISITS = 'count(distinct visitor_id)';

    public $timestamps = false;

    protected $fillable = ['path', 'source', 'country', 'visitor_id', 'visitor', 'created_at'];

    protected $casts = [
        'created_at' => 'datetime',
    ];
}
