import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight, Calendar, ChevronRight, Clock, SearchCheck, Ticket } from 'lucide-react'
import { getLotteries, getLottery, getLotteryDraws } from '@/lib/api'
import { FDJ_SLUG, getOfficialDraws, officialFor } from '@/lib/fdj'
import { hotColdPath } from '@/lib/draw-history'
import { drawZone } from '@/lib/draw-zones'
import { formatCompactMoney, formatDraw, formatNextDrawDay, formatNextDrawTime, formatMoney, hasJackpot } from '@/lib/format'
import { alternates, countryName, countrySuffix, localePath, type Locale } from '@/lib/i18n'
import { messages } from '@/lib/messages'
import { playPath } from '@/lib/thelotter'
import { firstDrawSameDay, hasLiveData, isResultsFirst, numbersText, resultsPath, splitNumbers, statsPeriod } from '@/lib/results'
import { checkerPath, pickShape } from '@/lib/checker'
import { TicketCheckerForm } from '@/components/ticket-checker-form'
import { pageTitle } from '@/lib/site'
import { resultsStructuredData } from '@/lib/structured-data'
import { JsonLd } from '@/components/json-ld'
import { accentFor, GOLD_HEX } from '@/lib/theme'
import { DrawCountdown } from '@/components/draw-countdown'
import { NextDrawTime } from '@/components/next-draw-time'
import { LotteryBall } from '@/components/lottery-ball'
import { NumberFrequency } from '@/components/number-frequency'
import { PrizeBreakdown } from '@/components/prize-breakdown'
import { RoundFlag } from '@/components/round-flag'
import { SectionHeading } from '@/components/section-heading'
import { Sphere } from '@/components/sphere'

// How far back the results of the lotteries people look up most go.
const LONG_HISTORY = 40

export async function lotteryResultsMetadata(locale: Locale, slug: string): Promise<Metadata> {
  const t = messages(locale).lotteryResults
  const lottery = await getLottery(slug, locale)

  if (!lottery) {
    return { title: t.notFound }
  }

  const latest = lottery.draws?.[0]
  const where = countrySuffix(lottery, locale)

  return {
    // e.g. "Powerball Results – Latest Winning Numbers | World Lottery"
    title: pageTitle(t.metaTitles[lottery.slug] ?? t.metaTitle(lottery.name)),
    description: latest
      ? t.metaDescription(lottery.name, where, numbersText(latest), formatDraw(latest, 'long', locale))
      : t.metaDescriptionEmpty(lottery.name, where),
    alternates: alternates(locale, `/results/${lottery.slug}`),
  }
}

