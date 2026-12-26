import franceLotoHistory from '@/data/france-loto-draws.json'
import megaMillionsHistory from '@/data/mega-millions-draws.json'
import otoslottoHistory from '@/data/otoslotto-draws.json'
import powerballHistory from '@/data/powerball-draws.json'
import { splitNumbers } from './results'
import type { LotteryDraw } from './types'

// The lotteries with a hot and cold numbers page. Each needs at least 300 draws in its current format,
// or the "hottest" number is just noise. Our own archive only starts in September 2026, so older draws
// come from official published records (scripts/update-draw-history.mjs) and newer ones from our API.
export interface HotColdGame {
  slug: string
  path: string // the English address
  country: string
  mainPool: number
  extraPool: number // 0 when there is no extra ball
  // First draw with today's extra-ball range, when that changed after the main numbers' did.
  // Extra balls from before it aren't counted.
  extraSince?: string
  sourceUrl: string
  history: [date: string, main: number[], extra?: number][]
}

export const HOT_COLD_GAMES = {
  powerball: {
    slug: 'usa-powerball',
    path: '/powerball-hot-cold-numbers',
    country: 'United States',
    mainPool: 69,
    extraPool: 26,
    sourceUrl: 'https://data.ny.gov/Government-Finance/Lottery-Powerball-Winning-Numbers-Beginning-2010/d6yy-54nr',
    history: powerballHistory as HotColdGame['history'],
  },
  megaMillions: {
    slug: 'usa-mega-millions',
    path: '/mega-millions-hot-cold-numbers',
    country: 'United States',
    mainPool: 70,
    extraPool: 24,
    extraSince: '2025-04-08',
    sourceUrl: 'https://data.ny.gov/Government-Finance/Lottery-Mega-Millions-Winning-Numbers-Beginning-20/5xaw-6ayf',
    history: megaMillionsHistory as HotColdGame['history'],
  },
  franceLoto: {
    slug: 'france-loto',
    path: '/france-loto-hot-cold-numbers',
    country: 'France',
    mainPool: 49,
    extraPool: 10,
    sourceUrl: 'https://www.fdj.fr/jeux-de-tirage/loto/historique',
    history: franceLotoHistory as HotColdGame['history'],
  },
  otoslotto: {
    slug: 'hungary-otoslotto',
    path: '/otoslotto-hot-cold-numbers',
    country: 'Hungary',
    mainPool: 90,
    extraPool: 0,
    sourceUrl: 'https://bet.szerencsejatek.hu/jatekok/otoslotto/sorsolasok',
    history: otoslottoHistory as HotColdGame['history'],
  },
} satisfies Record<string, HotColdGame>

export type HotColdKey = keyof typeof HOT_COLD_GAMES

// The English address of a lottery's hot and cold numbers page, if it has one.
export const hotColdPath = (slug: string): string | null => Object.values(HOT_COLD_GAMES).find((g) => g.slug === slug)?.path ?? null

export interface PastDraw {
  date: string // YYYY-MM-DD
  main: number[]
  extra?: number
}

export interface BallStat {
  number: number
  count: number
  lastDrawn: string | null
  // Draws held since it last came up: 0 means it was in the latest draw.
  drawsSince: number
}

const DAY = 24 * 60 * 60 * 1000
const key = (d: PastDraw) => `${d.main.join(',')}+${d.extra}`

// All draws, newest first: the saved history plus any newer draws from our API.
export function allDraws(game: HotColdGame, apiDraws: LotteryDraw[]): PastDraw[] {
  const saved = game.history.map(([date, main, extra]) => ({ date, main, extra }))
  const last = saved[saved.length - 1]

  const newer = apiDraws.flatMap((draw) => {
    const { main, bonus } = splitNumbers(draw)
    const row = { date: draw.draw_date.slice(0, 10), main: main.map((n) => n.number).sort((a, b) => a - b), extra: bonus[0]?.number }
    if (row.date <= last.date || row.main.length !== 5 || (game.extraPool > 0 && !row.extra)) return []
    // The scraper can date a late-night draw a day later than the official date. Don't count it twice.
    if (Date.parse(row.date) - Date.parse(last.date) <= DAY && key(row) === key(last)) return []
    return [row]
  })

  return [...saved, ...newer].sort((a, b) => b.date.localeCompare(a.date))
}

// One row per number in the pool, in number order. `draws` must be newest first.
function ballStats(draws: PastDraw[], pool: number, pick: (d: PastDraw) => number[]): BallStat[] {
  const stats: BallStat[] = Array.from({ length: pool }, (_, i) => ({ number: i + 1, count: 0, lastDrawn: null, drawsSince: draws.length }))
  draws.forEach((draw, i) => {
    for (const n of pick(draw)) {
      const stat = stats[n - 1]
      if (!stat) continue
      if (stat.lastDrawn === null) {
        stat.lastDrawn = draw.date
        stat.drawsSince = i
      }
      stat.count++
    }
  })
  return stats
}

export const mainStats = (game: HotColdGame, draws: PastDraw[]) => ballStats(draws, game.mainPool, (d) => d.main)
export const extraDraws = (game: HotColdGame, draws: PastDraw[]) => (game.extraSince ? draws.filter((d) => d.date >= game.extraSince!) : draws)
export const extraStats = (game: HotColdGame, draws: PastDraw[]) => ballStats(extraDraws(game, draws), game.extraPool, (d) => (d.extra ? [d.extra] : []))

export const hottest = (stats: BallStat[], n: number) => [...stats].sort((a, b) => b.count - a.count || a.number - b.number).slice(0, n)
export const coldest = (stats: BallStat[], n: number) => [...stats].sort((a, b) => a.count - b.count || a.number - b.number).slice(0, n)
export const mostOverdue = (stats: BallStat[], n: number) => [...stats].sort((a, b) => b.drawsSince - a.drawsSince || a.number - b.number).slice(0, n)
