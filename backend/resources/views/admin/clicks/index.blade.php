@extends('admin.layout')

@section('title', 'Link clicks')

@section('content')
    @php
        $link = fn (array $change) => route('admin.clicks.index', array_filter([
            'period' => $period, 'everything' => $everything ? 1 : null, 'visitor' => $visitor, 'q' => $search, ...$change,
        ]));
        $periods = \App\Services\PeriodStats::PERIODS;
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

    @include('admin.partials.bar-chart', ['title' => $everything ? 'All clicks' : 'Clicks by people'])

    <div class="card chart-notes">
        <details>
            <summary>How people and crawlers are told apart</summary>
            <p class="muted">
                <strong>People:</strong> the browser reported a click or tap. Clicks from before this was recorded, and from older browsers, count when they came from one of our pages.
                <strong>Crawlers:</strong> they name themselves as one, or one address made more than {{ \App\Services\ClickClassifier::MAX_PER_HOUR }} clicks within an hour.
                <strong>Unsure:</strong> everything else. A crawler that imitates a person well enough still counts as one, so treat the figures as a close estimate. Days are in UTC.
            </p>
        </details>
    </div>

    <div class="grid-2 chart-tops">
        <div class="card">
            <h2>Top links <span class="muted">(people, {{ strtolower($periods[$period]['label']) }})</span></h2>
            @forelse ($topSlugs as $name => $count)
                <div class="chart-top"><span class="mono">{{ $name }}</span><span>{{ number_format($count) }}</span></div>
            @empty
                <p class="muted">No clicks by people in this period.</p>
            @endforelse
        </div>
        <div class="card">
            <h2>Top countries <span class="muted">(people, {{ strtolower($periods[$period]['label']) }})</span></h2>
            @forelse ($topCountries as $code => $count)
                <div class="chart-top"><span>@include('admin.partials.country', ['code' => $code])</span><span>{{ number_format($count) }}</span></div>
            @empty
                <p class="muted">No clicks by people in this period.</p>
            @endforelse
        </div>
    </div>

    <div class="toolbar">
        <form method="GET" action="{{ route('admin.clicks.index') }}">
            <input type="hidden" name="period" value="{{ $period }}">
            @if ($everything)
                <input type="hidden" name="everything" value="1">
            @endif
            <select name="visitor" aria-label="Who clicked">
                @foreach (\App\Models\LinkClick::VISITORS as $key => $name)
                    <option value="{{ $key }}" @selected($visitor === $key)>{{ $name }}</option>
                @endforeach
                <option value="all" @selected($visitor === 'all')>Everyone</option>
            </select>
            <input type="text" name="q" value="{{ $search }}" placeholder="Search slug, placement, country…">
            <button type="submit" class="btn">Search</button>
            @if ($search || $visitor !== 'person')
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
                <th>Browser</th>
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
                    <td>
                        @if ($click->country)
                            @include('admin.partials.country', ['code' => $click->country, 'text' => collect([$click->city, $click->region, $click->country])->filter()->implode(', ')])
                        @else
                            —
                        @endif
                    </td>
                    <td class="mono muted">{{ $click->ip ?? '—' }}</td>
                    <td class="muted" style="max-width: 320px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="{{ $click->user_agent }}">{{ \App\Services\BrowserName::readable($click->user_agent) }}</td>
                    <td class="muted" style="max-width: 200px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="{{ $click->referer }}">{{ $click->shortReferer() ?? '—' }}</td>
                </tr>
            @empty
                <tr><td colspan="8" class="empty">No clicks to show.</td></tr>
            @endforelse
            </tbody>
        </table>
    </div>

    <div class="pagination-wrap">{{ $clicks->links() }}</div>
@endsection
