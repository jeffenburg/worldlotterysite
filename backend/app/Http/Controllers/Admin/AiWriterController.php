<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\AiNewsWriter;
use App\Services\AiWriterException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;

// "Write with AI": pick a ready-made idea or type a theme, and get an unpublished draft post.
class AiWriterController extends Controller
{
    public function index(AiNewsWriter $writer): View
    {
        return view('admin.ai-writer.index', [
            'configured' => $writer->isConfigured(),
            'ideas' => $writer->ideas(),
        ]);
    }

    public function store(Request $request, AiNewsWriter $writer): RedirectResponse
    {
        $data = $request->validate([
            'idea' => ['nullable', 'string', 'max:200'],
            'theme' => ['nullable', 'string', 'max:2000'],
        ]);

        $theme = trim($data['theme'] ?? '');
        $idea = collect($writer->ideas())->firstWhere('key', $data['idea'] ?? null);
        $brief = $theme !== '' ? $theme : ($idea['brief'] ?? null);

        if (! $brief) {
            return back()->withInput()->with('error', 'Pick one of the ideas, or type your own idea in the box.');
        }

        // Writing takes up to a couple of minutes.
        set_time_limit(300);

        try {
            ['post' => $post, 'facts_to_check' => $checks] = $writer->draft($brief);
        } catch (AiWriterException $e) {
            return back()->withInput()->with('error', $e->getMessage());
        }

        return redirect()->route('admin.posts.edit', $post)
            ->with('success', 'Your draft is ready. It is NOT on the site yet: read it through, make any changes, then tick "Published" and press Save.')
            ->with('ai_checks', $checks);
    }
}
