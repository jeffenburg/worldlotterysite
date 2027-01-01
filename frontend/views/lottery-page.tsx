import type { Metadata } from 'next'
import Link from 'next/link'
import { Fragment, type ReactNode } from 'react'
import { notFound, redirect } from 'next/navigation'
import { ArrowRight, Calendar, ChevronRight, Clock, MapPin, SearchCheck, Sparkles, Ticket, TrendingUp } from 'lucide-react'
import { getLottery, getLotteries, getPage, getPages } from '@/lib/api'
import { alternates, countryName, countrySuffix, localePath, type Locale } from '@/lib/i18n'
import { messages } from '@/lib/messages'
import { ui } from '@/lib/messages/ui'
import { accentFor, accentPanelStyle, GOLD_HEX } from '@/lib/theme'
import { drawZone } from '@/lib/draw-zones'
import { formatCompactMoney, formatDraw, formatMoney, hasJackpot } from '@/lib/format'
import { playPath } from '@/lib/thelotter'
import { isAvailableIn, reviewSlug } from '@/lib/reviews'
import { firstDrawSameDay, fillLatest, hasLiveData, isBonusBall, isResultsFirst, numbersText, resultsPath, statsPeriod } from '@/lib/results'
import { checkerPath } from '@/lib/checker'
import { bestDescription, pageTitle } from '@/lib/site'
import { lotteryStructuredData } from '@/lib/structured-data'
import { JsonLd } from '@/components/json-ld'
import { StickyPlayBar } from '@/components/sticky-play-bar'
import { HotColdSummary } from '@/components/hot-cold-summary'
import { withHeadingIds } from '@/lib/guide'
import { LotteryBall } from '@/components/lottery-ball'
import { PrizeBreakdown } from '@/components/prize-breakdown'
import { SectionHeading } from '@/components/section-heading'
import { NumberFrequency } from '@/components/number-frequency'
import { LotteryCard } from '@/components/lottery-card'
import { DrawCountdown } from '@/components/draw-countdown'
import { NextDrawTime } from '@/components/next-draw-time'
import { Sphere } from '@/components/sphere'
import { RoundFlag } from '@/components/round-flag'

// CMS `pages` rows (matched by lottery slug) can template these sections into their content via {token} markers.
const SECTION_TOKENS = ['hero', 'latest', 'results', 'stats', 'explainer', 'related', 'hotcold', 'prizes'] as const
type SectionToken = (typeof SECTION_TOKENS)[number]

function renderTemplatedContent(content: string, sections: Partial<Record<SectionToken, ReactNode>>): ReactNode {
  const tokenPattern = new RegExp(`\\{(${SECTION_TOKENS.join('|')})\\}`, 'g')

  return content.split(tokenPattern).map((part, index) => {
    if ((SECTION_TOKENS as readonly string[]).includes(part)) {
      return <Fragment key={index}>{sections[part as SectionToken]}</Fragment>
    }
    if (!part.trim()) {
      return null
    }
    return <div key={index} className="prose prose-neutral px-3 py-3 [&_h2]:scroll-mt-28" dangerouslySetInnerHTML={{ __html: part }} />
  })
}

// A lottery without a written page in this language uses the default layout and the built-in descriptions.
async function getReview(slug: string, locale: Locale) {
  const page = await getPage(reviewSlug(slug, locale))
  return locale === 'en' || page?.page_type === `lottery_${locale}` ? page : null
}

export async function lotteryMetadata(locale: Locale, slug: string): Promise<Metadata> {
  const t = messages(locale).lottery
  const [lottery, page, pages] = await Promise.all([getLottery(slug, locale), getReview(slug, locale), getPages()])

  if (!lottery) {
    return { title: t.notFound }
  }

  const jackpot = hasJackpot(lottery.jackpot) ? formatCompactMoney(lottery.jackpot, lottery.jackpot_currency, locale) : null

  return {
    // "Results" searches belong to /results/{slug}, so this page targets jackpot / how-to-play searches.
    title: pageTitle(page?.meta_title || t.metaTitle(lottery.name)),
    // The stored lottery descriptions are mostly a few words ("Polish Lotto"), so a full sentence
    // is built unless the CMS page has a proper one.
    description: bestDescription(
      fillLatest(page?.meta_description, lottery.draws?.[0], locale),
      locale === 'en' ? lottery.description : null,
      t.metaDescription(lottery.name, countrySuffix(lottery, locale), jackpot, Boolean(lottery.thelotter_slug)),
    ),
    // Lotteries that aren't in the other languages get no hreflang links.
    alternates: isAvailableIn(lottery, 'es', pages) ? alternates(locale, `/lotteries/${lottery.slug}`) : { canonical: `/lotteries/${lottery.slug}` },
  }
}

