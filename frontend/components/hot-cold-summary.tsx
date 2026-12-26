import { hotColdPath } from '@/lib/draw-history'
import { INTL_LOCALE, localePath, type Locale } from '@/lib/i18n'
import { messages } from '@/lib/messages'
import type { Lottery, NumberCount } from '@/lib/types'

// Highest main number for lotteries whose pool we know. Others fall back to the highest number
// we've seen drawn, which is only used to list numbers that haven't come up ("including …").
const MAIN_POOL: Record<string, number> = {
  'usa-powerball': 69,
  'usa-mega-millions': 70,
  euromillions: 50,
  eurojackpot: 50,
  'italy-superenalotto': 90,
  'spain-el-gordo': 54,
  'spain-la-primitiva': 49,
}

const fmtDate = (d: string, locale: Locale) =>
  new Intl.DateTimeFormat(locale === 'en' ? 'en-GB' : INTL_LOCALE[locale], { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${d}T00:00:00Z`))

// The leaders: every number tied for the top count (at most 4).
function leaders(rows: NumberCount[]): { numbers: number[]; count: number } | null {
  if (rows.length === 0) return null
  const count = rows[0].count
  return { numbers: rows.filter((r) => r.count === count).slice(0, 4).map((r) => r.number).sort((a, b) => a - b), count }
}

// The {hotcold} section token: a short, always-current summary of hot and cold numbers, written
// from every stored draw. It replaces hand-written stats in CMS reviews so they never go stale.
export function HotColdSummary({ lottery, locale = 'en' }: { lottery: Lottery; locale?: Locale }) {
  const t = messages(locale).hotColdSummary
  const stats = lottery.number_stats
  if (!stats || stats.draw_count < 5 || stats.main.length === 0) return null

  const perDraw = (lottery.draws?.[0]?.numbers ?? []).filter((n) => n.type === 'main').length || lottery.main_numbers_count || 0
  const pool = MAIN_POOL[lottery.slug] ?? Math.max(...stats.main.map((m) => m.number))
  const expected = perDraw > 0 ? (stats.draw_count * perDraw) / pool : null

  const hot = leaders(stats.main)!
  const drawn = new Set(stats.main.map((m) => m.number))
  const never = Array.from({ length: pool }, (_, i) => i + 1).filter((n) => !drawn.has(n))
  // The API counts every extra ball together. Where a lottery draws two kinds (SuperEnalotto's Jolly
  // and SuperStar, La Primitiva's complementario and reintegro) those counts mean nothing, so skip them.
  const extraTypes = new Set((lottery.draws?.[0]?.numbers ?? []).map((n) => n.type).filter((t) => t === 'bonus' || t === 'additional'))
  const extraHot = extraTypes.size === 1 ? leaders(stats.bonus) : null

  const list = (ns: number[]) => {
    const parts = ns.map((n) => `<strong>${n}</strong>`)
    return parts.length <= 1 ? parts.join('') : `${parts.slice(0, -1).join(', ')} ${t.and} ${parts.at(-1)}`
  }

  const items: string[] = [
    [t.hottest(list(hot.numbers), hot.numbers.length, hot.count), expected && t.expected(expected.toFixed(1).replace(/\.0$/, ''))].filter(Boolean).join(' '),
  ]
  if (extraHot) {
    items.push(t.hottestExtra(t.extraNames[lottery.slug] ?? t.extraName, list(extraHot.numbers), extraHot.numbers.length, extraHot.count))
  }
  if (never.length === 0) {
    items.push(t.noneMissing)
  } else {
    items.push(never.length === 1 ? t.oneMissing(list(never)) : t.missing(never.length, list(never.slice(0, 8)), never.length <= 8))
  }

  const fullPage = hotColdPath(lottery.slug)
  const intro = t.intro(stats.draw_count, lottery.name, fmtDate(stats.first_draw_date!, locale), fmtDate(stats.last_draw_date!, locale))
  const html = `<p>${intro}</p><ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>${
    fullPage ? `<p><a href="${localePath(locale, fullPage)}">${t.seeAll(lottery.name)}</a></p>` : ''
  }`

  return <div className="prose prose-neutral px-3 py-3" dangerouslySetInnerHTML={{ __html: html }} />
}
