<?php

namespace App\Console\Commands;

use App\Models\Page;
use App\Services\ContentCleaner;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class AddPagesFromContent extends Command
{
    protected $signature = 'pages:add-from-content
        {slugs?* : Pages to add, as listed in publish-meta.json}
        {--type= : Add every listed page of this type instead (guide, guide_es or lottery_es)}
        {--publish : Add them published rather than as drafts}
        {--dry-run : Show what would be added without saving anything}
        {--path= : Folder holding publish-meta.json (default: the repo\'s content folder)}';

    protected $description = 'Add guides and Spanish lottery texts from content/publish-meta.json, as drafts unless told to publish. Pages that already exist are left alone.';

    public function handle(ContentCleaner $cleaner): int
    {
        // content/ sits beside backend/ in the repo and isn't in the Docker image, so run this from a checkout.
        $folder = rtrim($this->option('path') ?: base_path('../content'), '/\\');

        if (! is_file("{$folder}/publish-meta.json")) {
            $this->error("No publish-meta.json in {$folder}.");

            return self::FAILURE;
        }

        $entries = json_decode(file_get_contents("{$folder}/publish-meta.json"), true, flags: JSON_THROW_ON_ERROR)['pages'] ?? [];

        $types = [Page::TYPE_GUIDE, Page::TYPE_GUIDE_ES, Page::TYPE_LOTTERY_ES];
        $type = $this->option('type');
        $slugs = $type === null
            ? array_unique($this->argument('slugs'))
            : array_keys(array_filter($entries, fn (array $entry) => ($entry['page_type'] ?? null) === $type));

        if ($slugs === [] || ($type !== null && ($this->argument('slugs') !== [] || ! in_array($type, $types, true)))) {
            $this->error('Name the pages to add, or use --type with one of: '.implode(', ', $types).'.');

            return self::FAILURE;
        }

        // Check everything before saving anything, so a mistake can't leave the job half done.
        $pages = [];
        foreach ($slugs as $slug) {
            $entry = $entries[$slug] ?? null;
            if (! in_array($entry['page_type'] ?? null, $types, true)) {
                $this->error("{$slug} isn't listed as a guide or Spanish lottery text in publish-meta.json.");

                return self::FAILURE;
            }
            if (! is_file("{$folder}/{$entry['file']}")) {
                $this->error("Missing content file: {$entry['file']}");

                return self::FAILURE;
            }
            $pages[$slug] = [
                'title' => $entry['title'],
                'page_type' => $entry['page_type'],
                'excerpt' => $entry['excerpt'],
                'content' => $cleaner->clean(file_get_contents("{$folder}/{$entry['file']}")),
                'meta_title' => $entry['meta_title'],
                'meta_description' => $entry['meta_description'],
                'active' => (bool) $this->option('publish'),
            ];
        }

        $rows = [];
        DB::transaction(function () use ($pages, &$rows) {
            foreach ($pages as $slug => $page) {
                $exists = Page::where('slug', $slug)->exists();
                $rows[] = [$slug, $page['page_type'], $exists ? 'exists, left alone' : ($page['active'] ? 'add, published' : 'add, unpublished')];

                if (! $exists && ! $this->option('dry-run')) {
                    Page::create([...$page, 'slug' => $slug]);
                }
            }
        });

        $this->table(['Page', 'Type', 'Action'], $rows);
        $this->info($this->option('dry-run') ? 'Dry run: nothing was saved.' : 'Done.');

        return self::SUCCESS;
    }
}
