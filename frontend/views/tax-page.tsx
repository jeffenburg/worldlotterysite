import type { Metadata } from 'next'
import { getLotteries } from '@/lib/api'
import { formatMoney, hasJackpot } from '@/lib/format'
import { alternates, localePath, regionName, type Locale } from '@/lib/i18n'
import { afterTax, TAX_SOURCES, TICKETS, type Ticket } from '@/lib/lottery-tax'
import { messages } from '@/lib/messages'
import { pageTitle } from '@/lib/site'
import { toolStructuredData } from '@/lib/structured-data'
import { Breadcrumb } from '@/components/breadcrumb'
import { FaqList } from '@/components/faq-list'
import { JsonLd } from '@/components/json-ld'
import { PageHero } from '@/components/page-hero'
import { SectionHeading } from '@/components/section-heading'
import { TaxCalculator } from '@/components/tax-calculator'

const PATH = '/lottery-tax-calculator'
const EXAMPLE_PRIZE = 1_000_000

export function taxMetadata(locale: Locale): Metadata {
  const t = messages(locale).tax
  return { title: pageTitle(t.metaTitle), description: t.metaDescription, alternates: alternates(locale, PATH) }
}

export async function TaxPage({ locale }: { locale: Locale }) {
  const t = messages(locale).tax
  const lotteries = await getLotteries(locale)
  const jackpots = Object.fromEntries(
    lotteries.filter((l) => hasJackpot(l.jackpot) && TICKETS.some((ticket) => ticket.slug === l.slug)).map((l) => [l.slug, Math.round(Number(l.jackpot))]),
  )

  // One line per country, the ones that take most first.
  const countries = TICKETS.filter((ticket, i) => TICKETS.findIndex((other) => other.soldIn === ticket.soldIn) === i)
    .map((ticket) => ({ ticket, left: afterTax({ prize: EXAMPLE_PRIZE, ticket, home: '' }).paid }))
    .sort((a, b) => a.left - b.left)
  const rule = ({ rate, taxFree }: Ticket) => {
    if (rate === 0) return t.table.none
    const percent = `${Math.round(rate * 100)}%`
    return taxFree > 0 ? t.table.above(percent, formatMoney(taxFree, 'EUR', locale)) : t.table.all(percent)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-3 sm:px-6 sm:pt-8">
      <JsonLd data={toolStructuredData(t.crumb, localePath(locale, PATH), t.faqs, locale)} />
      <Breadcrumb current={t.crumb} locale={locale} />
      <PageHero heading={t.heading} intro={t.intro} />

      <section className="pt-8">
        <TaxCalculator jackpots={jackpots} locale={locale} />
        <p className="mt-4 max-w-3xl text-sm text-muted">{t.disclaimer}</p>
      </section>

      <section className="pt-12">
        <SectionHeading title={t.table.title} description={t.table.description} />
        <div className="overflow-hidden rounded-[1.75rem] bg-surface ring-1 ring-black/5">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-black/10">
                <th scope="col" className="px-4 py-3 sm:px-6">{t.table.soldIn}</th>
                <th scope="col" className="px-4 py-3">{t.table.rule}</th>
                <th scope="col" className="px-4 py-3 text-right sm:px-6">{t.table.left}</th>
              </tr>
            </thead>
            <tbody>
              {countries.map(({ ticket, left }) => (
                <tr key={ticket.soldIn} className="border-b border-black/5 last:border-0">
                  <th scope="row" className="font-display px-4 py-3 font-bold sm:px-6">{regionName(ticket.soldIn, locale)}</th>
                  <td className="px-4 py-3 text-muted">{rule(ticket)}</td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums sm:px-6">{formatMoney(left, ticket.soldIn === 'US' ? 'USD' : 'EUR', locale)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="pt-12">
        <SectionHeading title={t.home.title} />
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {t.home.items.map(([place, text]) => (
            <div key={place} className="rounded-[1.5rem] bg-surface p-5 ring-1 ring-black/5">
              <dt className="font-display font-bold">{place}</dt>
              <dd className="mt-1 text-sm leading-relaxed text-muted">{text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <FaqList title={t.faqTitle} faqs={t.faqs} />
      <p className="mt-6 text-sm text-muted">
        {t.sources}{' '}
        {TAX_SOURCES.map(({ name, url }, i) => (
          <span key={url}>
            {i > 0 && ', '}
            <a href={url} className="underline underline-offset-2">
              {name}
            </a>
          </span>
        ))}
      </p>
    </div>
  )
}
