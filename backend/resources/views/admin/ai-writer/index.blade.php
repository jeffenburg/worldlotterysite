@extends('admin.layout')

@section('title', 'Write with AI')

@section('content')
    @if (! $configured)
        <div class="card ai-setup">
            <h2>Not set up yet</h2>
            <p>The AI writer needs an API key from the Claude Console. Add it to the server as the <code>ANTHROPIC_API_KEY</code> setting, then reload this page.</p>
        </div>
    @endif

    <form method="POST" action="{{ route('admin.ai-writer.store') }}" class="ai-writer" id="ai-writer-form">
        @csrf

        <div class="card">
            <h2><span class="ai-step">1</span> Pick an idea</h2>
            <p class="muted">These come from today's jackpots and results.</p>
            <div class="ai-ideas">
                @foreach ($ideas as $idea)
                    <label class="ai-idea">
                        <input type="radio" name="idea" value="{{ $idea['key'] }}" @checked(old('idea') === $idea['key'])>
                        <span>
                            <strong>{{ $idea['label'] }}</strong>
                            <span class="muted">{{ $idea['detail'] }}</span>
                        </span>
                    </label>
                @endforeach
            </div>

            <div class="ai-or"><span>or</span></div>

            <h2><span class="ai-step">2</span> Write your own idea</h2>
            <p class="muted">Describe the article in your own words. This replaces any idea picked above.</p>
            <textarea name="theme" id="ai-theme" rows="4" maxlength="2000" placeholder="For example: “A beginner’s guide to the EuroMillions Superdraw”, or “Why the Powerball jackpot keeps growing this month”">{{ old('theme') }}</textarea>
        </div>

        <div class="ai-submit">
            <button type="submit" class="btn btn-primary btn-lg" id="ai-submit" @disabled(! $configured)>✨ Write my draft</button>
            <p class="muted" id="ai-wait">It takes about a minute. The article is saved as a draft: nothing goes on the site until you publish it.</p>
        </div>
    </form>

    <div class="card ai-help">
        <h2>How it works</h2>
        <ol>
            <li>The AI reads our live data: every current jackpot, the last two weeks of results and the coming draws.</li>
            <li>It writes an article in the site's style, with links to our pages and a Play button.</li>
            <li>You land on the draft, with a yellow box listing any facts that didn't come from our data, so you can check them.</li>
            <li>Read it, change anything you like, then tick <strong>Published</strong> and press Save.</li>
        </ol>
        <p class="muted">Each draft costs roughly 10 to 20 cents of AI usage. Don't like one? Delete it and try again with different wording.</p>
    </div>
@endsection

@push('scripts')
<script>
    (function () {
        var form = document.getElementById('ai-writer-form');
        var theme = document.getElementById('ai-theme');
        var radios = form.querySelectorAll('input[name="idea"]');
        // Typing your own idea clears the picked one, and picking one clears the box, so it's clear which is used.
        theme.addEventListener('input', function () {
            if (theme.value.trim()) radios.forEach(function (r) { r.checked = false; });
        });
        radios.forEach(function (r) {
            r.addEventListener('change', function () { theme.value = ''; });
        });
        form.addEventListener('submit', function () {
            var button = document.getElementById('ai-submit');
            button.disabled = true;
            button.textContent = 'Writing your article…';
            document.getElementById('ai-wait').textContent = 'Please keep this page open. It usually takes about a minute.';
        });
    })();
</script>
@endpush
