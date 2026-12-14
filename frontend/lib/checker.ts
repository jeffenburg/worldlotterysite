import type { Lottery, LotteryDraw } from './types'

// What a player picks for a lottery, worked out from its latest draw:
// - main: how many main numbers are drawn (and picked)
// - extra: separately picked numbers ('additional' type: Powerball, Mega Ball, Lucky Stars...)
// - bonus: balls drawn from the main pool ('bonus' type: SuperEnalotto Jolly, supplementaries...),
//   which your main numbers can match but which you don't pick yourself.
export interface PickShape {
  main: number
  extra: number
  bonus: number
}

export function pickShape(lottery: Lottery): PickShape | null {
  const numbers = lottery.latest_draw?.numbers ?? []
  const count = (type: string) => numbers.filter((n) => n.type === type).length
  const main = count('main')
  return main > 0 ? { main, extra: count('additional'), bonus: count('bonus') } : null
}

export interface DrawMatch {
  draw: LotteryDraw
  main: number[]
  bonus: number[]
  extra: number[]
}

export const matchTotal = (m: DrawMatch) => m.main.length + m.bonus.length + m.extra.length

// Every draw where at least one of the player's numbers came up, best matches first:
// most main numbers, then extra numbers, then bonus balls, then newest.
export function checkTicket(draws: LotteryDraw[], picks: { main: number[]; extra: number[] }): DrawMatch[] {
  const main = new Set(picks.main)
  const extra = new Set(picks.extra)

  return draws
    .map((draw) => {
      const numbers = draw.numbers ?? []
      const hits = (type: string, pool: Set<number>) =>
        numbers.filter((n) => n.type === type && pool.has(n.number)).map((n) => n.number)
      return { draw, main: hits('main', main), bonus: hits('bonus', main), extra: hits('additional', extra) }
    })
    .filter((m) => matchTotal(m) > 0)
    .sort(
      (a, b) =>
        b.main.length - a.main.length ||
        b.extra.length - a.extra.length ||
        b.bonus.length - a.bonus.length ||
        b.draw.draw_date.localeCompare(a.draw.draw_date),
    )
}

// "3 numbers + 1 extra + bonus ball"
export function describeMatch(m: DrawMatch): string {
  const parts = [`${m.main.length} number${m.main.length === 1 ? '' : 's'}`]
  if (m.extra.length) parts.push(`${m.extra.length} extra`)
  if (m.bonus.length) parts.push(m.bonus.length === 1 ? 'bonus ball' : `${m.bonus.length} bonus balls`)
  return parts.join(' + ')
}

// Read ?n=4&n=11 (or n=4,11) into unique whole numbers within range, keeping their order.
export function parsePicks(value: string | string[] | undefined, max: number, min = 1): number[] {
  const raw = (Array.isArray(value) ? value : value ? [value] : []).flatMap((v) => v.split(','))
  const numbers = raw.map((v) => v.trim()).filter((v) => /^\d{1,2}$/.test(v)).map(Number).filter((n) => n >= min)
  return [...new Set(numbers)].slice(0, max)
}

export const CHECKER_PATH = '/check-my-results'
export const checkerPath = (slug?: string) => (slug ? `${CHECKER_PATH}?lottery=${encodeURIComponent(slug)}` : CHECKER_PATH)
