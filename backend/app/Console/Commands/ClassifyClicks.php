<?php

namespace App\Console\Commands;

use App\Services\ClickClassifier;
use Illuminate\Console\Command;

class ClassifyClicks extends Command
{
    protected $signature = 'clicks:classify';

    protected $description = 'Decide again, for every stored click, whether it came from a person or a crawler';

    public function handle(ClickClassifier $classifier): int
    {
        foreach ($classifier->classifyAll() as $visitor => $clicks) {
            $this->line("{$visitor}: {$clicks}");
        }

        return self::SUCCESS;
    }
}
