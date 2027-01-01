<?php

namespace App\Services;

use App\Models\Lottery;
use App\Models\LotteryDraw;
use App\Models\LotteryDrawNumber;
use Illuminate\Support\Facades\Http;
use RuntimeException;

class TheLotterScraper
{
    public function scrape(Lottery $lottery): array
    {
        if (!$lottery->thelotter_slug) {
            throw new RuntimeException('No TheLotter slug configured.');
        }

        $url = 'https://www.thelotter.com/lottery-results/'
            . trim($lottery->thelotter_slug, '/')
            . '/';

        $response = Http::withHeaders([
            'User-Agent' => 'Mozilla/5.0',
        ])->get($url);

        if (!$response->successful()) {
            throw new RuntimeException(
                'Failed to fetch page: HTTP ' . $response->status()
            );
        }

        $html = $response->body();

        /*
         * TheLotter embeds the result data as JSON in the page.
         */
        if (!preg_match(
            '/window\.TLE\["__LOTTERY-RESULT-DETAILS_STATE__"\]\s*=\s*(\{.*?\})<\/script>/s',
            $html,
            $match
        )) {
            throw new RuntimeException('Could not find TheLotter result data.');
        }

        $state = json_decode($match[1], true);

        if (!$state) {
            throw new RuntimeException('Could not decode TheLotter result data.');
        }

        $viewModel = $state['lotteryResultDetailsViewModel'] ?? null;

        $lotteryInfo =
            $viewModel['lotteryInfoViewModel']['lotteryInformation'] ?? null;

        $draw =
            $viewModel['drawResultViewModel']
            ['drawResult'] ?? null;

        if (!$draw) {
            throw new RuntimeException('Could not find draw result.');
        }

        if (!empty($draw['lotteryRef'])) {
            $lottery->update([
                'thelotter_id' => $draw['lotteryRef'],
            ]);
        }

        /*
         * Currency
         */
        $currencySign =
            $viewModel['cardViewModel']
            ['lottery']
            ['jackpot']
            ['sign'] ?? null;

        $currency = match ($currencySign) {
            '€' => 'EUR',
            '$' => 'USD',
            '£' => 'GBP',
            default => null,
        };

        if ($timeZone = config("lotteries.several_draws_a_day.{$lottery->slug}")) {
            return $this->saveMissingDraws($lottery, $viewModel['drawsInfo']['draws'] ?? [], $timeZone, $lotteryInfo, $currency, $url);
        }

        /*
         * Jackpot for this draw
         */
        $jackpot = null;

        $activeDrawId =
            $viewModel['drawResultViewModel']['activeDrawId']
            ?? null;

        $draws =
            $viewModel['drawsInfo']['draws']
            ?? [];

        foreach ($draws as $drawInfo) {
            if (
                $activeDrawId !== null
                && isset($drawInfo['id'])
                && (int) $drawInfo['id'] === (int) $activeDrawId
            ) {
                $jackpot = $drawInfo['localJackpot'] ?? null;
                break;
            }
        }

        $saved = $this->saveDraw($lottery, $draw, $lotteryInfo, $jackpot, $currency, $url);

        if (in_array($lottery->slug, config('lotteries.second_draws'), true) && !empty($draw['drawGameResultsInfo'][1]['winningNumbersRegular'])) {
            $this->saveDraw($lottery, $draw, $lotteryInfo, $this->secondDrawJackpot($draw, $jackpot), $currency, $url, second: true);
        }

        return $saved;
    }

    /**
     * For lotteries drawn more than once a day. TheLotter's page opens on one draw, which can be the next one
     * while the one just held already has numbers, so each draw we don't have yet is fetched by its id.
     * This also fills gaps back to our oldest draw, a few per run: the newest first, then some of the rest
     * at random, so draws that never get numbers can't hold up the others.
     */
    private function saveMissingDraws(
        Lottery $lottery,
        array $draws,
        string $timeZone,
        ?array $lotteryInfo,
        ?string $currency,
        string $url
    ): array {
        $stored = $lottery->draws()->has('numbers')->get();
        $have = $stored->map(fn (LotteryDraw $d) => $d->draw_date->format('Y-m-d').' '.$d->draw_time)->flip();
        $oldest = $stored->min('draw_date')?->format('Y-m-d') ?? now($timeZone)->subDays(3)->toDateString();
        $now = now($timeZone)->format('Y-m-d H:i');

        $missing = collect($draws)
            // localDrawDate is local time, although it's written with a Z: "2026-12-26T13:00:00.000Z"
            ->map(fn (array $d) => ['at' => str_replace('T', ' ', substr($d['localDrawDate'] ?? '', 0, 16))] + $d)
            ->filter(fn (array $d) => isset($d['id']) && $d['at'] >= $oldest && $d['at'] <= $now && !$have->has($d['at']))
            ->sortByDesc('at')
            ->values();

        $newest = $missing->take(4);
        $others = $missing->skip(4);

        foreach ($newest->concat($others->shuffle()->take(6)) as $info) {
            $response = Http::withHeaders(['User-Agent' => 'Mozilla/5.0'])
                ->timeout(15)
                ->get('https://www.thelotter.com/fgmt/lottery-result-details/v/1.0.0/api/draw-info', ['drawId' => $info['id']]);

            $draw = $response->successful() ? $response->json('drawResult') : null;

            // No numbers yet, or not the draw we asked for: try again next time.
            if (empty($draw['drawGameResultsInfo'][0]['winningNumbersRegular']) || (int) ($draw['drawRef'] ?? 0) !== (int) $info['id']) {
                continue;
            }

            $this->saveDraw($lottery, $draw, $lotteryInfo, $info['localJackpot'] ?? null, $currency, $url);
        }

        $latest = $lottery->draws()->with('numbers')->first();
        if (!$latest) {
            throw new RuntimeException('No draws with winning numbers yet.');
        }

        return [
            'draw_date' => trim($latest->draw_date->format('Y-m-d').' '.$latest->draw_time),
            'main' => $latest->numbers->where('type', 'main')->pluck('number')->all(),
        ];
    }

