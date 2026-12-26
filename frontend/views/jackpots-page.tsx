import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { getLotteries, getLotteryDraws } from '@/lib/api'
import { formatCompactMoney, formatDrawDay, formatUSD, hasJackpot } from '@/lib/format'
import { alternates, INTL_LOCALE, localePath, type Locale } from '@/lib/i18n'
import { messages } from '@/lib/messages'
import { jackpotOdds } from '@/lib/odds'
import { jackpotRun, type JackpotRun } from '@/lib/rollovers'
import { pageTitle } from '@/lib/site'
import { toolStructuredData } from '@/lib/structured-data'
import { playPath } from '@/lib/thelotter'
import type { Lottery } from '@/lib/types'
import { Breadcrumb } from '@/components/breadcrumb'
import { FaqList } from '@/components/faq-list'
import { JsonLd } from '@/components/json-ld'
import { PageHero } from '@/components/page-hero'
import { RoundFlag } from '@/components/round-flag'
import { SectionHeading } from '@/components/section-heading'

const PATH = '/biggest-lottery-jackpots'
// "Has the ... jackpot been won?" is answered for these.
const ASKED = ['usa-powerball', 'usa-mega-millions', 'euromillions', 'eurojackpot', 'italy-superenalotto']

const ranked = (lotteries: Lottery[]) =>
  lotteries.filter((l) => hasJackpot(l.jackpot) && hasJackpot(l.jackpot_usd)).sort((a, b) => Number(b.jackpot_usd) - Number(a.jackpot_usd))

const amountOf = (l: Lottery, locale: Locale) => formatCompactMoney(l.jackpot, l.jackpot_currency, locale)

export async function jackpotsMetadata(locale: Locale): Promise<Metadata> {
  const t = messages(locale).jackpots
  const top = ranked(await getLotteries(locale)).slice(0, 3)
  return {
    title: pageTitle(t.metaTitle),
    description: t.metaDescription(top.map((l) => `${l.name} ${amountOf(l, locale)}`).join(', ')),
    alternates: alternates(locale, PATH),
  }
}

