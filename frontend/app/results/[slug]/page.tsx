import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight, Calendar, ChevronRight, Clock, SearchCheck, Ticket } from 'lucide-react'
import { getLotteries, getLottery } from '@/lib/api'
import { formatCompactMoney, formatDrawDate, formatDrawDay, formatDrawTime, formatMoney, hasJackpot } from '@/lib/format'
import { hasLiveData, numbersText, resultsPath, splitNumbers, statsPeriod } from '@/lib/results'
import { checkerPath, pickShape } from '@/lib/checker'
import { TicketCheckerForm } from '@/components/ticket-checker-form'
import { pageTitle } from '@/lib/site'
import { resultsStructuredData } from '@/lib/structured-data'
import { JsonLd } from '@/components/json-ld'
import { accentFor, GOLD_HEX } from '@/lib/theme'
import { DrawCountdown } from '@/components/draw-countdown'
import { LotteryBall } from '@/components/lottery-ball'
import { NumberFrequency } from '@/components/number-frequency'
import { RoundFlag } from '@/components/round-flag'
import { SectionHeading } from '@/components/section-heading'
import { Sphere } from '@/components/sphere'

// No pages are built ahead of time: each one is built on its first visit, then served from the
// cache and rebuilt in the background at most every 5 minutes (ISR; see API_REVALIDATE_SECONDS).
export function generateStaticParams() {
  return []
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const lottery = await getLottery(slug)

  if (!lottery) {
    return { title: 'Results not found' }
  }

  const latest = lottery.draws?.[0]
  const where = lottery.country && !lottery.name.toLowerCase().includes(lottery.country.toLowerCase()) ? ` (${lottery.country})` : ''

  return {
    // e.g. "Powerball Results – Latest Winning Numbers | World Lottery"
    title: pageTitle(`${lottery.name} Results – Latest Winning Numbers`),
    description: latest
      ? `Latest ${lottery.name} result${where}: ${numbersText(latest)}, drawn ${formatDrawDay(latest.draw_date, 'long')}. See previous winning numbers, jackpots and the next draw.`
      : `${lottery.name} results${where}: winning numbers, jackpots and next draw times, updated after every draw.`,
    alternates: { canonical: `/results/${lottery.slug}` },
  }
}

