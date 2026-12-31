@extends('admin.layout')

@section('title', 'Visits')

@section('content')
    @php
        $link = fn (array $change) => route('admin.visits.index', array_filter([
            'period' => $period, 'everything' => $everything ? 1 : null, ...$change,
        ]));
        $rate = fn (int $clicks, int $visits) => $visits ? number_format($clicks / $visits * 100, 1).'%' : '—';
        $label = strtolower(\App\Services\PeriodStats::PERIODS[$period]['label']);
    @endphp

    <div class="stats">
        @foreach ($stats as $name => $totals)
            <div class="stat">
                <div class="label">{{ $name }}</div>
                <div class="value">{{ number_format($totals['person']) }}</div>
                <div class="muted">visits by people, {{ number_format($totals['pages']) }} pages · {{ number_format($totals['unsure']) }} unsure · {{ number_format($totals['crawler']) }} by crawlers</div>
            </div>
        @endforeach
    </div>

    @include('admin.partials.ignore-me')

    @include('admin.partials.bar-chart', ['title' => $everything ? 'All visits' : 'Visits by people', 'bars' => $visitBars])
    @include('admin.partials.bar-chart', ['title' => $everything ? 'All clicks to theLotter' : 'Clicks to theLotter by people', 'bars' => $clickBars, 'options' => false])

    <div class="card chart-notes">
        <details>
            <summary>How visits are counted</summary>
            <p class="muted">
                A visit is one person on one day, however many pages they open. Counting began on {{ $first->format('j F Y') }}, and the tables below compare visits and clicks from then on.
                <strong>People</strong> moved the mouse, scrolled, tapped or typed.
                <strong>Crawlers</strong> name themselves as one, or opened more than {{ \App\Services\VisitRecorder::MAX_PER_HOUR }} pages within an hour, or came in a batch: {{ \App\Services\VisitRecorder::BATCH }} or more visitors from one country within an hour who each opened a different page directly. Many never show up here at all, because they don't run the page's scripts.
                <strong>Unsure:</strong> everything else, such as someone who left without doing anything. Ad blockers can hide some visits. Days are in UTC.
            </p>
        </details>
    </div>

    <div class="table-wrap visit-table">
        <h2>Countries <span class="muted">(people, {{ $label }})</span></h2>
        <table>
            <thead><tr><th>Country</th><th>Visits</th><th>Pages</th><th>Clicks</th><th>Per visit</th></tr></thead>
            <tbody>
            @forelse ($countries as $row)
                <tr>
                    <td>@include('admin.partials.country', ['code' => $row['code']])</td>
                    <td>{{ number_format($row['visits']) }}</td>
                    <td>{{ number_format($row['pages']) }}</td>
                    <td>{{ number_format($row['clicks']) }}</td>
                    <td>{{ $rate($row['clicks'], $row['visits']) }}</td>
                </tr>
            @empty
                <tr><td colspan="5" class="empty">No visits by people yet.</td></tr>
            @endforelse
            </tbody>
        </table>
    </div>

    <div class="grid-2">
        <div class="table-wrap visit-table">
            <h2>Pages <span class="muted">(people, {{ $label }})</span></h2>
            <table>
                <thead><tr><th>Page</th><th>Visits</th><th>Clicks</th><th>Per visit</th></tr></thead>
                <tbody>
                @forelse ($pages as $row)
                    <tr>
                        <td><a href="https://www.worldlotterysite.com{{ $row['path'] }}" target="_blank" rel="noopener">{{ $row['path'] }}</a></td>
                        <td>{{ number_format($row['visits']) }}</td>
                        <td>{{ number_format($row['clicks']) }}</td>
                        <td>{{ $rate($row['clicks'], $row['visits']) }}</td>
                    </tr>
                @empty
                    <tr><td colspan="4" class="empty">No visits by people yet.</td></tr>
                @endforelse
                </tbody>
            </table>
        </div>
        <div class="table-wrap visit-table">
            <h2>Where they came from <span class="muted">(people, {{ $label }})</span></h2>
            <table>
                <thead><tr><th>Site</th><th>Visits</th></tr></thead>
                <tbody>
                @forelse ($sources as $source => $visits)
                    <tr>
                        <td>{{ $source === 'direct' ? 'Direct, or not known' : $source }}</td>
                        <td>{{ number_format($visits) }}</td>
                    </tr>
                @empty
                    <tr><td colspan="2" class="empty">No visits by people yet.</td></tr>
                @endforelse
                </tbody>
            </table>
        </div>
    </div>
@endsection
