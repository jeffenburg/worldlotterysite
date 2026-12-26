{{--
    Bars over time with a table of the same figures. Needs $title, $bars (from PeriodStats), $period, $everything and
    $link, which makes this page's address with some of its options changed. The buttons are left out with $options = false.
--}}
@php
    $periods = \App\Services\PeriodStats::PERIODS;
    $series = $everything ? \App\Models\LinkClick::VISITORS : ['person' => 'People'];
    $barTotals = array_map(fn ($bar) => array_sum(array_intersect_key($bar, $series)), $bars);
    $scale = \App\Services\PeriodStats::scale(max($barTotals));
    $top = end($scale);
    // Enough labels to read the dates by, without them running into each other.
    $labelEvery = (int) ceil(count($bars) / 8);
@endphp

<div class="card chart">
    <div class="chart-head">
        <h2>{{ $title }} per {{ $periods[$period]['bar'] }}: {{ number_format(array_sum($barTotals)) }}</h2>
        @if ($options ?? true)
        <div class="chart-options">
            <a href="{{ $link(['everything' => $everything ? null : 1]) }}" class="btn btn-sm">{{ $everything ? 'People only' : 'Show unsure and crawlers' }}</a>
            <nav aria-label="Period">
                @foreach ($periods as $key => $option)
                    <a href="{{ $link(['period' => $key]) }}" @class(['btn', 'btn-sm', 'btn-primary' => $key === $period]) @if ($key === $period) aria-current="true" @endif>{{ $option['label'] }}</a>
                @endforeach
            </nav>
        </div>
        @endif
    </div>

    @if ($everything)
        <div class="chart-legend">
            @foreach ($series as $key => $name)
                <span><i class="chart-{{ $key }}"></i>{{ $name }}</span>
            @endforeach
        </div>
    @endif

    <div class="chart-plot">
        @foreach ($scale as $value)
            <div class="chart-line" style="bottom: {{ $value / $top * 100 }}%"><span>{{ number_format($value) }}</span></div>
        @endforeach
        <div class="chart-bars">
            @foreach ($bars as $i => $bar)
                <div @class(['chart-slot', 'chart-slot-right' => $i >= count($bars) / 2]) tabindex="0" aria-label="{{ $bar['title'] }}: {{ collect($series)->map(fn ($name, $key) => $name.' '.$bar[$key])->implode(', ') }}">
                    <div class="chart-bar">
                        @foreach (array_reverse($series) as $key => $name)
                            @if ($bar[$key])
                                <div class="chart-{{ $key }}" style="height: {{ $bar[$key] / $top * 100 }}%"></div>
                            @endif
                        @endforeach
                    </div>
                    @if ($i % $labelEvery === 0)
                        <span class="chart-date">{{ $bar['label'] }}</span>
                    @endif
                    <div class="chart-tip" aria-hidden="true">
                        <strong>{{ $bar['title'] }}</strong>
                        @foreach ($series as $key => $name)
                            <div><i class="chart-{{ $key }}"></i>{{ $name }} <b>{{ number_format($bar[$key]) }}</b></div>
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
</div>
