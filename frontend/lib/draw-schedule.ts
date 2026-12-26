import { drawZone } from './draw-zones'
import { INTL_LOCALE, type Locale } from './i18n'
import type { Lottery } from './types'

// The normal weekly draw days of each lottery, with the local time where it is drawn. Times are the ones
// theLotter lists. Holidays move some draws, so the next draw itself always comes from live data.
const EVERY_DAY = [0, 1, 2, 3, 4, 5, 6]
const SCHEDULE: Record<string, { days: number[]; times: string[] }> = {
  'australia-oz-lotto': { days: [2], times: ['21:30'] },
  'australia-saturday-lotto': { days: [6], times: ['21:30'] },
  'australia-weekday-windfall': { days: [1, 3, 5], times: ['21:30'] },
  'australian-powerball': { days: [4], times: ['21:30'] },
  'austria-lotto': { days: [0, 3], times: ['18:47'] }, // plus every second Friday
  'canada-lotto-649': { days: [3, 6], times: ['22:30'] },
  'canada-ontario-49': { days: [3, 6], times: ['22:30'] },
  eurodreams: { days: [1, 4], times: ['21:00'] },
  eurojackpot: { days: [2, 5], times: ['21:00'] },
  euromillions: { days: [2, 5], times: ['21:00'] },
  'france-loto': { days: [1, 3, 6], times: ['20:35'] },
  'hungary-hatoslotto': { days: [0, 4], times: ['20:45'] },
  'hungary-otoslotto': { days: [6], times: ['18:45'] },
  'italy-lotto': { days: [2, 4, 5, 6], times: ['20:00'] },
  'italy-millionday': { days: EVERY_DAY, times: ['13:00', '20:30'] },
  'italy-superenalotto': { days: [2, 4, 5, 6], times: ['20:00'] },
  'japan-loto-6': { days: [1, 4], times: ['18:45'] },
  'japan-loto-7': { days: [5], times: ['18:45'] },
  'japan-mini-loto': { days: [2], times: ['18:45'] },
  'mexico-chispazo': { days: EVERY_DAY, times: ['15:00', '21:15'] },
  'mexico-melate': { days: [0, 3, 5], times: ['21:15'] },
  'mexico-melate-retro': { days: [2, 6], times: ['21:15'] },
  'peru-kabala': { days: [2, 4, 6], times: ['21:00'] },
  'peru-tinka': { days: [0, 3], times: ['21:00'] },
  'poland-lotto': { days: [2, 4, 6], times: ['21:50'] },
  'poland-mini-lotto': { days: EVERY_DAY, times: ['21:50'] },
  'portugal-totoloto': { days: [3, 6], times: ['22:00'] },
  'romania-joker': { days: [0, 4], times: ['18:15'] },
  'romania-loto-649': { days: [0, 4], times: ['18:15'] },
  'south-africa-daily-lotto': { days: EVERY_DAY, times: ['21:00'] },
  'south-africa-lotto': { days: [3, 6], times: ['20:57'] },
  'south-africa-powerball': { days: [2, 5], times: ['20:58'] },
  'spain-bonoloto': { days: EVERY_DAY, times: ['21:30'] },
  'spain-el-gordo': { days: [0], times: ['21:30'] },
  'spain-la-primitiva': { days: [1, 4, 6], times: ['21:40'] },
  'usa-mega-millions': { days: [2, 5], times: ['23:00'] },
  'usa-powerball': { days: [1, 3, 6], times: ['22:59'] },
  'win-for-italia-team': { days: EVERY_DAY, times: ['20:00'] },
}

const HOUR = 60 * 60 * 1000
const DAY = 24 * HOUR

// The clock in a time zone at a given moment, as if it were UTC. The difference is that zone's offset.
function wallClock(at: number, timeZone: string): number {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', { timeZone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' })
      .formatToParts(new Date(at))
      .map((p) => [p.type, Number(p.value)]),
  )
  return Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute)
}

// The moment a clock in `timeZone` shows this wall time. The second pass settles days when the clocks change.
function fromWallClock(wall: number, timeZone: string): number {
  let at = wall
  for (let i = 0; i < 2; i++) at = wall - (wallClock(at, timeZone) - at)
  return at
}

// The lottery's normal draws in the 7 days after `now`, soonest first, as ISO dates. Empty for a lottery without a schedule here.
export function weeklyDraws(lottery: Pick<Lottery, 'slug' | 'country'>, now: number): string[] {
  const schedule = SCHEDULE[lottery.slug]
  if (!schedule) return []
  const zone = drawZone(lottery)
  const today = Math.floor(wallClock(now, zone) / DAY) * DAY

  return Array.from({ length: 8 }, (_, i) => today + i * DAY)
    .filter((day) => schedule.days.includes(new Date(day).getUTCDay()))
    .flatMap((day) =>
      schedule.times.map((time) => {
        const [hours, minutes] = time.split(':').map(Number)
        return fromWallClock(day + hours * HOUR + minutes * 60 * 1000, zone)
      }),
    )
    .filter((at) => at > now && at <= now + 7 * DAY)
    .sort((a, b) => a - b)
    .map((at) => new Date(at).toISOString())
}

// The lottery's draws over the coming week, soonest first. The live date comes first when we have one, because
// a holiday can move a draw away from its normal day.
export function upcomingDraws(lottery: Lottery, now: number): string[] {
  const live = lottery.next_draw_at && Date.parse(lottery.next_draw_at) > now ? new Date(lottery.next_draw_at).toISOString() : null
  const scheduled = weeklyDraws(lottery, now)
  if (!live) return scheduled
  // theLotter moves on to the following draw when it stops selling tickets, hours before the balls come out. So
  // a normal draw in the next day still counts if the live date is itself a normal one, rather than a moved draw.
  const liveIsNormal = scheduled.some((at) => Math.abs(Date.parse(at) - Date.parse(live)) < HOUR)
  if (liveIsNormal && Date.parse(scheduled[0]) < now + DAY) return scheduled
  return [live, ...scheduled.filter((at) => Date.parse(at) > Date.parse(live) + 12 * HOUR)]
}

// "Tuesday and Friday at 4:00 AM": when these draws are in a time zone, days with the same time together.
export function weekTimes(draws: string[], timeZone: string, locale: Locale, weekday: 'short' | 'long' = 'long'): { days: string; time: string }[] {
  const intl = INTL_LOCALE[locale]
  const day = new Intl.DateTimeFormat(intl, { weekday, timeZone })
  const clock = new Intl.DateTimeFormat(intl, { hour: 'numeric', minute: '2-digit', timeZone })
  const byTime = new Map<string, Set<string>>()
  // Monday first, whichever day it is today: 4 January 2027 is a Monday.
  const week = Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(intl, { weekday, timeZone: 'UTC' }).format(Date.UTC(2027, 0, 4 + i)))
  for (const at of draws) {
    const time = clock.format(new Date(at))
    byTime.set(time, (byTime.get(time) ?? new Set()).add(day.format(new Date(at))))
  }
  return [...byTime].map(([time, days]) => ({ days: new Intl.ListFormat(intl, { type: 'conjunction' }).format([...days].sort((a, b) => week.indexOf(a) - week.indexOf(b))), time }))
}
