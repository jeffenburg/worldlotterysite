import Link from 'next/link'
import { Clock } from 'lucide-react'
import { localePath, type Locale } from '@/lib/i18n'
import { messages } from '@/lib/messages'
import type { Lottery } from '@/lib/types'
import { drawZone } from '@/lib/draw-zones'
import { formatCompactMoney, hasJackpot } from '@/lib/format'
import { accentFor } from '@/lib/theme'
import { DrawCountdown } from '@/components/draw-countdown'
import { RoundFlag } from '@/components/round-flag'

const DAY_MS = 24 * 3600 * 1000

// Every lottery drawing in the next 24 hours, soonest first, as a strip of countdown cards.
// Pages are cached for a few minutes, so "now" here is when the page was last built.
export function DrawsToday({ lotteries, locale = 'en' }: { lotteries: Lottery[]; locale?: Locale }) {
  const t = messages(locale).home
  // eslint-disable-next-line react-hooks/purity -- server component; the page is rebuilt every few minutes
  const now = Date.now()
  const upcoming = lotteries
    .filter((l) => {
      const at = l.next_draw_at ? new Date(l.next_draw_at).getTime() : NaN
      return at > now && at - now <= DAY_MS
    })
    .sort((a, b) => (a.next_draw_at! < b.next_draw_at! ? -1 : 1))
    .slice(0, 10)

  if (upcoming.length === 0) return null

  return (
    <section aria-labelledby="draws-today" className="pt-10">
      <div className="mb-4 flex items-end justify-between gap-4">
        <h2 id="draws-today" className="font-display flex items-center gap-2.5 text-2xl font-extrabold sm:text-3xl">
          <span className="relative flex h-3 w-3">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-rose-500" />
          </span>
          {t.drawsToday}
        </h2>
        <Link href={localePath(locale, '/lottery-draw-times')} className="shrink-0 text-sm font-semibold text-muted underline underline-offset-2 transition hover:text-foreground">
          {t.allDrawTimes}
        </Link>
      </div>

      <ol className="-mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:-mx-6 sm:scroll-px-6 sm:px-6">
        {upcoming.map((l) => {
          const accent = accentFor(l.slug)
          return (
            <li key={l.id} className="snap-start">
              <Link
                href={localePath(locale, `/lotteries/${l.slug}`)}
                className="group flex w-[13.5rem] flex-col rounded-[1.5rem] bg-surface p-4 ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:shadow-[0_18px_30px_-20px_rgb(29_21_48/0.5)]"
              >
                <span className="flex items-center gap-2">
                  <RoundFlag locale={locale} country={l.country} size="sm" />
                  <span className="font-display truncate text-sm font-bold">{l.name}</span>
                </span>
                <span className={`font-display mt-3 text-[1.75rem] font-extrabold leading-none tracking-tight ${accent.text}`}>
                  {hasJackpot(l.jackpot) ? formatCompactMoney(l.jackpot, l.jackpot_currency, locale) : t.jackpotTba}
                </span>
                <span className="mt-3 flex items-center justify-between gap-2 border-t border-black/5 pt-3 text-xs font-semibold text-muted">
                  <span className="inline-flex items-center gap-1">
                    <Clock size={12} /> {t.drawsIn}
                  </span>
                  <span className="rounded-full bg-ink px-2 py-0.5 text-white">
                    <DrawCountdown at={l.next_draw_at} locale={locale} timeZone={drawZone(l)} />
                  </span>
                </span>
              </Link>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
