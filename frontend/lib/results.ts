import { localePath, type Locale } from './i18n'
import { formatDraw, formatDrawDay, SECOND_DRAW } from './format'
import { messages } from './messages'
import type { Lottery, LotteryDraw, LotteryDrawNumber, NumberStats } from './types'

// Number types from the scraper: 'main', 'bonus', 'additional' (Powerball, Mega Ball, Euro numbers...)
// and 'multiplier' (Powerball's Power Play). Multipliers aren't drawn balls, so they're kept apart.
export const isBonusBall = (n: { type: string }) => n.type !== 'main' && n.type !== 'multiplier'

export function splitNumbers(draw: LotteryDraw | null | undefined): {
  main: LotteryDrawNumber[]
  bonus: LotteryDrawNumber[]
  multiplier: LotteryDrawNumber | null
} {
  const numbers = draw?.numbers ?? []
  const byPosition = (a: LotteryDrawNumber, b: LotteryDrawNumber) => a.position - b.position
  return {
    main: numbers.filter((n) => n.type === 'main').sort(byPosition),
    bonus: numbers.filter(isBonusBall).sort(byPosition),
    multiplier: numbers.find((n) => n.type === 'multiplier') ?? null,
  }
}

// "10, 19, 33, 40, 41 + 1" — used in meta descriptions and alt text.
export function numbersText(draw: LotteryDraw | null | undefined): string {
  const { main, bonus } = splitNumbers(draw)
  const mainText = main.map((n) => n.number).join(', ')
  return bonus.length ? `${mainText} + ${bonus.map((n) => n.number).join(', ')}` : mainText
}

// On special days some lotteries hold a second draw on the same ticket, which the jackpot moves to. Given draws
// newest first, this is the first draw of that day when the latest one is a second draw: both count.
export const firstDrawSameDay = (draws: LotteryDraw[]): LotteryDraw | null =>
  draws[0]?.draw_time === SECOND_DRAW && draws[1]?.draw_date === draws[0].draw_date ? draws[1] : null

// Some lotteries only have a written page: nothing supplies their jackpots, draw times or results.
// Those pages leave the live parts out rather than showing them empty.
export const hasLiveData = (l: Lottery) => Boolean(l.thelotter_slug || l.next_draw_at || l.latest_draw || l.draws?.length)

// Lotteries people mostly search for by their results, and whose own page is the one Google shows for that.
// That page opens with the numbers instead of the jackpot, and the results page keeps a longer history.
const RESULTS_FIRST = new Set(['france-loto', 'italy-millionday'])

export const isResultsFirst = (slug: string) => RESULTS_FIRST.has(slug)

// Fills {latest_numbers} and {latest_date} in a written page's search description. Null when there is no draw
// to fill them with, so the built-in description is used instead.
export function fillLatest(text: string | null | undefined, draw: LotteryDraw | null | undefined, locale: Locale = 'en'): string | null {
  if (!text || !/\{latest_(numbers|date)\}/.test(text)) return text ?? null
  const numbers = numbersText(draw)
  if (!draw || !numbers) return null
  return text.replaceAll('{latest_numbers}', numbers).replaceAll('{latest_date}', formatDraw(draw, 'long', locale))
}

export const resultsPath = (slug: string, locale: Locale = 'en') => localePath(locale, `/results/${slug}`)

// "across all 34 draws since Sep 26, 2026" — describes what the number totals cover.
export function statsPeriod(stats: NumberStats | undefined, locale: Locale = 'en'): string {
  if (!stats || stats.draw_count === 0) return ''
  const since = stats.first_draw_date ? formatDrawDay(`${stats.first_draw_date}T00:00:00Z`, false, locale) : null
  return messages(locale).stats.period(stats.draw_count, since)
}
