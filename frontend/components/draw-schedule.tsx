'use client'

import { useState, useSyncExternalStore } from 'react'
import Link from 'next/link'
import { INTL_LOCALE, type Locale } from '@/lib/i18n'
import { ui } from '@/lib/messages/ui'
import { DrawCountdown } from '@/components/draw-countdown'
import { RoundFlag } from '@/components/round-flag'

export interface ScheduleRow {
  slug: string
  name: string
  country: string | null
  href: string
  // Where it is drawn
  timeZone: string
  jackpot: string | null
  // The draws of the coming week, soonest first
  draws: string[]
}

const MINUTE = 60 * 1000
const never = () => () => {}
const visitorZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone
const everyMinute = (callback: () => void) => {
  const timer = setInterval(callback, MINUTE)
  return () => clearInterval(timer)
}
const currentMinute = () => Math.floor(Date.now() / MINUTE) * MINUTE

// Every lottery's next draw, grouped by day, on the visitor's clock or that of a place they pick.
// The server doesn't know either, so it writes the page for the first place in the list.
export function DrawSchedule({ rows, builtAt, locale }: { rows: ScheduleRow[]; builtAt: number; locale: Locale }) {
  const t = ui(locale)
  const intl = INTL_LOCALE[locale]
  const own = useSyncExternalStore(never, visitorZone, () => null)
  const now = useSyncExternalStore(everyMinute, currentMinute, () => builtAt)
  const [picked, setPicked] = useState('')
  const timeZone = picked || own || t.places[0][1]

  const format = (at: string | number, zone: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(intl, { timeZone: zone, ...options }).format(new Date(at))
  const time = (at: string, zone: string) => format(at, zone, { hour: 'numeric', minute: '2-digit' })
  const dayOf = (at: string | number) => format(at, timeZone, { weekday: 'long', month: 'long', day: 'numeric' })
  // 4 January 2027 is a Monday
  const week = Array.from({ length: 7 }, (_, i) => format(Date.UTC(2027, 0, 4 + i), 'UTC', { weekday: 'short' }))
  const today = dayOf(now)
  const tomorrow = dayOf(now + 24 * 60 * MINUTE)

  const next = rows
    .map((row) => ({ ...row, draws: row.draws.filter((at) => Date.parse(at) > now) }))
    .filter((row) => row.draws.length > 0)
    .sort((a, b) => a.draws[0].localeCompare(b.draws[0]))
  const days = [...new Set(next.map((row) => dayOf(row.draws[0])))]

  return (
    <>
      <label className="mb-6 flex flex-wrap items-center gap-3 text-sm font-semibold">
        {t.timesFor}
        <select
          value={picked || (own ? '' : timeZone)}
          onChange={(e) => setPicked(e.target.value)}
          className="font-display h-11 rounded-full bg-surface px-4 text-base font-bold ring-1 ring-black/10"
        >
          {own && (
            <option value="">
              {t.myTimeZone} ({own.split('/').at(-1)?.replaceAll('_', ' ')})
            </option>
          )}
          {t.places.map(([place, zone]) => (
            <option key={zone} value={zone}>
              {place}
            </option>
          ))}
        </select>
      </label>

      <div className="space-y-6">
        {days.map((day) => (
          <div key={day}>
            <h3 className="font-display mb-2 text-lg font-extrabold first-letter:uppercase">
              {day === today ? `${t.today}, ${day}` : day === tomorrow ? `${t.tomorrow}, ${day}` : day}
            </h3>
            <ul className="overflow-hidden rounded-[1.5rem] bg-surface ring-1 ring-black/5">
              {next
                .filter((row) => dayOf(row.draws[0]) === day)
                .map((row) => {
                  const weekdays = week.filter((day) => row.draws.some((at) => format(at, timeZone, { weekday: 'short' }) === day))
                  const at = row.draws[0]
                  const localTime = time(at, row.timeZone)
                  return (
                    <li key={row.slug} className="border-b border-black/5 last:border-0">
                      <Link href={row.href} className="grid grid-cols-[5.5rem_1fr_auto] items-center gap-x-3 px-4 py-3 transition hover:bg-black/[0.03] sm:grid-cols-[6.5rem_1fr_auto] sm:px-6">
                        <time dateTime={at} className="font-display whitespace-nowrap text-base font-extrabold tabular-nums sm:text-xl">
                          {time(at, timeZone)}
                        </time>
                        <span className="min-w-0">
                          <span className="font-display flex items-center gap-2 font-bold">
                            <RoundFlag locale={locale} country={row.country} size="sm" />
                            <span>{row.name}</span>
                          </span>
                          <span className="mt-0.5 block text-xs text-muted">
                            {t.usually} {weekdays.length === 7 ? t.everyDay : weekdays.join(', ')}
                            {localTime !== time(at, timeZone) && ` · ${t.localTime} ${localTime}`}
                          </span>
                        </span>
                        <span className="text-right text-xs font-semibold text-muted">
                          {row.jackpot && (
                            <span className="font-display block text-base font-extrabold text-foreground">
                              <span className="sr-only">{t.jackpot}: </span>
                              {row.jackpot}
                            </span>
                          )}
                          <DrawCountdown at={at} locale={locale} timeZone={timeZone} />
                        </span>
                      </Link>
                    </li>
                  )
                })}
            </ul>
          </div>
        ))}
      </div>
    </>
  )
}