export async function JackpotsPage({ locale }: { locale: Locale }) {
  const { jackpots: t, common } = messages(locale)
  const lotteries = ranked(await getLotteries(locale))
  const runs = new Map<string, JackpotRun | null>()
  // A few at a time, so rebuilding this page doesn't flood the API.
  for (let i = 0; i < lotteries.length; i += 6) {
    await Promise.all(lotteries.slice(i, i + 6).map(async (l) => runs.set(l.slug, jackpotRun(l, await getLotteryDraws(l.slug)))))
  }

  const number = (n: number) => n.toLocaleString(INTL_LOCALE[locale])
  const day = (date: string) => formatDrawDay(date, false, locale)
  const lastWon = (run: JackpotRun) => run.lastWon && t.lastWon(formatCompactMoney(run.lastWon.amount, run.lastWon.currency, locale), day(run.lastWon.date))

  const [first, second] = lotteries
  const justWon = lotteries.filter((l) => runs.get(l.slug)?.rollovers === 0 && runs.get(l.slug)?.lastWon)
  // The top jackpot against the easiest one of at least $1 million.
  const easiest = lotteries
    .filter((l) => jackpotOdds(l.slug) && Number(l.jackpot_usd) >= 1_000_000)
    .sort((a, b) => jackpotOdds(a.slug)! - jackpotOdds(b.slug)!)[0]
  const hardest = lotteries.find((l) => jackpotOdds(l.slug))

  const faqs = [
    ...(first && second ? [{ question: t.faq.biggest.question, answer: t.faq.biggest.answer(first.name, amountOf(first, locale), second.name, amountOf(second, locale)) }] : []),
    ...ASKED.flatMap((slug) => {
      const lottery = lotteries.find((l) => l.slug === slug)
      const run = runs.get(slug)
      if (!lottery || !run) return []
      const next = amountOf(lottery, locale)
      const answer =
        run.rollovers === 0 && run.lastWon
          ? t.faq.won.yes(formatCompactMoney(run.lastWon.amount, run.lastWon.currency, locale), day(run.lastWon.date), next)
          : t.faq.won.no(run.rollovers, run.atLeast, next, lastWon(run))
      return [{ question: t.faq.won.question(lottery.name), answer }]
    }),
  ]

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-3 sm:px-6 sm:pt-8">
      <JsonLd data={toolStructuredData(t.crumb, localePath(locale, PATH), faqs, locale)} />
      <Breadcrumb current={t.crumb} locale={locale} />
      <PageHero heading={t.heading} intro={t.intro}>
        {first && <p className="font-display mt-5 text-xl font-bold text-gold sm:text-2xl">{t.top(first.name, amountOf(first, locale))}</p>}
      </PageHero>

      <section className="pt-10">
        <SectionHeading {...t.list} />
        <ol className="overflow-hidden rounded-[1.75rem] bg-surface ring-1 ring-black/5">
          {lotteries.map((l, i) => {
            const run = runs.get(l.slug)
            const odds = jackpotOdds(l.slug)
            const play = playPath(l.thelotter_slug, 'jackpots', locale)
            return (
              <li key={l.id} className="grid grid-cols-[1.75rem_1fr_auto] items-center gap-x-3 gap-y-1 border-b border-black/5 px-4 py-4 last:border-0 sm:grid-cols-[2.25rem_1fr_auto_auto] sm:gap-x-5 sm:px-6">
                <span className="font-display text-lg font-extrabold tabular-nums text-muted">{i + 1}</span>
                <div className="min-w-0">
                  <Link href={localePath(locale, `/lotteries/${l.slug}`)} className="font-display flex items-center gap-2 font-bold hover:underline">
                    <RoundFlag locale={locale} country={l.country} size="sm" />
                    <span>{l.name}</span>
                  </Link>
                  <p className="mt-1 text-xs leading-relaxed text-muted sm:text-sm">
                    {[
                      run && run.rollovers > 0 && t.rolled(run.rollovers, run.atLeast),
                      run && lastWon(run),
                      odds && t.odds(number(odds)),
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-display text-xl font-extrabold tracking-tight sm:text-2xl">{amountOf(l, locale)}</p>
                  {l.jackpot_currency !== 'USD' && <p className="text-xs text-muted">{t.about(formatUSD(l.jackpot_usd, locale))}</p>}
                </div>
                {play && (
                  <a
                    href={play}
                    target="_blank"
                    rel="noopener sponsored"
                    aria-label={common.play(l.name)}
                    className="font-display col-start-3 inline-flex items-center justify-center gap-1 justify-self-end rounded-full bg-rose-500 px-4 py-2 text-sm font-bold text-white transition hover:bg-rose-600 sm:col-start-4"
                  >
                    {common.playShort} <ArrowRight size={14} />
                  </a>
                )}
              </li>
            )
          })}
        </ol>
      </section>

      {justWon.length > 0 && (
        <section className="pt-12">
          <SectionHeading {...t.fresh} />
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {justWon.map((l) => (
              <li key={l.id} className="rounded-[1.5rem] bg-surface p-5 ring-1 ring-black/5">
                <Link href={localePath(locale, `/results/${l.slug}`)} className="font-display flex items-center gap-2 font-bold hover:underline">
                  <RoundFlag locale={locale} country={l.country} size="sm" />
                  {l.name}
                </Link>
                <p className="mt-2 text-sm text-muted">{lastWon(runs.get(l.slug)!)}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="grid gap-4 pt-12 lg:grid-cols-2">
        {hardest && easiest && hardest !== easiest && (
          <div className="rounded-[1.75rem] bg-surface p-6 ring-1 ring-black/5 sm:p-8">
            <h2 className="font-display text-2xl font-extrabold">{t.value.title}</h2>
            <p className="mt-3 leading-relaxed text-muted">
              {t.value.text(hardest.name, number(jackpotOdds(hardest.slug)!), easiest.name, number(jackpotOdds(easiest.slug)!), number(Math.round(jackpotOdds(hardest.slug)! / jackpotOdds(easiest.slug)!)))}
            </p>
          </div>
        )}
        <div className="rounded-[1.75rem] bg-surface p-6 ring-1 ring-black/5 sm:p-8">
          <h2 className="font-display text-2xl font-extrabold">{t.how.title}</h2>
          <p className="mt-3 leading-relaxed text-muted">{t.how.text}</p>
        </div>
      </section>

      <FaqList title={t.faqTitle} faqs={faqs} />
      <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
        <Link href={localePath(locale, '/lottery-draw-times')} className="underline underline-offset-2">{t.links.times}</Link>
        <Link href={localePath(locale, '/lottery-tax-calculator')} className="underline underline-offset-2">{t.links.tax}</Link>
      </p>
    </div>
  )
}
