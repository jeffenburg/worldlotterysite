import Link from 'next/link'
import { localePath, type Locale } from '@/lib/i18n'
import { messages } from '@/lib/messages'
import type { Lottery } from '@/lib/types'
import { formatCompactMoney, hasJackpot } from '@/lib/format'
import { RoundFlag } from './round-flag'

// A scrolling strip of live jackpots under the header, like a stock ticker.
export function JackpotTicker({ lotteries, locale = 'en' }: { lotteries: Lottery[]; locale?: Locale }) {
  const items = lotteries.filter((l) => hasJackpot(l.jackpot))
  if (items.length === 0) return null

  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {items.map((l) => (
        <li key={l.id} className="flex items-center">
          <Link
            href={localePath(locale, `/lotteries/${l.slug}`)}
            tabIndex={hidden ? -1 : undefined}
            className="flex items-center gap-2 px-4 py-1.5 text-xs text-white/80 sm:px-5 sm:py-2 sm:text-sm transition hover:text-white"
          >
            <RoundFlag locale={locale} country={l.country} size="sm" />
            <span className="font-semibold">{l.name}</span>
            <span className="font-display font-extrabold text-gold">
              {formatCompactMoney(l.jackpot, l.jackpot_currency, locale)}
            </span>
          </Link>
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-white/20" />
        </li>
      ))}
    </ul>
  )

  return (
    <div className="marquee-wrap relative overflow-hidden bg-ink pt-2" aria-label={messages(locale).common.currentJackpots}>
      <div
        className="marquee flex w-max"
        style={{ '--marquee-duration': `${Math.max(30, items.length * 5)}s` } as React.CSSProperties}
      >
        {row(false)}
        {row(true)}
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-ink to-transparent" />
      <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-ink to-transparent" />
    </div>
  )
}
