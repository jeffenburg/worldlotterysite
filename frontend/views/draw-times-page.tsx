import type { Metadata } from 'next'
import { getLotteries } from '@/lib/api'
import { upcomingDraws, weekTimes } from '@/lib/draw-schedule'
import { drawZone } from '@/lib/draw-zones'
import { formatCompactMoney, hasJackpot } from '@/lib/format'
import { alternates, INTL_LOCALE, localePath, type Locale } from '@/lib/i18n'
import { messages } from '@/lib/messages'
import { pageTitle } from '@/lib/site'
import { toolStructuredData } from '@/lib/structured-data'
import { Breadcrumb } from '@/components/breadcrumb'
import { DrawSchedule, type ScheduleRow } from '@/components/draw-schedule'
import { FaqList } from '@/components/faq-list'
import { JsonLd } from '@/components/json-ld'
import { PageHero } from '@/components/page-hero'
import { SectionHeading } from '@/components/section-heading'

const PATH = '/lottery-draw-times'
const BIG_DRAWS = ['usa-powerball', 'usa-mega-millions', 'euromillions', 'eurojackpot', 'italy-superenalotto', 'australian-powerball']

export function drawTimesMetadata(locale: Locale): Metadata {
  const t = messages(locale).drawTimes
  return { title: pageTitle(t.metaTitle), description: t.metaDescription, alternates: alternates(locale, PATH) }
}

export async function DrawTimesPage({ locale }: { locale: Locale }) {
  const t = messages(locale).drawTimes
  const lotteries = await getLotteries(locale)
  // eslint-disable-next-line react-hooks/purity -- server component; the page is rebuilt every few minutes
  const now = Date.now()

  const rows: ScheduleRow[] = lotteries
    .map((l) => ({
      slug: l.slug,
      name: l.name,
      country: l.country,
      href: localePath(locale, `/lotteries/${l.slug}`),
      timeZone: drawZone(l),
      jackpot: hasJackpot(l.jackpot) ? formatCompactMoney(l.jackpot, l.jackpot_currency, locale) : null,
      draws: upcomingDraws(l, now),
    }))
    .filter((row) => row.draws.length > 0)
  const big = BIG_DRAWS.flatMap((slug) => rows.filter((row) => row.slug === slug))
  const joinTimes = new Intl.ListFormat(INTL_LOCALE[locale], { type: 'conjunction' })

  const faqs = [
    ...t.faq.asked.flatMap(([slug, place, zone]) => {
      const row = rows.find((r) => r.slug === slug)
      if (!row) return []
      const times = joinTimes.format(weekTimes(row.draws, zone, locale).map(({ days, time }) => t.daysAt(days, time)))
      return [{ question: t.faq.where.question(row.name, place), answer: t.faq.where.answer(row.name, times, place) }]
    }),
    t.faq.change,
  ]

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-3 sm:px-6 sm:pt-8">
      <JsonLd data={toolStructuredData(t.crumb, localePath(locale, PATH), faqs, locale)} />
      <Breadcrumb current={t.crumb} locale={locale} />
      <PageHero heading={t.heading} intro={t.intro} />

      <section className="pt-10">
        <SectionHeading {...t.schedule} />
        <DrawSchedule rows={rows} builtAt={now} locale={locale} />
        <p className="mt-4 max-w-3xl text-sm text-muted">{t.note}</p>
      </section>

      {big.length > 0 && (
        <section className="pt-12">
          <SectionHeading {...t.big} />
          <div className="overflow-x-auto rounded-[1.75rem] bg-surface ring-1 ring-black/5">
            <table className="w-full min-w-[52rem] text-left text-sm">
              <thead>
                <tr className="border-b border-black/10">
                  <th scope="col" className="px-4 py-3 sm:pl-6">{t.lottery}</th>
                  {t.places.map(([place]) => (
                    <th key={place} scope="col" className="px-4 py-3">{place}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {big.map((row) => (
                  <tr key={row.slug} className="border-b border-black/5 align-top last:border-0">
                    <th scope="row" className="font-display px-4 py-3 font-bold sm:pl-6">{row.name}</th>
                    {t.places.map(([place, zone]) => (
                      <td key={place} className="px-4 py-3">
                        {weekTimes(row.draws, zone, locale, 'short').map(({ days, time }) => (
                          <span key={time} className="block">
                            <span className="font-semibold">{time}</span>
                            <span className="block text-xs text-muted">{days}</span>
                          </span>
                        ))}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <FaqList title={t.faqTitle} faqs={faqs} />
    </div>
  )
}
