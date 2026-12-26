import Link from 'next/link'
import { ArrowUpRight, Clock, Ticket } from 'lucide-react'
import { localePath, type Locale } from '@/lib/i18n'
import { messages } from '@/lib/messages'
import type { Lottery } from '@/lib/types'
import { accentFor, accentPanelStyle } from '@/lib/theme'
import { ui } from '@/lib/messages/ui'
import { drawZone } from '@/lib/draw-zones'
import { formatCompactMoney, hasJackpot } from '@/lib/format'
import { playPath } from '@/lib/thelotter'
import { hasLiveData, isBonusBall } from '@/lib/results'
import { DecorativeCircles } from './decorative-circles'
import { DrawCountdown } from './draw-countdown'
import { LotteryBall } from './lottery-ball'
import { RoundFlag } from './round-flag'

// A lottery shown as a tear-off ticket: the jackpot on a coloured top half,
// the last draw and next draw on the stub below the perforation.
export function LotteryCard({ lottery, rank, locale = 'en' }: { lottery: Lottery; rank?: number; locale?: Locale }) {
  const t = messages(locale)
  const accent = accentFor(lottery.slug)
  const numbers = lottery.latest_draw?.numbers ?? []
  const mainNumbers = numbers.filter((n) => n.type === 'main').sort((a, b) => a.position - b.position)
  const bonusNumbers = numbers.filter(isBonusBall).sort((a, b) => a.position - b.position)
  const live = hasLiveData(lottery)
  const playUrl = playPath(lottery.thelotter_slug, 'card', locale)

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-[1.75rem] bg-surface shadow-[0_1px_0_rgb(0_0_0/0.04),0_12px_30px_-18px_rgb(29_21_48/0.45)] ring-1 ring-black/5 transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_1px_0_rgb(0_0_0/0.04),0_24px_40px_-20px_rgb(29_21_48/0.5)]">
      {/* Stretched link: the whole ticket opens the lottery page; the Play button keeps its own target. */}
      <Link href={localePath(locale, `/lotteries/${lottery.slug}`)} className="absolute inset-0 z-10" aria-label={live ? t.card.view(lottery.name) : t.card.read(lottery.name)} />

      {/* Top half: jackpot */}
      <div className="relative overflow-hidden px-6 pb-6 pt-5 text-white" style={accentPanelStyle(accent)}>
        <DecorativeCircles accent={accent} />

        <div className="relative flex items-center justify-between gap-3">
          <h3 className="font-display flex min-w-0 items-center gap-2.5 text-xl font-bold leading-tight">
            <RoundFlag locale={locale} country={lottery.country} size="md" />
            <span className="truncate">{lottery.name}</span>
          </h3>
          {rank !== undefined && (
            <span className="font-display shrink-0 rounded-full bg-white px-2.5 py-0.5 text-xs font-extrabold text-ink shadow-sm">
              {t.card.rank(rank)}
            </span>
          )}
        </div>

        {live ? (
          <>
            <p className="relative mt-4 text-[11px] font-bold uppercase tracking-[0.18em] text-white/75">{t.common.jackpot}</p>
            <p className="font-display relative text-[3.25rem] font-extrabold leading-[0.95] tracking-tight [text-shadow:0_2px_0_rgb(0_0_0/0.15)]">
              {hasJackpot(lottery.jackpot) ? formatCompactMoney(lottery.jackpot, lottery.jackpot_currency, locale) : ui(locale).tba}
            </p>
          </>
        ) : (
          <p className="font-display relative mt-4 text-2xl font-extrabold leading-tight">{t.card.written}</p>
        )}
      </div>

      {/* Tear line */}
      <div className="perforation" aria-hidden>
        <i />
        <i />
      </div>

      {/* Stub: last draw + next draw */}
      <div className="flex flex-1 flex-col px-6 pb-6">
        {live ? (
          <>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted">{t.card.lastDraw}</p>
            {numbers.length > 0 ? (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {mainNumbers.map((n) => (
                  <LotteryBall key={n.id} number={n.number} accent={accent} size="sm" />
                ))}
                {bonusNumbers.map((n) => (
                  <LotteryBall key={n.id} number={n.number} accent={accent} size="sm" variant="bonus" bonusLabel={t.common.bonusNumber} />
                ))}
              </div>
            ) : (
              <p className="mt-2 text-sm text-muted">{t.card.comingSoon}</p>
            )}

            <div className="mt-5 flex items-center gap-2 text-sm">
              <Clock size={15} className={accent.text} />
              <span className="text-muted">{t.common.nextDraw}</span>
              <span className="font-display ml-auto font-bold text-foreground">
                <DrawCountdown at={lottery.next_draw_at} locale={locale} timeZone={drawZone(lottery)} />
              </span>
            </div>
          </>
        ) : (
          <p className="flex-1 text-sm leading-relaxed text-muted">{lottery.description}</p>
        )}

        <div className="mt-5 flex items-center gap-2 pt-1">
          {playUrl && (
            <a
              href={playUrl}
              target="_blank"
              rel="noopener"
              className="font-display relative z-20 inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-ink px-4 py-2.5 text-sm font-bold text-white transition hover:bg-rose-600"
            >
              <Ticket size={15} /> {ui(locale).playNow}
            </a>
          )}
          <span
            className={`font-display inline-flex items-center gap-1 rounded-full px-4 py-2.5 text-sm font-bold ${accent.text} ${playUrl ? '' : 'flex-1 justify-center bg-background'}`}
          >
            {live ? t.common.results : t.card.readGuide}
            <ArrowUpRight size={16} className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </article>
  )
}
