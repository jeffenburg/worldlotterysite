<?php

namespace App\Console\Commands;

use App\Models\Lottery;
use App\Models\Page;
use App\Services\ContentCleaner;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;

class AddLotteriesFromContent extends Command
{
    protected $signature = 'lotteries:add-from-content
        {--dry-run : Show what would be added without saving anything}
        {--replace-pages : Also replace written pages that already exist, after saving a copy of the old ones}
        {--path= : Folder holding publish-meta.json (default: the repo\'s content folder)}';

    protected $description = 'Add the lotteries listed in content/publish-meta.json, with their written pages. Leaves existing ones alone unless told to replace pages.';

    public function handle(ContentCleaner $cleaner): int
    {
        // content/ sits beside backend/ in the repo and isn't in the Docker image, so run this from a checkout.
        $folder = rtrim($this->option('path') ?: base_path('../content'), '/\\');

        if (! is_file("{$folder}/publish-meta.json")) {
            $this->error("No publish-meta.json in {$folder}.");

            return self::FAILURE;
        }

        $meta = json_decode(file_get_contents("{$folder}/publish-meta.json"), true, flags: JSON_THROW_ON_ERROR);
        $entries = array_filter($meta['pages'] ?? [], fn (array $page) => isset($page['lottery']));

        // Read every file before saving anything, so a missing one can't leave the job half done.
        $contents = [];
        foreach ($entries as $slug => $entry) {
            $file = "{$folder}/{$entry['file']}";
            if (! is_file($file)) {
                $this->error("Missing content file: {$entry['file']}");

                return self::FAILURE;
            }
            $contents[$slug] = $cleaner->clean(file_get_contents($file));
        }

        $existing = Page::whereIn('slug', array_keys($entries))->orderBy('slug')->get();
        $replace = (bool) $this->option('replace-pages');

        // Without a safe copy of the old pages, nothing is replaced.
        if ($replace && ! $this->option('dry-run') && $existing->isNotEmpty()) {
            $backup = storage_path('app/page-backups/'.now()->format('Y-m-d-His').'.json');
            File::ensureDirectoryExists(dirname($backup));
            if (File::put($backup, $existing->toJson(JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR)) === false) {
                $this->error("Couldn't save a copy of the old pages to {$backup}. Nothing was changed.");

                return self::FAILURE;
            }
            $this->info("Old pages saved to {$backup}");
        }

        $rows = [];
        DB::transaction(function () use ($entries, $contents, $replace, &$rows) {
            foreach ($entries as $slug => $entry) {
                $addLottery = ! Lottery::where('slug', $slug)->exists();
                $page = Page::where('slug', $slug)->first();
                $savePage = ! $page || $replace;
                $rows[] = [$slug, $addLottery ? 'add' : 'exists, left alone', ! $page ? 'add' : ($replace ? 'replace' : 'exists, left alone')];

                if ($this->option('dry-run')) {
                    continue;
                }

                if ($addLottery) {
                    // 0 means "not announced". It keeps lotteries without a jackpot at the end of the
                    // list, because Postgres puts empty values first when sorting from the highest.
                    Lottery::create([...$entry['lottery'], 'slug' => $slug, 'jackpot_usd' => 0, 'active' => true]);
                }

                if ($savePage) {
                    Page::updateOrCreate(['slug' => $slug], [
                        'title' => $entry['title'],
                        'page_type' => Page::TYPE_LOTTERY,
                        'excerpt' => $entry['excerpt'],
                        'content' => $contents[$slug],
                        'meta_title' => $entry['meta_title'],
                        'meta_description' => $entry['meta_description'],
                        'active' => true,
                    ]);
                }
            }
        });

        $this->table(['Lottery', 'Lottery row', 'Written page'], $rows);

        if ($this->option('dry-run') && $existing->isNotEmpty()) {
            $this->line('Pages that already exist:');
            $this->table(
                ['Page', 'Shown', 'Type', 'Last changed', 'Words', 'Starts with'],
                $existing->map(function (Page $page) {
                    $text = Str::squish(html_entity_decode(strip_tags(str_replace('<', ' <', (string) $page->content))));

                    return [$page->slug, $page->active ? 'yes' : 'no', $page->page_type, $page->updated_at?->toDateString(), count(preg_split('/\s+/', $text, -1, PREG_SPLIT_NO_EMPTY)), Str::limit($text, 60)];
                })->all(),
            );
        }

        $this->info($this->option('dry-run') ? 'Dry run: nothing was saved.' : 'Done.');

        return self::SUCCESS;
    }
}
