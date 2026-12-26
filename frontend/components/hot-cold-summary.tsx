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

// What the extra ball is called, for lotteries that draw only one kind of it.
const EXTRA_LABEL: Record<string, string> = {
  'usa-powerball': 'Powerball',
  'usa-mega-millions': 'Mega Ball',
  euromillions: 'Lucky Star',
  eurojackpot: 'Euro number',
  'spain-el-gordo': 'key number',
}

const fmtDate = (d: string) =>
  new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${d}T00:00:00Z`))

const list = (ns: number[]) => {
  const parts = ns.map((n) => `<strong>${n}</strong>`)
  return parts.length <= 1 ? parts.join('') : `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}`
}

const times = (n: number) => (n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`)

// The leaders: every number tied for the top count (at most 4).
function leaders(rows: NumberCount[]): { numbers: number[]; count: number } | null {
  if (rows.length === 0) return null
  const count = rows[0].count
  return { numbers: rows.filter((r) => r.count === count).slice(0, 4).map((r) => r.number).sort((a, b) => a - b), count }
}

// The {hotcold} section token: a short, always-current summary of hot and cold numbers, written
// from every stored draw. It replaces hand-written stats in CMS reviews so they never go stale.
export function HotColdSummary({ lottery }: { lottery: Lottery }) {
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
  const extraName = EXTRA_LABEL[lottery.slug] ?? 'bonus number'

  const items: string[] = [
    `${list(hot.numbers)} ${hot.numbers.length === 1 ? 'is the hottest main number' : 'are the hottest main numbers'}, drawn ${times(hot.count)}${hot.numbers.length > 1 ? ' each' : ''}.${
      expected ? ` Pure chance would predict about ${expected.toFixed(1).replace(/\.0$/, '')}.` : ''
    }`,
  ]
  if (extraHot) {
    items.push(
      `${extraHot.numbers.length === 1 ? `The hottest ${extraName} is` : `The hottest ${extraName}s are`} ${list(extraHot.numbers)}, drawn ${times(extraHot.count)}${
        extraHot.numbers.length > 1 ? ' each' : ''
      }.`,
    )
  }
  if (never.length > 0) {
    items.push(
      never.length === 1
        ? `Only ${list(never)} hasn't come up at all yet.`
        : `${never.length} main numbers haven't come up at all yet${never.length > 8 ? `, including ${list(never.slice(0, 8))}` : `: ${list(never)}`}.`,
    )
  } else {
    items.push(`Every main number has now come up at least once.`)
  }

  const html = `<p>From the <strong>${stats.draw_count} ${lottery.name} draws</strong> in our archive (${fmtDate(stats.first_draw_date!)} to ${fmtDate(
    stats.last_draw_date!,
  )}), updated automatically after every draw:</p><ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>${
    lottery.slug === 'usa-powerball' ? '<p><a href="/powerball-hot-cold-numbers">See every Powerball number, counted since 2015</a></p>' : ''
  }`

  return <div className="prose prose-neutral px-3 py-3" dangerouslySetInnerHTML={{ __html: html }} />
}
