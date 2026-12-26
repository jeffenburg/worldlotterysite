import Link from 'next/link'
import { ArrowRight, ChevronRight } from 'lucide-react'
import { localePath, type Locale } from '@/lib/i18n'
import { messages } from '@/lib/messages'
import type { Lottery } from '@/lib/types'
import { accentFor, SPHERE_HEXES } from '@/lib/theme'
import { drawZone } from '@/lib/draw-zones'
import { formatCompactMoney, formatUSD, hasJackpot } from '@/lib/format'
import { DrawCountdown } from './draw-countdown'
import { RoundFlag } from './round-flag'
import { Sphere } from './sphere'

// Scattered decorative balls: [colour index, size px, position classes, float delay s, extra classes]
const SPHERES: [number, number, string, number, string][] = [
  [0, 120, '-left-10 bottom-10', 0, 'opacity-90'],
  [6, 64, 'left-[38%] -top-6', 1.5, 'opacity-80'],
  [3, 46, 'right-[8%] bottom-6', 0.8, 'opacity-90'],
  [2, 180, '-right-16 -top-20', 2.2, 'opacity-30 blur-[2px]'],
  [4, 28, 'left-[46%] bottom-[18%]', 3, 'opacity-70 hidden lg:block'],
  [5, 38, 'left-[8%] top-[14%]', 1.1, 'opacity-60 blur-[1px] hidden sm:block'],
]

export function HomeHero({ lotteries, locale = 'en' }: { lotteries: Lottery[]; locale?: Locale }) {
  const t = messages(locale).home
  const board = lotteries.filter((l) => hasJackpot(l.jackpot)).slice(0, 5)
  const combinedUsd = lotteries.reduce((sum, l) => sum + (l.jackpot_usd ? parseFloat(l.jackpot_usd) : 0), 0)

  return (
    <section className="relative isolate overflow-hidden rounded-[2rem] bg-ink text-white">
      {/* Stage lighting */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{
          backgroundImage:
            'radial-gradient(60% 70% at 15% 0%, rgb(244 63 94 / 0.38), transparent 70%), radial-gradient(50% 60% at 100% 100%, rgb(99 102 241 / 0.35), transparent 70%), radial-gradient(40% 40% at 70% 20%, rgb(255 197 61 / 0.12), transparent 70%)',
        }}
      />
      <div aria-hidden className="grain absolute inset-0 -z-10" />
      {SPHERES.map(([c, size, pos, delay, extra], i) => (
        <Sphere
          key={i}
          color={SPHERE_HEXES[c % SPHERE_HEXES.length]}
          size={size}
          className={`float -z-10 ${pos} ${extra}`}
          style={{ animationDelay: `-${delay}s` }}
        />
      ))}

      <div className="grid gap-5 px-5 pb-5 pt-6 sm:gap-10 sm:px-10 sm:py-14 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-center lg:gap-12">
        {/* Pitch */}
        <div className="min-w-0">
          {/* The Spanish lines are longer, so they need a smaller size to stay on one line each. */}
          <h1
            className={`font-display text-[2.35rem] font-extrabold leading-[0.95] tracking-[-0.035em] ${locale === 'en' ? 'sm:text-7xl' : 'sm:text-[3.25rem]'}`}
          >
            {t.hero[0]}
            <br />
            {t.hero[1]}
            <br />
            <span className="relative inline-block text-gold">
              {t.hero[2]}
              <svg
                aria-hidden
                viewBox="0 0 300 18"
                preserveAspectRatio="none"
                className="absolute -bottom-2 left-0 h-3 w-full text-rose-500"
              >
                <path d="M3 13 C 60 4, 120 4, 170 9 S 260 15, 297 5" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
              </svg>
            </span>
          </h1>
          <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white/85 ring-1 ring-white/15 backdrop-blur sm:mt-7 sm:px-3.5 sm:py-1.5 sm:text-sm">
            <span className="live-dot h-2 w-2 rounded-full bg-emerald-400" />
            {messages(locale).common.lotteryCount(lotteries.length)}
          </p>
          <p className="mt-5 hidden max-w-md text-lg sm:block leading-relaxed text-white/70">
            {t.heroText}
          </p>
          <div className="mt-7 hidden flex-wrap items-center gap-3 sm:flex">
            <Link
              href="#featured"
              className="font-display group inline-flex items-center gap-2 rounded-full bg-rose-500 px-6 py-3.5 text-base font-bold text-white shadow-[0_10px_30px_-10px_rgb(244_63_94/0.8)] transition hover:bg-rose-400"
            >
              {t.heroBiggest}
              <ArrowRight size={18} className="transition group-hover:translate-x-1" />
            </Link>
            <Link
              href={localePath(locale, '/lotteries')}
              className="font-display inline-flex items-center rounded-full px-5 py-3.5 text-base font-bold text-white ring-1 ring-white/25 transition hover:bg-white/10"
            >
              {t.heroBrowse}
            </Link>
          </div>
        </div>

        {/* Jackpot board */}
        {board.length > 0 && (
          <div className="-mx-3 min-w-0 sm:mx-0 rounded-[1.5rem] bg-white/[0.06] p-1.5 ring-1 ring-white/12 backdrop-blur-md">
            <div className="flex items-center justify-between gap-3 px-3 pb-2 pt-3 sm:px-4">
              <p className="font-display text-sm font-bold uppercase tracking-[0.16em] text-white/60">{t.board}</p>
              {combinedUsd > 0 && (
                <p className="text-xs text-white/60">
                  <span className="font-display font-bold text-white">{formatUSD(combinedUsd, locale)}</span> {t.upForGrabs}
                </p>
              )}
            </div>
            <ol className="space-y-1">
              {board.map((l, i) => {
                const accent = accentFor(l.slug)
                return (
                  <li key={l.id}>
                    <Link
                      href={localePath(locale, `/lotteries/${l.slug}`)}
                      className="group flex items-center gap-2.5 rounded-2xl px-2.5 py-2.5 sm:gap-3 sm:px-3 sm:py-3 transition hover:bg-white/[0.08]"
                    >
                      <span
                        className="font-display flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-extrabold text-white"
                        style={{ background: i === 0 ? '#ffc53d' : accent.from, color: i === 0 ? '#1d1530' : undefined }}
                      >
                        {i + 1}
                      </span>
                      <RoundFlag locale={locale} country={l.country} size="md" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold">{l.name}</span>
                        <span className="block truncate text-xs text-white/55">
                          {messages(locale).common.nextDraw} <DrawCountdown at={l.next_draw_at} locale={locale} timeZone={drawZone(l)} />
                        </span>
                      </span>
                      <span
                        className={`font-display shrink-0 font-extrabold tracking-tight ${i === 0 ? 'text-2xl text-gold sm:text-3xl' : 'text-lg text-white sm:text-xl'}`}
                      >
                        {formatCompactMoney(l.jackpot, l.jackpot_currency, locale)}
                      </span>
                      <ChevronRight size={16} className="hidden shrink-0 text-white/40 transition group-hover:translate-x-0.5 group-hover:text-white sm:block" />
                    </Link>
                  </li>
                )
              })}
            </ol>
            <Link
              href={localePath(locale, '/lotteries')}
              className="font-display mt-1 flex items-center justify-center gap-1 rounded-2xl px-3 py-2.5 text-sm font-bold text-white/70 transition hover:bg-white/[0.08] hover:text-white sm:hidden"
            >
              {t.seeAll(lotteries.length)} <ChevronRight size={16} />
            </Link>
          </div>
        )}
      </div>
    </section>
  )
}