export async function LotteryPage({ locale, slug }: { locale: Locale; slug: string }) {
  const { lottery: t, common, stats } = messages(locale)
  const [lottery, allLotteries, page] = await Promise.all([getLottery(slug, locale), getLotteries(locale), getReview(slug, locale)])

  if (!lottery) {
    notFound()
  }
  // Written-only lotteries have nothing to show in other languages until their text is translated.
  if (locale !== 'en' && !hasLiveData(lottery) && !page) {
    redirect(localePath(locale, '/lotteries'))
  }

  const accent = accentFor(lottery.slug)
  const draws = lottery.draws ?? []
  const [latestDraw, ...previousDraws] = draws
  const firstDraw = firstDrawSameDay(draws)
  // Section headings get ids so the hero's "On this page" links can jump to them.
  const { html: templateContent, headings } = withHeadingIds(page?.content?.trim() ?? '')
  const live = hasLiveData(lottery)
  const resultsFirst = isResultsFirst(lottery.slug) && Boolean(latestDraw?.numbers?.length)
  // The stored descriptions are English.
  const intro = page?.excerpt || (locale === 'en' ? lottery.description : null)
  const playUrl = playPath(lottery.thelotter_slug, 'hero', locale)
  const stickyUrl = playPath(lottery.thelotter_slug, 'sticky', locale)

  const mainNumbers = (latestDraw?.numbers ?? [])
    .filter((n) => n.type === 'main')
    .sort((a, b) => a.position - b.position)
  const otherNumbers = (latestDraw?.numbers ?? [])
    .filter(isBonusBall)
    .sort((a, b) => a.position - b.position)

  const related = allLotteries
    .filter((l) => l.id !== lottery.id)
    .sort((a, b) => (a.country === lottery.country ? -1 : 0) - (b.country === lottery.country ? -1 : 0))
    .slice(0, 3)

  // The next lotteries in the list, wrapping round at the end, so every lottery page is linked from several
  // others. Without this, search engines only reach the smaller ones through the list of all lotteries.
  const position = allLotteries.findIndex((l) => l.id === lottery.id)
  const more = [...allLotteries.slice(position + 1), ...allLotteries.slice(0, Math.max(position, 0))]
    .filter((l) => !related.includes(l))
    .slice(0, 8)

  const sections: Record<SectionToken, ReactNode> = {
    // Only shown where a CMS page places {hotcold}; the default layout below leaves it out.
    hotcold: <HotColdSummary lottery={lottery} locale={locale} />,
    // Only for lotteries with official prize tables, where a CMS page places {prizes}.
    prizes: <PrizeBreakdown lottery={lottery} locale={locale} />,
    hero: (
      <section id="lottery-hero" className="relative overflow-hidden rounded-[2rem] text-white" style={accentPanelStyle(accent)}>
        <Sphere color={accent.hex} size={260} className="float -right-20 -top-24 opacity-50" />
        <Sphere color={GOLD_HEX} size={56} className="float right-[30%] bottom-6 opacity-70 hidden sm:block" style={{ animationDelay: '-2s' }} />
        <div aria-hidden className="grain absolute inset-0" />

        <div className={`relative grid gap-5 px-5 pb-5 pt-6 sm:gap-8 sm:px-10 sm:py-12 ${live ? 'lg:grid-cols-[1.3fr_1fr] lg:items-end' : ''}`}>
          <div>
            <h1 className="font-display flex items-center gap-2.5 text-2xl font-extrabold sm:gap-3 sm:text-4xl">
              <RoundFlag locale={locale} country={lottery.country} size="lg" />
              {resultsFirst ? t.resultsHeading(lottery.name) : lottery.name}
            </h1>
            {resultsFirst ? (
              <>
                <p className="mt-4 text-xs font-bold uppercase tracking-[0.16em] text-white/75 sm:mt-6">{t.latestNumbers}</p>
                <p className="font-display mt-1 text-lg font-bold sm:text-xl">{formatDraw(latestDraw, 'long', locale)}</p>
                <div className="mt-3 flex flex-wrap items-center gap-1.5 sm:gap-3">
                  {mainNumbers.map((n) => (
                    <LotteryBall key={n.id} number={n.number} accent={accent} size="hero" />
                  ))}
                  {otherNumbers.map((n) => (
                    <LotteryBall key={n.id} number={n.number} accent={accent} size="hero" variant="bonus" bonusLabel={common.bonusNumber} />
                  ))}
                </div>
                {/* Two draws a day: people often want the one they missed. */}
                {latestDraw.draw_time && previousDraws[0] && (
                  <p className="mt-3 text-sm text-white/85">
                    {t.drawBefore(formatDraw(previousDraws[0], 'short', locale))}{' '}
                    <span className="font-display ml-1 font-bold text-white">{numbersText(previousDraws[0])}</span>
                  </p>
                )}
                {hasJackpot(lottery.jackpot) && (
                  <p className="mt-4 text-sm text-white/85">
                    {t.currentJackpot}{' '}
                    <span className="font-display ml-1 text-2xl font-extrabold text-white">{formatCompactMoney(lottery.jackpot, lottery.jackpot_currency, locale)}</span>
                  </p>
                )}
                <p className="mt-4">
                  <Link href={resultsPath(lottery.slug, locale)} className="font-display inline-flex items-center gap-1 text-sm font-bold underline-offset-4 hover:underline">
                    {t.allResultsFor(lottery.name)} <ChevronRight size={16} />
                  </Link>
                </p>
              </>
            ) : live ? (
              <>
                <p className="mt-4 text-xs font-bold uppercase tracking-[0.2em] text-white/75 sm:mt-6">{t.currentJackpot}</p>
                <p className="font-display text-[4rem] font-extrabold leading-[0.9] tracking-[-0.04em] [text-shadow:0_3px_0_rgb(0_0_0/0.15)] sm:text-[7.5rem]">
                  {hasJackpot(lottery.jackpot) ? formatCompactMoney(lottery.jackpot, lottery.jackpot_currency, locale) : ui(locale).tba}
                </p>
              </>
            ) : (
              intro && (
                <p className="mt-4 max-w-2xl text-lg leading-snug text-white/90 sm:mt-6 sm:text-2xl">{intro}</p>
              )
            )}
            {playUrl && (
              <a
                id="hero-play"
                href={playUrl}
                target="_blank"
                rel="noopener"
                className="font-display group mt-5 inline-flex sm:mt-7 items-center gap-2 rounded-full bg-white px-6 py-3.5 text-base font-extrabold text-ink sm:px-7 sm:py-4 sm:text-lg shadow-[0_12px_30px_-12px_rgb(0_0_0/0.6)] transition hover:bg-gold"
              >
                <Ticket size={20} /> {t.playNow(lottery.name)}
                <ArrowRight size={18} className="transition group-hover:translate-x-1" />
              </a>
            )}
          </div>

          {live && (
            <div className="rounded-[1.5rem] bg-white p-4 text-foreground sm:p-5 shadow-[0_20px_40px_-24px_rgb(0_0_0/0.6)]">
              <p className={`flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] ${accent.text}`}>
                <Calendar size={14} /> {common.nextDraw}
              </p>
              <div className="mt-2 sm:mt-3">
                <DrawCountdown at={lottery.next_draw_at} variant="blocks" locale={locale} timeZone={drawZone(lottery)} />
              </div>
              {lottery.next_draw_at && (
                <p className="mt-3 flex items-center gap-1.5 text-sm text-muted">
                  <Clock size={13} /> <span>
                  <NextDrawTime at={lottery.next_draw_at} timeZone={drawZone(lottery)} locale={locale} />
                </span>
                </p>
              )}
              {/* Written pages can place the full results well down the page, so the numbers are answered here too. */}
              {!resultsFirst && templateContent && latestDraw && mainNumbers.length > 0 && (
                <div className="mt-4 border-t border-black/5 pt-4">
                  <p className={`text-xs font-bold uppercase tracking-[0.16em] ${accent.text}`}>{t.latestNumbers}</p>
                  <p className="mt-1 text-sm text-muted">{formatDraw(latestDraw, 'long', locale)}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    {mainNumbers.map((n) => (
                      <LotteryBall key={n.id} number={n.number} accent={accent} size="sm" />
                    ))}
                    {otherNumbers.map((n) => (
                      <LotteryBall key={n.id} number={n.number} accent={accent} size="sm" variant="bonus" bonusLabel={common.bonusNumber} />
                    ))}
                  </div>
                  {firstDraw && <p className="mt-2 text-sm text-muted">{common.firstDraw(numbersText(firstDraw))}</p>}
                  <Link href={resultsPath(lottery.slug, locale)} className={`font-display mt-2 inline-flex items-center gap-1 text-sm font-bold ${accent.text}`}>
                    {t.allResultsFor(lottery.name)} <ChevronRight size={16} />
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>

        {headings.length > 2 && (
          <nav aria-label={common.onThisPage} className="relative border-t border-white/15 bg-black/10 px-5 py-4 sm:px-10">
            <p className="mb-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-white/60">{common.onThisPage}</p>
            <ol className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
              {headings.map((h, i) => (
                <li key={h.id} className="shrink-0">
                  <a
                    href={`#${h.id}`}
                    className="group inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-white/15 px-3 py-1.5 text-sm font-semibold text-white ring-1 ring-white/15 transition hover:bg-white hover:text-ink"
                  >
                    <span className="text-xs font-bold text-white/55 transition group-hover:text-ink/45">{i + 1}</span>
                    {h.text}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}
      </section>
    ),

    latest: latestDraw && (
      <section className="pt-10">
        <SectionHeading
          kicker={formatDraw(latestDraw, 'short', locale)}
          title={t.latestNumbers}
          description={hasJackpot(latestDraw.jackpot) ? t.drawJackpot(formatMoney(latestDraw.jackpot, latestDraw.jackpot_currency ?? lottery.jackpot_currency, locale)) : undefined}
        />
        <div className="relative overflow-hidden rounded-[1.75rem] bg-ink px-6 py-8 sm:px-8">
          <div aria-hidden className="grain absolute inset-0" />
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/2" style={{ background: `radial-gradient(60% 100% at 50% 100%, ${accent.hex}55, transparent)` }} />
          <div className="relative flex flex-wrap items-center gap-3 sm:gap-4">
            {mainNumbers.map((n, i) => (
              <LotteryBall key={n.id} number={n.number} accent={accent} size="lg" index={i} />
            ))}
            {otherNumbers.length > 0 && <span aria-hidden className="mx-1 h-10 w-px bg-white/20" />}
            {otherNumbers.map((n, i) => (
              <LotteryBall key={n.id} number={n.number} accent={accent} size="lg" variant="bonus" bonusLabel={common.bonusNumber} index={mainNumbers.length + i} />
            ))}
          </div>
          {firstDraw && <p className="relative mt-4 text-sm text-white/80">{common.firstDraw(numbersText(firstDraw))}</p>}
          {otherNumbers.length > 0 && (
            <p className="relative mt-4 flex items-center gap-2 text-xs text-white/60">
              <span className="sphere inline-block h-3 w-3" style={{ '--ball': GOLD_HEX } as React.CSSProperties} /> {common.goldBalls}
            </p>
          )}
          <div>
            <Link
              href={checkerPath(lottery.slug, locale)}
              className="font-display relative mt-5 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-2 text-sm font-bold text-white ring-1 ring-white/20 transition hover:bg-white hover:text-ink"
            >
              <SearchCheck size={16} /> {common.checkNumbers} <ChevronRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    ),

    results: previousDraws.length > 0 && (
      <section className="pt-10">
        <SectionHeading
          kicker={common.history}
          title={t.recentResults}
          action={
            <Link
              href={resultsPath(lottery.slug, locale)}
              className="font-display inline-flex items-center gap-1 rounded-full bg-surface px-4 py-2 text-sm font-bold ring-1 ring-black/5 transition hover:bg-ink hover:text-white"
            >
              {t.allResultsFor(lottery.name)} <ChevronRight size={16} />
            </Link>
          }
        />
        <div className="overflow-hidden rounded-[1.75rem] bg-surface ring-1 ring-black/5">
          {previousDraws.map((draw) => {
            const drawMain = (draw.numbers ?? []).filter((n) => n.type === 'main').sort((a, b) => a.position - b.position)
            const drawOther = (draw.numbers ?? []).filter(isBonusBall).sort((a, b) => a.position - b.position)
            return (
              <div
                key={draw.id}
                className="flex flex-col gap-3 border-b border-black/5 px-5 py-4 last:border-b-0 sm:flex-row sm:items-center sm:gap-6 sm:px-6"
              >
                <p className="font-display text-sm font-bold sm:w-32 sm:shrink-0">{formatDraw(draw, 'short', locale)}</p>
                <div className="flex flex-1 flex-wrap gap-1.5">
                  {drawMain.map((n) => (
                    <LotteryBall key={n.id} number={n.number} accent={accent} size="sm" />
                  ))}
                  {drawOther.map((n) => (
                    <LotteryBall key={n.id} number={n.number} accent={accent} size="sm" variant="bonus" bonusLabel={common.bonusNumber} />
                  ))}
                </div>
                {hasJackpot(draw.jackpot) && (
                  <p className="text-sm text-muted sm:text-right">
                    {common.jackpot} <span className="font-display font-bold text-foreground">{formatMoney(draw.jackpot, draw.jackpot_currency ?? lottery.jackpot_currency, locale)}</span>
                  </p>
                )}
              </div>
            )
          })}
        </div>
      </section>
    ),

    stats: (lottery.number_stats?.draw_count ?? 0) > 1 && (
      <section className="pt-10">
        <SectionHeading
          kicker={common.trends}
          title={t.frequency}
          description={stats.howOften(statsPeriod(lottery.number_stats, locale))}
        />
        <div className="rounded-[1.75rem] bg-surface p-6 ring-1 ring-black/5">
          <NumberFrequency lottery={lottery} locale={locale} />
        </div>
      </section>
    ),

    explainer: (
      <section className="pt-10">
        <SectionHeading kicker={t.goodToKnow} title={t.howItWorks(lottery.name)} />
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { label: t.mainNumbers, value: lottery.main_numbers_count || mainNumbers.length || '—', color: accent.hex, icon: <TrendingUp size={18} className="relative z-10" /> },
            { label: t.bonusNumbers, value: lottery.bonus_numbers_count || otherNumbers.length || '—', color: GOLD_HEX, icon: <Sparkles size={18} className="relative z-10" /> },
            { label: t.country, value: lottery.country ? countryName(lottery.country, locale) : '—', color: accent.hex, icon: <MapPin size={18} className="relative z-10" /> },
          ].map((tile) => (
            <div key={tile.label} className="flex items-center gap-4 rounded-[1.5rem] bg-surface p-5 ring-1 ring-black/5">
              <span className="sphere flex h-12 w-12 items-center justify-center text-white" style={{ '--ball': tile.color } as React.CSSProperties}>
                {tile.icon}
              </span>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted">{tile.label}</p>
                <p className="font-display text-2xl font-extrabold leading-tight">{tile.value}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    ),

    related: related.length > 0 && (
      <section className="pt-10">
        <SectionHeading
          kicker={t.explore}
          title={t.related}
          action={
            <Link href={localePath(locale, '/lotteries')} className="inline-flex items-center gap-1 text-sm font-semibold text-rose-600 hover:text-rose-700">
              {common.viewAll} <ChevronRight size={16} />
            </Link>
          }
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((l) => (
            <LotteryCard key={l.id} lottery={l} locale={locale} />
          ))}
        </div>
        {more.length > 0 && (
          <nav aria-label={t.more} className="mt-6">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">{t.more}</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {more.map((l) => (
                <li key={l.id}>
                  <Link
                    href={localePath(locale, `/lotteries/${l.slug}`)}
                    className="inline-flex items-center gap-2 rounded-full bg-surface px-3 py-1.5 text-sm font-semibold ring-1 ring-black/5 transition hover:bg-ink hover:text-white"
                  >
                    <RoundFlag locale={locale} country={l.country} size="sm" />
                    {l.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </section>
    ),
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-3 sm:px-6 sm:pt-8">
      <JsonLd data={lotteryStructuredData(lottery, page, fillLatest(page?.meta_description, latestDraw, locale) ?? undefined, locale)} />
      {templateContent
        ? renderTemplatedContent(templateContent, sections)
        : SECTION_TOKENS.filter((token) => token !== 'hotcold' && token !== 'prizes').map((token) => <Fragment key={token}>{sections[token]}</Fragment>)}
      {stickyUrl && (
        <StickyPlayBar
          watchId="hero-play"
          href={stickyUrl}
          name={t.stickyName(lottery.name)}
          jackpot={hasJackpot(lottery.jackpot) ? formatCompactMoney(lottery.jackpot, lottery.jackpot_currency, locale) : null}
          accentHex={accent.hex}
          locale={locale}
        />
      )}
    </div>
  )
}
