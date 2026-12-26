import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { getLotteries } from '@/lib/api'
import { upcomingDraws, weekTimes } from '@/lib/draw-schedule'
import { formatCompactMoney, hasJackpot, timeZoneLabel } from '@/lib/format'
import { INTL_LOCALE, localePath, type Locale } from '@/lib/i18n'
import { messages } from '@/lib/messages'
import { jackpotOdds } from '@/lib/odds'
import { playPath } from '@/lib/thelotter'
import { RoundFlag } from '@/components/round-flag'

// The {draws Europe/Dublin: usa-powerball, eurojackpot} token in a guide: a card for each lottery with its
// current jackpot, its normal draw times on that clock, and a play button. Unknown lotteries are left out.
export async function GuideDraws({ timeZone, slugs, locale }: { timeZone: string; slugs: string[]; locale: Locale }) {
  const { common, guide: t } = messages(locale)
  const all = await getLotteries(locale)
  // eslint-disable-next-line react-hooks/purity -- server component; the page is rebuilt every few minutes
  const now = Date.now()
  const join = new Intl.ListFormat(INTL_LOCALE[locale], { type: 'conjunction' })
  const zone = timeZoneLabel(timeZone, locale)

  const cards = slugs.flatMap((slug) => {
    const lottery = all.find((l) => l.slug === slug)
    if (!lottery) return []
    const times = zone ? weekTimes(upcomingDraws(lottery, now), timeZone, locale).map(({ days, time }) => t.daysAt(days, time)) : []
    return [{ lottery, times: join.format(times), odds: jackpotOdds(slug), play: playPath(lottery.thelotter_slug, 'guide', locale) }]
  })
  if (cards.length === 0) return null

  return (
    <ul className="not-prose my-6 grid gap-4 sm:grid-cols-2">
      {cards.map(({ lottery, times, odds, play }) => (
        <li key={lottery.id} className="flex flex-col rounded-[1.75rem] bg-surface p-5 ring-1 ring-black/5">
          <div className="flex items-start justify-between gap-4">
            <h3 className="font-display flex items-center gap-2 text-lg font-bold">
              <RoundFlag locale={locale} country={lottery.country} size="sm" />
              {lottery.name}
            </h3>
            {hasJackpot(lottery.jackpot) && (
              <p className="text-right">
                <span className="block text-xs text-muted">{t.jackpot}</span>
                <span className="font-display block text-2xl font-extrabold tracking-tight">{formatCompactMoney(lottery.jackpot, lottery.jackpot_currency, locale)}</span>
              </p>
            )}
          </div>
          <div className="mt-3 space-y-1.5 text-sm leading-relaxed text-muted">
            {times && zone && <p className="font-semibold text-foreground">{t.drawn(times, zone)}</p>}
            {odds && <p>{t.odds(odds.toLocaleString(INTL_LOCALE[locale]))}</p>}
          </div>
          <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-3 pt-5">
            {play && (
              <a
                href={play}
                target="_blank"
                rel="noopener sponsored"
                className="font-display inline-flex items-center gap-1 rounded-full bg-rose-500 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-rose-600"
              >
                {common.play(lottery.name)} <ArrowRight size={14} />
              </a>
            )}
            <Link href={localePath(locale, `/lotteries/${lottery.slug}`)} className="text-sm font-semibold underline underline-offset-2">
              {t.about(lottery.name)}
            </Link>
          </div>
        </li>
      ))}
    </ul>
  )
}
