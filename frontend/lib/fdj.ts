import type { Lottery, LotteryDraw, LotteryDrawNumber } from './types'
import { zippedCsv } from './zipped-csv.mjs'

// France Loto's official results from FDJ: the numbers, how many people won each prize, and the second draw.
// FDJ updates the file on the night of the draw, often before theLotter has the numbers, so the site shows
// whichever is newer. Super Loto and Grand Loto are separate games and aren't in it.
// "Depuis novembre 2019" on https://www.fdj.fr/jeux-de-tirage/loto/historique (also in scripts/update-draw-history.mjs)
const SOURCE = 'https://www.sto.api.fdj.fr/anonymous/service-draw-info/v3/documentations/1a2b3c4d-9876-4562-b3fc-2c963f66afp6'

export const FDJ_SLUG = 'france-loto'
export const FDJ_RESULTS_URL = 'https://www.fdj.fr/jeux-de-tirage/loto/resultats'

export interface PrizeTier {
  main: number // main numbers matched
  chance: boolean // and the Chance number
  winners: number
  prize: number // euros for each winner, or the amount on offer when nobody won
}

export interface OfficialDraw {
  date: string // YYYY-MM-DD
  main: number[]
  chance: number
  jackpot: number
  tiers: PrizeTier[]
  second: { numbers: number[]; tiers: PrizeTier[] } | null
  codes: string[] // each wins `codePrize`
  codePrize: number
}

// The file's prize levels ("rangs"), in order. The last is the Chance number with one other number or none.
const TIERS: [main: number, chance: boolean][] = [[5, true], [5, false], [4, true], [4, false], [3, true], [3, false], [2, true], [2, false], [0, true]]
const SECOND_TIERS = [5, 4, 3, 2]

const amount = (value: string | undefined) => Number((value ?? '').replace(',', '.'))
const validBalls = (balls: number[], max: number) => new Set(balls).size === balls.length && balls.every((n) => Number.isInteger(n) && n >= 1 && n <= max)

// One row of the file, or null if anything in it looks wrong: no breakdown is better than a wrong one.
function parseRow(row: Record<string, string>): OfficialDraw | null {
  const date = row.date_de_tirage?.split('/').reverse().join('-') ?? ''
  const main = [1, 2, 3, 4, 5].map((i) => Number(row[`boule_${i}`])).sort((a, b) => a - b)
  const chance = Number(row.numero_chance)
  const tiers = TIERS.map(([matched, withChance], i) => ({
    main: matched,
    chance: withChance,
    winners: amount(row[`nombre_de_gagnant_au_rang${i + 1}`]),
    prize: amount(row[`rapport_du_rang${i + 1}`]),
  }))
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !validBalls(main, 49) || !validBalls([chance], 10)) return null
  if (tiers.some((t) => !Number.isFinite(t.winners) || !Number.isFinite(t.prize)) || !(tiers[0].prize > 0)) return null

  const secondNumbers = [1, 2, 3, 4, 5].map((i) => Number(row[`boule_${i}_second_tirage`])).sort((a, b) => a - b)
  const secondTiers = SECOND_TIERS.map((matched, i) => ({
    main: matched,
    chance: false,
    winners: amount(row[`nombre_de_gagnant_au_rang_${i + 1}_second_tirage`]),
    prize: amount(row[`rapport_du_rang${i + 1}_second_tirage`]),
  }))
  const secondOk = validBalls(secondNumbers, 49) && secondTiers.every((t) => Number.isFinite(t.winners) && Number.isFinite(t.prize))

  return {
    date,
    main,
    chance,
    // Winners share the jackpot, and the file gives each one's share.
    jackpot: Math.round(tiers[0].prize * Math.max(tiers[0].winners, 1)),
    tiers,
    second: secondOk ? { numbers: secondNumbers, tiers: secondTiers } : null,
    codes: (row.codes_gagnants ?? '').split(',').map((c) => c.trim()).filter(Boolean),
    codePrize: amount(row.rapport_codes_gagnants) || 0,
  }
}

// Newest first. Empty when FDJ can't be reached: the pages then show theLotter's results without the breakdown.
export async function getOfficialDraws(): Promise<OfficialDraw[]> {
  try {
    const response = await fetch(SOURCE, { next: { revalidate: 300 }, signal: AbortSignal.timeout(8000) })
    if (!response.ok) throw new Error(`FDJ returned ${response.status}`)
    const [header, ...rows] = await zippedCsv(response)
    return rows
      // Enough for the pages, without reading seven years of draws each time.
      .slice(0, 160)
      .map((row) => parseRow(Object.fromEntries(header.map((name, i) => [name, row[i]]))))
      .filter((d): d is OfficialDraw => d !== null)
      .sort((a, b) => b.date.localeCompare(a.date))
  } catch (error) {
    console.error('France Loto: official results unavailable', error)
    return []
  }
}

const day = (draw: Pick<LotteryDraw, 'draw_date'>) => draw.draw_date.slice(0, 10)

export const officialFor = (draws: OfficialDraw[], draw: LotteryDraw | null | undefined) => (draw ? draws.find((d) => d.date === day(draw)) : undefined)

// Our stored draws with FDJ's jackpots, which theLotter often gets wrong, and any newer draws it already has.
export function withOfficialDraws(draws: LotteryDraw[], official: OfficialDraw[]): LotteryDraw[] {
  const lotteryId = draws[0]?.lottery_id ?? 0
  const corrected = draws.map((draw) => {
    const match = officialFor(official, draw)
    return match ? { ...draw, jackpot: String(match.jackpot), jackpot_currency: 'EUR' } : draw
  })
  const latest = draws[0] ? day(draws[0]) : null
  const newer = official
    .filter((d) => latest && d.date > latest)
    .map((d): LotteryDraw => {
      // Not in our database yet, so it has no id. Negative ones can't clash with the real ones.
      const id = -Number(d.date.replaceAll('-', ''))
      const ball = (number: number, i: number, type: string): LotteryDrawNumber => ({ id: id * 10 - i, lottery_draw_id: id, type, number, position: i + 1 })
      return {
        id,
        lottery_id: lotteryId,
        draw_date: `${d.date}T00:00:00.000000Z`,
        draw_time: '',
        jackpot: String(d.jackpot),
        jackpot_currency: 'EUR',
        source_url: FDJ_RESULTS_URL,
        numbers: [...d.main.map((n, i) => ball(n, i, 'main')), ball(d.chance, 5, 'additional')],
      }
    })
  return [...newer, ...corrected]
}

export async function withOfficialResults(lottery: Lottery): Promise<Lottery> {
  if (lottery.slug !== FDJ_SLUG || !lottery.draws?.length) return lottery
  const draws = withOfficialDraws(lottery.draws, await getOfficialDraws()).slice(0, lottery.draws.length)
  return { ...lottery, draws }
}