    /**
     * theLotter only gives the jackpot on offer in the first draw. In the second it includes the first one's and
     * is only known once it's won, as the amount each winner got. Null until then, or when nobody won.
     */
    private function secondDrawJackpot(array $draw, int|float|string|null $firstJackpot): int|float|null
    {
        $top = collect($draw['drawPrizeBreakdowns'] ?? [])
            ->where('gameNumber', 2)
            ->sortByDesc(fn (array $prize) => $prize['guess'] * 10 + $prize['additional'])
            ->first();

        return ($top['localWinningAmount'] ?? 0) > 0 ? max($top['localWinningAmount'], (float) $firstJackpot) : null;
    }

    private function saveDraw(
        Lottery $lottery,
        array $draw,
        ?array $lotteryInfo,
        int|float|string|null $jackpot,
        ?string $currency,
        string $url,
        bool $second = false
    ): array {
        /*
         * Draw date
         */
        $drawDateTime =
            $draw['drawLocalDateTime']
            ?? $draw['drawDateTime']
            ?? null;

        if (!$drawDateTime) {
            throw new RuntimeException('Could not find draw date.');
        }

        $drawDate = date(
            'Y-m-d',
            strtotime($drawDateTime)
        );

        /*
         * Result numbers
         */
        $game = $draw['drawGameResultsInfo'][$second ? 1 : 0] ?? null;

        if (!$game) {
            throw new RuntimeException('Could not find winning numbers.');
        }

        $regularNumbers = $this->parseNumbers(
            $game['winningNumbersRegular'] ?? null
        );

        $additionalNumbers = $this->parseNumbers(
            $game['winningNumbersAdditional'] ?? null
        );

        $bonusNumbers = $this->parseNumbers(
            $game['winningNumbersBonus'] ?? null
        );

        $multiplyNumbers = $this->parseNumbers(
            $game['winningNumbersMultiply'] ?? null
        );

        /*
         * Save draw
         */
        $drawTime = config("lotteries.several_draws_a_day.{$lottery->slug}")
            ? date('H:i', strtotime($drawDateTime))
            : ($second ? LotteryDraw::SECOND : '');

        $sameDay = $lottery->draws()->with('numbers')->whereDate('draw_date', $drawDate)->get();

        // Draws saved before they had times: recognise this one by its numbers.
        $lotteryDraw = $sameDay->firstWhere('draw_time', $drawTime)
            ?? $sameDay->first(fn (LotteryDraw $d) => !$second && $d->draw_time === ''
                && $d->numbers->where('type', 'main')->pluck('number')->all() === $regularNumbers)
            ?? new LotteryDraw(['lottery_id' => $lottery->id, 'draw_date' => $drawDate]);

        $lotteryDraw->fill([
            'draw_time' => $drawTime,
            'jackpot' => $jackpot === null ? null : $jackpot * $lottery->jackpotMultiplier($jackpot),
            'jackpot_currency' => $currency,
            'source_url' => $url,
        ])->save();

        /*
         * Replace number rows for this draw.
         */
        LotteryDrawNumber::where(
            'lottery_draw_id',
            $lotteryDraw->id
        )->delete();

        $this->saveNumbers(
            $lotteryDraw,
            'main',
            $regularNumbers
        );

        if ($additionalNumbers) {
            $additionalName =
                $lotteryInfo['additionalNumberName']
                ?? 'additional';

            $this->saveNumbers(
                $lotteryDraw,
                $this->normaliseType($additionalName),
                $additionalNumbers
            );
        }

        if ($bonusNumbers) {
            $this->saveNumbers(
                $lotteryDraw,
                'bonus',
                $bonusNumbers
            );
        }

        if ($multiplyNumbers) {
            $multiplyName =
                $lotteryInfo['multiplyProgramName']
                ?? 'multiplier';

            $this->saveNumbers(
                $lotteryDraw,
                $this->normaliseType($multiplyName),
                $multiplyNumbers
            );
        }

        return [
            'draw_date' => $drawDate,
            'main' => $regularNumbers,
            'additional' => $additionalNumbers,
            'bonus' => $bonusNumbers,
            'multiply' => $multiplyNumbers,
            'jackpot' => $jackpot,
        ];
    }

    private function parseNumbers(?string $value): array
    {
        if (!$value) {
            return [];
        }

        return array_map(
            'intval',
            array_filter(
                explode(';', $value),
                fn ($number) => $number !== ''
            )
        );
    }

    private function saveNumbers(
        LotteryDraw $draw,
        string $type,
        array $numbers
    ): void {
        foreach ($numbers as $index => $number) {
            LotteryDrawNumber::create([
                'lottery_draw_id' => $draw->id,
                'type' => $type,
                'number' => $number,
                'position' => $index + 1,
            ]);
        }
    }

    private function normaliseType(string $type): string
    {
        return strtolower(
            preg_replace(
                '/[^a-zA-Z0-9]+/',
                '_',
                trim($type)
            )
        );
    }
}