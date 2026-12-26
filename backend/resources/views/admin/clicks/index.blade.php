@extends('admin.layout')

@section('title', 'Link clicks')

@section('content')
    @php
        $link = fn (array $change) => route('admin.clicks.index', array_filter([
            'period' => $period, 'everything' => $everything ? 1 : null, 'visitor' => $visitor, 'q' => $search, ...$change,
        ]));
        $series = $everything ? \App\Models\LinkClick::VISITORS : ['person' => 'People'];
        $barTotals = array_map(fn ($bar) => array_sum(array_intersect_key($bar, $series)), $bars);
        $scale = \App\Services\ClickStats::scale(max($barTotals));
        $top = end($scale);
        // Enough labels to read the dates by, without them running into each other.
        $labelEvery = (int) ceil(count($bars) / 8);
        $periods = \App\Services\ClickStats::PERIODS;
    @endphp

    <div class="stats">
        @foreach ($stats as $label => $totals)
            <div class="stat">
                <div class="label">{{ $label }}</div>
                <div class="value">{{ number_format($totals['person']) }}</div>
                <div class="muted">by people · {{ number_format($totals['unsure']) }} unsure · {{ number_format($totals['crawler']) }} by crawlers</div>
            </div>
        @endforeach
    </div>

    <div class="card click-chart">
        <div class="click-chart-head">
            <h2>{{ $everything ? 'All clicks' : 'Clicks by people' }} per {{ $periods[$period]['bar'] }}: {{ number_format(array_sum($barTotals)) }}</h2>
            <div class="click-chart-options">
                <a href="{{ $link(['everything' => $everything ? null : 1]) }}" class="btn btn-sm">{{ $everything ? 'People only' : 'Show unsure and crawlers' }}</a>
                <nav aria-label="Period">
                    @foreach ($periods as $key => $option)
                        <a href="{{ $link(['period' => $key]) }}" @class(['btn', 'btn-sm', 'btn-primary' => $key === $period]) @if ($key === $period) aria-current="true" @endif>{{ $option['label'] }}</a>
                    @endforeach
                </nav>
            </div>
        </div>

        @if ($everything)
            <div class="click-legend">
                @foreach ($series as $key => $name)
                    <span><i class="click-{{ $key }}"></i>{{ $name }}</span>
                @endforeach
            </div>
        @endif

        <div class="click-plot">
            @foreach ($scale as $value)
                <div class="click-line" style="bottom: {{ $value / $top * 100 }}%"><span>{{ number_format($value) }}</span></div>
            @endforeach
            <div class="click-bars">
                @foreach ($bars as $i => $bar)
                    <div @class(['click-slot', 'click-slot-right' => $i >= count($bars) / 2]) tabindex="0" aria-label="{{ $bar['title'] }}: {{ collect($series)->map(fn ($name, $key) => $name.' '.$bar[$key])->implode(', ') }}">
                        <div class="click-bar">
                            @foreach (array_reverse($series) as $key => $name)
                                @if ($bar[$key])
                                    <div class="click-{{ $key }}" style="height: {{ $bar[$key] / $top * 100 }}%"></div>
                                @endif
                            @endforeach
                        </div>
                        @if ($i % $labelEvery === 0)
                            <span class="click-date">{{ $bar['label'] }}</span>
                        @endif
                        <div class="click-tip" aria-hidden="true">
                            <strong>{{ $bar['title'] }}</strong>
                            @foreach ($series as $key => $name)
                                <div><i class="click-{{ $key }}"></i>{{ $name }} <b>{{ number_format($bar[$key]) }}</b></div>
                            @endforeach
                        </div>
                    </div>
                @endforeach
            </div>
        </div>

        <details>
            <summary>Show as a table</summary>
            <table>
                <thead><tr><th>{{ ucfirst($periods[$period]['bar']) }}</th><th>People</th><th>Unsure</th><th>Crawlers</th></tr></thead>
                <tbody>
                @foreach (array_reverse($bars) as $bar)
                    <tr><td>{{ $bar['title'] }}</td><td>{{ number_format($bar['person']) }}</td><td>{{ number_format($bar['unsure']) }}</td><td>{{ number_format($bar['crawler']) }}</td></tr>
                @endforeach
                </tbody>
            </table>
        </details>
        <details>
            <summary>How people and crawlers are told apart</summary>
            <p class="muted">
                <strong>People:</strong> the browser reported a click or tap. Clicks from before this was recorded, and from older browsers, count when they came from one of our pages.
                <strong>Crawlers:</strong> they name themselves as one, or one address made more than {{ \App\Services\ClickClassifier::MAX_PER_HOUR }} clicks within an hour.
                <strong>Unsure:</strong> everything else. A crawler that imitates a person well enough still counts as one, so treat the figures as a close estimate. Days are in UTC.
            </p>
        </details>
    </div>

    <div class="grid-2 click-tops">
        @foreach (['Top links' => $topSlugs, 'Top countries' => $topCountries] as $title => $rows)
            <div class="card">
                <h2>{{ $title }} <span class="muted">(people, {{ strtolower($periods[$period]['label']) }})</span></h2>
                @forelse ($rows as $name => $count)
                    <div class="click-top"><span class="mono">{{ $name }}</span><span>{{ number_format($count) }}</span></div>
                @empty
                    <p class="muted">No clicks by people in this period.</p>
                @endforelse
            </div>
        @endforeach
    </div>

    <div class="toolbar">
        <form method="GET" action="{{ route('admin.clicks.index') }}">
            <input type="hidden" name="period" value="{{ $period }}">
            @if ($everything)
                <input type="hidden" name="everything" value="1">
            @endif
            <select name="visitor" aria-label="Who clicked">
                <option value="">Everyone</option>
                @foreach (\App\Models\LinkClick::VISITORS as $key => $name)
                    <option value="{{ $key }}" @selected($visitor === $key)>{{ $name }}</option>
                @endforeach
            </select>
            <input type="text" name="q" value="{{ $search }}" placeholder="Search slug, placement, country…">
            <button type="submit" class="btn">Search</button>
            @if ($search || $visitor)
                <a href="{{ $link(['visitor' => null, 'q' => null]) }}" class="btn">Clear</a>
            @endif
        </form>
        <span class="muted">{{ number_format($clicks->total()) }} matching</span>
    </div>

    <div class="table-wrap">
        <table>
            <thead>
            <tr>
                <th>When</th>
                <th>Who</th>
                <th>Link</th>
                <th>Placement</th>
                <th>Location</th>
                <th>IP</th>
                <th>User agent</th>
                <th>Referer</th>
            </tr>
            </thead>
            <tbody>
            @forelse ($clicks as $click)
                <tr>
                    <td class="muted" style="white-space: nowrap;" title="{{ $click->created_at }}">{{ $click->created_at->format('Y-m-d H:i:s') }}</td>
                    <td><span @class(['badge', $click->visitor === 'person' ? 'badge-on' : 'badge-off'])>{{ ['person' => 'Person', 'unsure' => 'Unsure', 'crawler' => 'Crawler'][$click->visitor] }}</span></td>
                    <td><a href="{{ $click->target_url }}" target="_blank" rel="noopener" class="mono">{{ $click->slug }}</a></td>
                    <td class="mono muted">{{ $click->placement ?? '—' }}</td>
                    <td>{{ collect([$click->city, $click->region, $click->country])->filter()->implode(', ') ?: '—' }}</td>
                    <td class="mono muted">{{ $click->ip ?? '—' }}</td>
                    <td class="muted" style="max-width: 320px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="{{ $click->user_agent }}">{{ $click->user_agent ?? '—' }}</td>
                    <td class="muted" style="max-width: 200px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="{{ $click->referer }}">{{ $click->referer ?? '—' }}</td>
                </tr>
            @empty
                <tr><td colspan="8" class="empty">No clicks to show.</td></tr>
            @endforelse
            </tbody>
        </table>
    </div>

    <div class="pagination-wrap">{{ $clicks->links() }}</div>
@endsection