export default async function LotteryResultsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const [lottery, allLotteries] = await Promise.all([getLottery(slug), getLotteries()])

  // Lotteries with only a written page have no results to show.
  if (!lottery || !hasLiveData(lottery)) {
    notFound()
  }

  const accent = accentFor(lottery.slug)
  const draws = lottery.draws ?? []
  const [latest, ...previous] = draws
  const { main, bonus, multiplier } = splitNumbers(latest)
  const checkerShape = pickShape({ ...lottery, latest_draw: latest })
  const playHref = lottery.thelotter_slug ? `/go/${lottery.thelotter_slug}/results` : null

  // Other results pages: same country first, then by jackpot (the API's order).
  const others = allLotteries
    .filter((l) => l.id !== lottery.id && l.latest_draw)
    .sort((a, b) => Number(b.country === lottery.country) - Number(a.country === lottery.country))
    .slice(0, 12)

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-3 sm:px-6 sm:pt-8">
      <JsonLd data={resultsStructuredData(lottery)} />
      <nav aria-label="Breadcrumb" className="mb-3 flex items-center gap-1 text-sm text-muted">
        <Link href="/results" className="transition hover:text-foreground">
          Results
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
            <RoundFlag country={lottery.country} size="lg" />
            {lottery.name} results
          </h1>

          {latest ? (
            <>
              <p className="mt-4 text-xs font-bold uppercase tracking-[0.16em] text-white/60 sm:mt-6">
                Latest result · {formatDrawDay(latest.draw_date, 'long')}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2 sm:gap-3">
                {main.map((n, i) => (
                  <LotteryBall key={n.id} number={n.number} accent={accent} size="lg" index={i} />
                ))}
                {bonus.length > 0 && <span aria-hidden className="mx-0.5 h-10 w-px bg-white/20" />}
                {bonus.map((n, i) => (
                  <LotteryBall key={n.id} number={n.number} accent={accent} size="lg" variant="bonus" index={main.length + i} />
                ))}
              </div>
              {multiplier && (
                <p className="font-display mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-sm font-bold ring-1 ring-white/15">
                  Power Play <span className="text-gold">{multiplier.number}×</span>
                </p>
              )}
              {bonus.length > 0 && (
                <p className="mt-3 flex items-center gap-2 text-xs text-white/55">
                  <span className="sphere inline-block h-3 w-3" style={{ '--ball': GOLD_HEX } as React.CSSProperties} /> Gold balls are bonus numbers
                </p>
              )}
              {hasJackpot(latest.jackpot) && (
                <p className="mt-4 text-sm text-white/70">
                  Jackpot for this draw:{' '}
                  <span className="font-display font-bold text-white">{formatMoney(latest.jackpot, latest.jackpot_currency ?? lottery.jackpot_currency)}</span>
                </p>
              )}
              <div>
                <Link
              href="#check"
              className="font-display mt-5 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-2 text-sm font-bold text-white ring-1 ring-white/20 transition hover:bg-white hover:text-ink"
            >
              <SearchCheck size={16} /> Check my numbers <ChevronRight size={16} />
            </Link>
              </div>
            </>
          ) : (
            <p className="mt-4 text-white/70">No {lottery.name} results yet. Check back after the next draw.</p>
          )}
        </div>

        {/* Next draw strip */}
        <div className="flex flex-col gap-4 border-t border-white/10 bg-white/[0.04] px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-10">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-white/60">
              <Calendar size={13} /> Next draw
              {hasJackpot(lottery.jackpot) && (
                <span className="font-display ml-1 normal-case tracking-normal text-gold">
                  · {formatCompactMoney(lottery.jackpot, lottery.jackpot_currency)} jackpot
                </span>
              )}
            </p>
            <div className="mt-2 text-white">
              <DrawCountdown at={lottery.next_draw_at} variant="blocks" />
            </div>
            {lottery.next_draw_at && (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-white/55">
                <Clock size={12} /> {formatDrawDate(lottery.next_draw_at)} · {formatDrawTime(lottery.next_draw_at)}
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
              <Ticket size={18} /> Play {lottery.name}
              <ArrowRight size={16} className="transition group-hover:translate-x-1" />
            </a>
          )}
        </div>
      </header>

      {/* Did you win? The checker, already set to this lottery. */}
      {checkerShape && (
        <section id="check" className="scroll-mt-28 pt-12">
          <SectionHeading
            kicker="Did you win?"
            title={`Check your ${lottery.name} numbers`}
            description={`Enter your numbers to see every ${lottery.name} draw they matched, best matches first.`}
            action={
              <Link href={checkerPath(lottery.slug)} className={`font-display inline-flex items-center gap-1 text-sm font-bold ${accent.text}`}>
                Open the full checker <ChevronRight size={16} />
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
            />
          </div>
        </section>
      )}

      {/* Previous results */}
      {previous.length > 0 && (
        <section className="pt-12">
          <SectionHeading kicker="History" title={`Previous ${lottery.name} results`} />
          <div className="overflow-hidden rounded-[1.75rem] bg-surface ring-1 ring-black/5">
            {previous.map((draw) => {
              const numbers = splitNumbers(draw)
              return (
                <div key={draw.id} className="flex flex-col gap-3 border-b border-black/5 px-5 py-4 last:border-b-0 sm:flex-row sm:items-center sm:gap-6 sm:px-6">
                  <p className="font-display text-sm font-bold sm:w-40 sm:shrink-0">{formatDrawDay(draw.draw_date)}</p>
                  <div className="flex flex-1 flex-wrap gap-1.5">
                    {numbers.main.map((n) => (
                      <LotteryBall key={n.id} number={n.number} accent={accent} size="sm" />
                    ))}
                    {numbers.bonus.map((n) => (
                      <LotteryBall key={n.id} number={n.number} accent={accent} size="sm" variant="bonus" />
                    ))}
                  </div>
                  {numbers.multiplier && (
                    <span className="font-display text-xs font-bold text-muted">Power Play {numbers.multiplier.number}×</span>
                  )}
                  {hasJackpot(draw.jackpot) && (
                    <p className="text-sm text-muted sm:text-right">
                      Jackpot{' '}
                      <span className="font-display font-bold text-foreground">{formatMoney(draw.jackpot, draw.jackpot_currency ?? lottery.jackpot_currency)}</span>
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
            kicker="Trends"
            title={`Most drawn ${lottery.name} numbers`}
            description={`How often each number has come up ${statsPeriod(lottery.number_stats)}.`}
            action={
              lottery.slug === 'usa-powerball' ? (
                <Link href="/powerball-hot-cold-numbers" className={`font-display inline-flex items-center gap-1 text-sm font-bold ${accent.text}`}>
                  All hot and cold numbers <ChevronRight size={16} />
                </Link>
              ) : undefined
            }
          />
          <div className="rounded-[1.75rem] bg-surface p-6 ring-1 ring-black/5">
            <NumberFrequency lottery={lottery} />
          </div>
        </section>
      )}

      {/* Short, factual copy for searchers */}
      <section className="pt-12">
        <div className="rounded-[1.75rem] bg-surface p-6 ring-1 ring-black/5 sm:p-8">
          <h2 className="font-display text-2xl font-extrabold">About {lottery.name} results</h2>
          <div className="mt-3 space-y-3 leading-relaxed text-muted">
            <p>
              We publish the latest {lottery.name} winning numbers here shortly after each draw
              {lottery.country ? `, alongside results for other lotteries in ${lottery.country} and around the world` : ''}.
              {latest && <> The most recent {lottery.name} result was {numbersText(latest)} on {formatDrawDay(latest.draw_date, 'long')}.</>}
            </p>
            {lottery.next_draw_at && (
              <p>
                The next {lottery.name} draw is on {formatDrawDate(lottery.next_draw_at)}
                {hasJackpot(lottery.jackpot) ? <> with an estimated jackpot of {formatMoney(lottery.jackpot, lottery.jackpot_currency)}</> : null}.
              </p>
            )}
          </div>
          <Link
            href={`/lotteries/${lottery.slug}`}
            className={`font-display mt-5 inline-flex items-center gap-1 text-sm font-bold ${accent.text}`}
          >
            More about {lottery.name} <ChevronRight size={16} />
          </Link>
        </div>
      </section>

      {/* Other results pages */}
      {others.length > 0 && (
        <section className="pt-12">
          <SectionHeading
            kicker="Keep checking"
            title="More lottery results"
            action={
              <Link
                href="/results"
                className="font-display inline-flex items-center gap-1 rounded-full bg-surface px-4 py-2 text-sm font-bold ring-1 ring-black/5 transition hover:bg-ink hover:text-white"
              >
                All results <ChevronRight size={16} />
              </Link>
            }
          />
          <div className="flex flex-wrap gap-2">
            {others.map((l) => (
              <Link
                key={l.id}
                href={resultsPath(l.slug)}
                className="inline-flex items-center gap-2 rounded-full bg-surface px-4 py-2 text-sm font-semibold ring-1 ring-black/5 transition hover:bg-ink hover:text-white"
              >
                <RoundFlag country={l.country} size="sm" />
                {l.name} results
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
