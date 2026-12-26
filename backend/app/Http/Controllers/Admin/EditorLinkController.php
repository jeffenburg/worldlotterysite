<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Lottery;
use App\Models\Page;
use App\Models\Post;
use Illuminate\Http\JsonResponse;

/**
 * Ready-made links for the editor's link dialog ("Link list" dropdown in TinyMCE).
 *
 * Play links go through the site's /go/{thelotter_slug}/{placement} redirect, which sends the
 * visitor to theLotter with the affiliate ID and records the click (placement "article").
 */
class EditorLinkController extends Controller
{
    public const PLACEMENT = 'article';

    public function __invoke(): JsonResponse
    {
        $lotteries = Lottery::query()
            ->where('active', true)
            ->orderBy('name')
            ->get(['name', 'slug', 'thelotter_slug']);

        $play = $lotteries
            ->filter(fn (Lottery $l) => filled($l->thelotter_slug))
            ->map(fn (Lottery $l) => ['title' => "Play {$l->name}", 'value' => self::playUrl($l->thelotter_slug)])
            ->values()
            ->prepend(['title' => 'theLotter homepage', 'value' => self::playUrl('home')]);

        $lotteryPages = $lotteries
            ->map(fn (Lottery $l) => ['title' => $l->name, 'value' => "/lotteries/{$l->slug}"])
            ->values();

        $guides = Page::query()
            ->where('active', true)
            ->whereIn('page_type', [Page::TYPE_GUIDE, Page::TYPE_GUIDE_ES])
            ->orderBy('title')
            ->get(['title', 'slug', 'page_type'])
            ->map(fn (Page $p) => ['title' => $p->title, 'value' => ($p->page_type === Page::TYPE_GUIDE_ES ? '/es/guias/' : '/pages/').$p->slug]);

        $news = Post::query()
            ->where('active', true)
            ->orderByDesc('published_at')
            ->limit(50)
            ->get(['title', 'slug'])
            ->map(fn (Post $p) => ['title' => $p->title, 'value' => "/news/{$p->slug}"]);

        $groups = [
            ['title' => 'Play now (theLotter, tracked)', 'menu' => $play->all()],
            ['title' => 'Lottery pages on our site', 'menu' => $lotteryPages->all()],
            ['title' => 'Guides', 'menu' => $guides->all()],
            ['title' => 'News', 'menu' => $news->all()],
        ];

        // TinyMCE shows an empty submenu as a dead entry, so leave out empty groups.
        return response()->json(array_values(array_filter($groups, fn (array $g) => $g['menu'] !== [])));
    }

    public static function playUrl(string $thelotterSlug): string
    {
        return '/go/'.$thelotterSlug.'/'.self::PLACEMENT;
    }
}
