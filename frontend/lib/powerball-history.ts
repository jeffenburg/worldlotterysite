import history from '@/data/powerball-draws.json'
import { splitNumbers } from './results'
import type { LotteryDraw } from './types'

// Every US Powerball draw since the current format (5 from 69 plus 1 from 26) began on 7 October 2015.
// Our own archive only starts in September 2026, so older draws come from the New York Lottery's open
// data (scripts/update-powerball-history.mjs) and newer ones from our API.
export const POWERBALL_SOURCE_URL = 'https://data.ny.gov/Government-Finance/Lottery-Powerball-Winning-Numbers-Beginning-2010/d6yy-54nr'
export const MAIN_POOL = 69
export const POWERBALL_POOL = 26

export interface PowerballDraw {
  date: string // YYYY-MM-DD
  main: number[]
  powerball: number
}

export interface BallStat {
  number: number
  count: number
  lastDrawn: string | null
  // Draws held since it last came up: 0 means it was in the latest draw.
  drawsSince: number
}

const DAY = 24 * 60 * 60 * 1000
const key = (d: PowerballDraw) => `${d.main.join(',')}+${d.powerball}`

// All draws, newest first: the saved history plus any newer draws from our API.
export function powerballDraws(apiDraws: LotteryDraw[]): PowerballDraw[] {
  const saved = (history as [string, number[], number][]).map(([date, main, powerball]) => ({ date, main, powerball }))
  const last = saved[saved.length - 1]

  const newer = apiDraws.flatMap((draw) => {
    const { main, bonus } = splitNumbers(draw)
    const row = { date: draw.draw_date.slice(0, 10), main: main.map((n) => n.number).sort((a, b) => a - b), powerball: bonus[0]?.number }
    if (row.date <= last.date || row.main.length !== 5 || !row.powerball) return []
    // The scraper can date a late-night draw a day later than the official date. Don't count it twice.
    if (Date.parse(row.date) - Date.parse(last.date) <= DAY && key(row) === key(last)) return []
    return [row]
  })

  return [...saved, ...newer].sort((a, b) => b.date.localeCompare(a.date))
}

// One row per number in the pool, in number order. `draws` must be newest first.
function ballStats(draws: PowerballDraw[], pool: number, pick: (d: PowerballDraw) => number[]): BallStat[] {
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

export const mainStats = (draws: PowerballDraw[]) => ballStats(draws, MAIN_POOL, (d) => d.main)
export const powerballStats = (draws: PowerballDraw[]) => ballStats(draws, POWERBALL_POOL, (d) => [d.powerball])

export const hottest = (stats: BallStat[], n: number) => [...stats].sort((a, b) => b.count - a.count || a.number - b.number).slice(0, n)
export const coldest = (stats: BallStat[], n: number) => [...stats].sort((a, b) => a.count - b.count || a.number - b.number).slice(0, n)
export const mostOverdue = (stats: BallStat[], n: number) => [...stats].sort((a, b) => b.drawsSince - a.drawsSince || a.number - b.number).slice(0, n)
