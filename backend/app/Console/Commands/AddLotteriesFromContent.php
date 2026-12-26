<?php

namespace App\Console\Commands;

use App\Models\Lottery;
use App\Models\Page;
use App\Services\ContentCleaner;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class AddLotteriesFromContent extends Command
{
    protected $signature = 'lotteries:add-from-content
        {--dry-run : Show what would be added without saving anything}
        {--path= : Folder holding publish-meta.json (default: the repo\'s content folder)}';

    protected $description = 'Add the lotteries listed in content/publish-meta.json, with their written pages. Never changes existing ones.';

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

        $rows = [];
        DB::transaction(function () use ($entries, $contents, &$rows) {
            foreach ($entries as $slug => $entry) {
                $addLottery = ! Lottery::where('slug', $slug)->exists();
                $addPage = ! Page::where('slug', $slug)->exists();
                $rows[] = [$slug, $addLottery ? 'add' : 'exists, left alone', $addPage ? 'add' : 'exists, left alone'];

                if ($this->option('dry-run')) {
                    continue;
                }

                if ($addLottery) {
                    // 0 means "not announced". It keeps lotteries without a jackpot at the end of the
                    // list, because Postgres puts empty values first when sorting from the highest.
                    Lottery::create([...$entry['lottery'], 'slug' => $slug, 'jackpot_usd' => 0, 'active' => true]);
                }

                if ($addPage) {
                    Page::create([
                        'title' => $entry['title'],
                        'slug' => $slug,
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
        $this->info($this->option('dry-run') ? 'Dry run: nothing was saved.' : 'Done.');

        return self::SUCCESS;
    }
}
