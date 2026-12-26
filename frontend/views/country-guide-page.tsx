import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { getLotteries } from '@/lib/api'
import type { CountryGuide } from '@/lib/country-guides'
import { upcomingDraws, weekTimes } from '@/lib/draw-schedule'
import { formatCompactMoney, hasJackpot } from '@/lib/format'
import { INTL_LOCALE, localePath } from '@/lib/i18n'
import { messages } from '@/lib/messages'
import { jackpotOdds } from '@/lib/odds'
import { pageTitle } from '@/lib/site'
import { toolStructuredData } from '@/lib/structured-data'
import { playPath } from '@/lib/thelotter'
import { Breadcrumb } from '@/components/breadcrumb'
import { FaqList } from '@/components/faq-list'
import { JsonLd } from '@/components/json-ld'
import { PageHero } from '@/components/page-hero'
import { RoundFlag } from '@/components/round-flag'
import { SectionHeading } from '@/components/section-heading'

export function countryGuideMetadata(guide: CountryGuide): Metadata {
  return { title: pageTitle(guide.metaTitle), description: guide.metaDescription, alternates: { canonical: guide.path } }
}

export async function CountryGuidePage({ guide }: { guide: CountryGuide }) {
  const { locale, timeZone } = guide
  const { common } = messages(locale)
  const all = await getLotteries(locale)
  // eslint-disable-next-line react-hooks/purity -- server component; the page is rebuilt every few minutes
  const now = Date.now()
  const joinTimes = new Intl.ListFormat(INTL_LOCALE[locale], { type: 'conjunction' })

  const cards = guide.lotteries.list.flatMap(({ slug, note }) => {
    const lottery = all.find((l) => l.slug === slug)
    if (!lottery) return []
    const times = weekTimes(upcomingDraws(lottery, now), timeZone, locale).map(({ days, time }) => guide.daysAt(days, time))
    return [{ lottery, note, times: times.length > 0 ? joinTimes.format(times) : null, odds: jackpotOdds(slug), play: playPath(lottery.thelotter_slug, 'country-guide', locale) }]
  })

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-3 sm:px-6 sm:pt-8">
      <JsonLd data={toolStructuredData(guide.crumb, guide.path, guide.faqs, locale)} />
      <Breadcrumb current={guide.crumb} locale={locale} />
      <PageHero heading={guide.heading} intro={guide.intro}>
        <p className="mt-5 text-sm text-white/70">{guide.disclosure}</p>
      </PageHero>

      {cards.length > 0 && (
        <section className="pt-10">
          <SectionHeading title={guide.lotteries.title} description={guide.lotteries.description} />
          <ul className="grid gap-4 sm:grid-cols-2">
            {cards.map(({ lottery, note, times, odds, play }) => (
              <li key={lottery.id} className="flex flex-col rounded-[1.75rem] bg-surface p-5 ring-1 ring-black/5 sm:p-6">
                <div className="flex items-start justify-between gap-4">
                  <h3 className="font-display flex items-center gap-2 text-lg font-bold">
                    <RoundFlag locale={locale} country={lottery.country} size="sm" />
                    {lottery.name}
                  </h3>
                  {hasJackpot(lottery.jackpot) && (
                    <p className="text-right">
                      <span className="block text-xs text-muted">{guide.jackpot}</span>
                      <span className="font-display block text-2xl font-extrabold tracking-tight">{formatCompactMoney(lottery.jackpot, lottery.jackpot_currency, locale)}</span>
                    </p>
                  )}
                </div>
                <div className="mt-3 space-y-1.5 text-sm leading-relaxed text-muted">
                  {times && <p className="font-semibold text-foreground">{guide.drawn(times)}</p>}
                  {odds && <p>{guide.odds(odds.toLocaleString(INTL_LOCALE[locale]))}</p>}
                  <p>{note}</p>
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
                    {guide.about(lottery.name)}
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="prose prose-neutral mt-12 max-w-3xl" dangerouslySetInnerHTML={{ __html: guide.content }} />

      <FaqList title={guide.faqTitle} faqs={guide.faqs} />
      <p className="mt-6 max-w-3xl text-sm text-muted">{guide.checked}</p>
    </div>
  )
}
