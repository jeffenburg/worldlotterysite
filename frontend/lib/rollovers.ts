import { SECOND_DRAW } from './format'
import type { Lottery, LotteryDraw } from './types'

// Lotteries whose jackpot can't tell us whether it was won. Most have a top prize that stays the same or is set
// draw by draw. France Loto's drops after special draws even when nobody won, about one drop in five.
const NO_RUN = new Set([
  'france-loto',
  'australia-saturday-lotto',
  'australia-weekday-windfall',
  'canada-lotto-649',
  'canada-ontario-49',
  'eurodreams',
  'italy-lotto',
  'italy-millionday',
  'japan-mini-loto',
  'mexico-chispazo',
  'poland-mini-lotto',
  'south-africa-daily-lotto',
])

export interface JackpotRun {
  // Draws in a row that nobody won, up to now.
  rollovers: number
  // We can't see further back, so the run may be longer.
  atLeast: boolean
  // The draw the jackpot was last won in, when we hold it.
  lastWon: { date: string; amount: number; currency: string | null } | null
}

// Works out the current run from the jackpots on offer: each draw nobody wins makes the next one bigger, and
// a win makes it drop. `draws` must be newest first. Returns null when the figures can't answer the question.
export function jackpotRun(lottery: Lottery, draws: LotteryDraw[]): JackpotRun | null {
  let next = Number(lottery.jackpot)
  if (NO_RUN.has(lottery.slug) || !(next > 0) || draws.length === 0) return null

  let rollovers = 0
  for (const draw of draws) {
    // A second draw nobody won: its jackpot isn't known, but it is one more without a winner.
    if (draw.draw_time === SECOND_DRAW && !draw.jackpot) {
      rollovers++
      continue
    }
    const amount = Number(draw.jackpot)
    if (!(amount > 0) || (draw.jackpot_currency ?? lottery.jackpot_currency) !== lottery.jackpot_currency) return null
    // Unchanged: either a win at the starting amount or a jackpot held at its cap or minimum. We can't tell which.
    if (amount === next) return rollovers > 0 ? { rollovers, atLeast: true, lastWon: null } : null
    if (amount > next) {
      // Small drops are corrections to an estimate, not wins.
      if (next > amount * 0.9) return null
      return { rollovers, atLeast: false, lastWon: { date: draw.draw_date, amount, currency: draw.jackpot_currency ?? lottery.jackpot_currency } }
    }
    // A leap can be a special draw with a guaranteed jackpot, which says nothing about whether the one before
    // was won. So the run is only known back to here.
    if (next > amount * (lottery.slug === 'euromillions' ? 1.8 : 2.5)) return rollovers > 0 ? { rollovers, atLeast: true, lastWon: null } : null
    rollovers++
    next = amount
  }
  return { rollovers, atLeast: true, lastWon: null }
}