export async function LotteryResultsPage({ locale, slug }: { locale: Locale; slug: string }) {
  const { lotteryResults: t, common, stats, prizes } = messages(locale)
  const [lottery, allLotteries] = await Promise.all([getLottery(slug, locale), getLotteries(locale)])

  // Lotteries with only a written page have no results to show.
  if (!lottery || !hasLiveData(lottery)) {
    notFound()
  }

  const accent = accentFor(lottery.slug)
  const hotCold = hotColdPath(lottery.slug)
  const draws = lottery.draws ?? []
  const [latest] = draws
  const firstDraw = firstDrawSameDay(draws)
  const previous = (isResultsFirst(lottery.slug) ? (await getLotteryDraws(lottery.slug)).slice(0, LONG_HISTORY + 1) : draws).filter((d) => d.id !== latest?.id)
  const official = lottery.slug === FDJ_SLUG ? await getOfficialDraws() : []
  const { main, bonus, multiplier } = splitNumbers(latest)
  const checkerShape = pickShape({ ...lottery, latest_draw: latest })
  const playHref = playPath(lottery.thelotter_slug, 'results', locale)

  // Other results pages: same country first, then by jackpot (the API's order).
  const others = allLotteries
    .filter((l) => l.id !== lottery.id && l.latest_draw)
    .sort((a, b) => Number(b.country === lottery.country) - Number(a.country === lottery.country))
    .slice(0, 12)

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-3 sm:px-6 sm:pt-8">
      <JsonLd data={resultsStructuredData(lottery, locale)} />
      <nav aria-label={common.breadcrumb} className="mb-3 flex items-center gap-1 text-sm text-muted">
        <Link href={localePath(locale, '/results')} className="transition hover:text-foreground">
          {common.results}
        </Link>
        <ChevronRight size={14} />
        <span className="truncate text-foreground">{lottery.name}</span>
      </nav>

      {/* Latest result */}
      <header className="relative isolate overflow-hidden rounded-[2rem] bg-ink text-white">
        <div aria-hidden className="absolute inset-0 -z-10" style={{ background: `radial-gradient(70% 90% at 0% 0%, ${accent.hex}55, transparent 70%)` }} />
        <div aria-hidden className="grain absolute inset-0 -z-10" />
        <Sphere color={accent.hex} size={150} className="float -right-12 -top-14 -z-10 opacity-50" />

        <div className="px-5 pb-6 pt-6 sm:px-10 sm:py-10">
          <h1 className="font-display flex items-center gap-2.5 text-[2rem] font-extrabold leading-[1] tracking-[-0.03em] sm:gap-3 sm:text-5xl">
            <RoundFlag locale={locale} country={lottery.country} size="lg" />
            {common.resultsFor(lottery.name)}
          </h1>

          {latest ? (
            <>
              <p className="mt-4 text-xs font-bold uppercase tracking-[0.16em] text-white/60 sm:mt-6">
                {t.latest} · {formatDraw(latest, 'long', locale)}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2 sm:gap-3">
                {main.map((n, i) => (
                  <LotteryBall key={n.id} number={n.number} accent={accent} size="lg" index={i} />
                ))}
                {bonus.length > 0 && <span aria-hidden className="mx-0.5 h-10 w-px bg-white/20" />}
                {bonus.map((n, i) => (
                  <LotteryBall key={n.id} number={n.number} accent={accent} size="lg" variant="bonus" bonusLabel={common.bonusNumber} index={main.length + i} />
                ))}
              </div>
              {firstDraw && <p className="mt-3 text-sm text-white/80">{common.firstDraw(numbersText(firstDraw))}</p>}
              {multiplier && (
                <p className="font-display mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-sm font-bold ring-1 ring-white/15">
                  Power Play <span className="text-gold">{multiplier.number}×</span>
                </p>
              )}
              {bonus.length > 0 && (
                <p className="mt-3 flex items-center gap-2 text-xs text-white/55">
                  <span className="sphere inline-block h-3 w-3" style={{ '--ball': GOLD_HEX } as React.CSSProperties} /> {common.goldBalls}
                </p>
              )}
              {hasJackpot(latest.jackpot) && (
                <p className="mt-4 text-sm text-white/70">
                  {t.drawJackpot}{' '}
                  <span className="font-display font-bold text-white">{formatMoney(latest.jackpot, latest.jackpot_currency ?? lottery.jackpot_currency, locale)}</span>
                </p>
              )}
              <div>
                <Link
              href="#check"
              className="font-display mt-5 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-2 text-sm font-bold text-white ring-1 ring-white/20 transition hover:bg-white hover:text-ink"
            >
              <SearchCheck size={16} /> {common.checkNumbers} <ChevronRight size={16} />
            </Link>
              </div>
            </>
          ) : (
            <p className="mt-4 text-white/70">{t.none(lottery.name)}</p>
          )}
        </div>

        {/* Next draw strip */}
        <div className="flex flex-col gap-4 border-t border-white/10 bg-white/[0.04] px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-10">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-white/60">
              <Calendar size={13} /> {common.nextDraw}
              {hasJackpot(lottery.jackpot) && (
                <span className="font-display ml-1 normal-case tracking-normal text-gold">
                  · {t.nextJackpot(formatCompactMoney(lottery.jackpot, lottery.jackpot_currency, locale))}
                </span>
              )}
            </p>
            <div className="mt-2 text-white">
              <DrawCountdown at={lottery.next_draw_at} variant="blocks" locale={locale} timeZone={drawZone(lottery)} />
            </div>
            {lottery.next_draw_at && (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-white/55">
                <Clock size={12} /> <span>
                  <NextDrawTime at={lottery.next_draw_at} timeZone={drawZone(lottery)} locale={locale} />
                </span>
              </p>
            )}
          </div>
          {playHref && (
            <a
              href={playHref}
              target="_blank"
              rel="noopener"
              className="font-display group inline-flex items-center justify-center gap-2 rounded-full bg-rose-500 px-6 py-3.5 text-base font-bold text-white transition hover:bg-rose-400"
            >
              <Ticket size={18} /> {common.play(lottery.name)}
              <ArrowRight size={16} className="transition group-hover:translate-x-1" />
            </a>
          )}
        </div>
      </header>

      <PrizeBreakdown lottery={lottery} locale={locale} />

      {/* Did you win? The checker, already set to this lottery. */}
      {checkerShape && (
        <section id="check" className="scroll-mt-28 pt-12">
          <SectionHeading
            kicker={t.check.kicker}
            title={t.check.title(lottery.name)}
            description={t.check.description(lottery.name)}
            action={
              <Link href={checkerPath(lottery.slug, locale)} className={`font-display inline-flex items-center gap-1 text-sm font-bold ${accent.text}`}>
                {t.check.open} <ChevronRight size={16} />
              </Link>
            }
          />
          <div className="max-w-2xl">
            <TicketCheckerForm
              lotteries={[{ slug: lottery.slug, name: lottery.name, country: lottery.country, shape: checkerShape }]}
              selected={lottery.slug}
              main={[]}
              extra={[]}
              locked
              locale={locale}
            />
          </div>
        </section>
      )}

      {/* Previous results */}
      {previous.length > 0 && (
        <section className="pt-12">
          <SectionHeading kicker={common.history} title={t.previous(lottery.name)} />
          <div className="overflow-hidden rounded-[1.75rem] bg-surface ring-1 ring-black/5">
            {previous.map((draw) => {
              const numbers = splitNumbers(draw)
              const second = officialFor(official, draw)?.second
              return (
                <div key={draw.id} className="flex flex-col gap-3 border-b border-black/5 px-5 py-4 last:border-b-0 sm:flex-row sm:items-center sm:gap-6 sm:px-6">
                  <p className="font-display text-sm font-bold sm:w-40 sm:shrink-0">{formatDraw(draw, 'short', locale)}</p>
                  <div className="flex flex-1 flex-wrap gap-1.5">
                    {numbers.main.map((n) => (
                      <LotteryBall key={n.id} number={n.number} accent={accent} size="sm" />
                    ))}
                    {numbers.bonus.map((n) => (
                      <LotteryBall key={n.id} number={n.number} accent={accent} size="sm" variant="bonus" bonusLabel={common.bonusNumber} />
                    ))}
                    {second && (
                      <p className="w-full text-sm text-muted">
                        {prizes.secondShort}: <span className="font-semibold text-foreground">{second.numbers.join(', ')}</span>
                      </p>
                    )}
                  </div>
                  {numbers.multiplier && (
                    <span className="font-display text-xs font-bold text-muted">Power Play {numbers.multiplier.number}×</span>
                  )}
                  {hasJackpot(draw.jackpot) && (
                    <p className="text-sm text-muted sm:text-right">
                      {common.jackpot}{' '}
                      <span className="font-display font-bold text-foreground">{formatMoney(draw.jackpot, draw.jackpot_currency ?? lottery.jackpot_currency, locale)}</span>
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        </section>
      )}

      {/* Hot numbers */}
      {(lottery.number_stats?.draw_count ?? 0) > 1 && (
        <section className="pt-12">
          <SectionHeading
            kicker={common.trends}
            title={t.mostDrawn(lottery.name)}
            description={stats.howOften(statsPeriod(lottery.number_stats, locale))}
            action={
              hotCold ? (
                <Link href={localePath(locale, hotCold)} className={`font-display inline-flex items-center gap-1 text-sm font-bold ${accent.text}`}>
                  {t.hotCold} <ChevronRight size={16} />
                </Link>
              ) : undefined
            }
          />
          <div className="rounded-[1.75rem] bg-surface p-6 ring-1 ring-black/5">
            <NumberFrequency lottery={lottery} locale={locale} />
          </div>
        </section>
      )}

      {/* Short, factual copy for searchers */}
      <section className="pt-12">
        <div className="rounded-[1.75rem] bg-surface p-6 ring-1 ring-black/5 sm:p-8">
          <h2 className="font-display text-2xl font-extrabold">{t.about(lottery.name)}</h2>
          <div className="mt-3 space-y-3 leading-relaxed text-muted">
            <p>
              {t.aboutText(lottery.name, lottery.country && countryName(lottery.country, locale))}
              {latest && ` ${t.aboutLatest(lottery.name, numbersText(latest), formatDraw(latest, 'long', locale))}`}
            </p>
            {lottery.next_draw_at && (
              <p>
                {t.aboutNext(
                  lottery.name,
                  formatNextDrawDay(lottery.next_draw_at, drawZone(lottery), locale),
                  formatNextDrawTime(lottery.next_draw_at, drawZone(lottery), locale),
                  hasJackpot(lottery.jackpot) ? formatMoney(lottery.jackpot, lottery.jackpot_currency, locale) : null,
                )}
              </p>
            )}
          </div>
          <Link
            href={localePath(locale, `/lotteries/${lottery.slug}`)}
            className={`font-display mt-5 inline-flex items-center gap-1 text-sm font-bold ${accent.text}`}
          >
            {t.more(lottery.name)} <ChevronRight size={16} />
          </Link>
        </div>
      </section>

      {/* Other results pages */}
      {others.length > 0 && (
        <section className="pt-12">
          <SectionHeading
            {...t.others}
            action={
              <Link
                href={localePath(locale, '/results')}
                className="font-display inline-flex items-center gap-1 rounded-full bg-surface px-4 py-2 text-sm font-bold ring-1 ring-black/5 transition hover:bg-ink hover:text-white"
              >
                {common.allResults} <ChevronRight size={16} />
              </Link>
            }
          />
          <div className="flex flex-wrap gap-2">
            {others.map((l) => (
              <Link
                key={l.id}
                href={resultsPath(l.slug, locale)}
                className="inline-flex items-center gap-2 rounded-full bg-surface px-4 py-2 text-sm font-semibold ring-1 ring-black/5 transition hover:bg-ink hover:text-white"
              >
                <RoundFlag locale={locale} country={l.country} size="sm" />
                {common.resultsFor(l.name)}
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
