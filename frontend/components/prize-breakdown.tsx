import { FDJ_RESULTS_URL, FDJ_SLUG, getOfficialDraws, officialFor, type PrizeTier } from '@/lib/fdj'
import { currencySymbol, formatDraw } from '@/lib/format'
import { INTL_LOCALE, type Locale } from '@/lib/i18n'
import { messages } from '@/lib/messages'
import { accentFor } from '@/lib/theme'
import type { Lottery } from '@/lib/types'
import { LotteryBall } from './lottery-ball'
import { SectionHeading } from './section-heading'

// Who won what in the latest draw, and the second draw. Only France Loto has official figures we can read,
// so this shows nothing for other lotteries, or while FDJ hasn't published the latest draw yet.
export async function PrizeBreakdown({ lottery, locale }: { lottery: Lottery; locale: Locale }) {
  const latest = lottery.draws?.[0]
  if (lottery.slug !== FDJ_SLUG || !latest) return null
  const draw = officialFor(await getOfficialDraws(), latest)
  if (!draw) return null

  const t = messages(locale).prizes
  const count = new Intl.NumberFormat(INTL_LOCALE[locale])
  const euros = (value: number) => {
    const digits = Number.isInteger(value) ? 0 : 2
    return `${currencySymbol('EUR')}${new Intl.NumberFormat(INTL_LOCALE[locale], { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value)}`
  }

  const table = (tiers: PrizeTier[], caption: string) => (
    <table className="w-full text-left text-sm">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr className="text-[11px] uppercase tracking-[0.12em] text-muted">
          <th scope="col" className="pb-2 pr-3 font-bold">{t.match}</th>
          <th scope="col" className="pb-2 pr-3 text-right font-bold">{t.winners}</th>
          <th scope="col" className="pb-2 text-right font-bold">{t.prize}</th>
        </tr>
      </thead>
      <tbody>
        {tiers.map((tier) => (
          <tr key={`${tier.main}-${tier.chance}`} className="border-t border-black/5">
            <th scope="row" className="py-2.5 pr-3 font-semibold">{t.tier(tier.main, tier.chance)}</th>
            <td className="py-2.5 pr-3 text-right tabular-nums text-muted">{tier.winners ? count.format(tier.winners) : t.noWinner}</td>
            <td className="font-display py-2.5 text-right font-bold tabular-nums">{euros(tier.prize)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )

  return (
    <section className="pt-12">
      <SectionHeading kicker={formatDraw(latest, 'short', locale)} title={t.title} />
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <div className="rounded-[1.75rem] bg-surface p-5 ring-1 ring-black/5 sm:p-6">{table(draw.tiers, t.title)}</div>
        <div className="space-y-5">
          {draw.second && (
            <div className="rounded-[1.75rem] bg-surface p-5 ring-1 ring-black/5 sm:p-6">
              <h3 className="font-display text-xl font-extrabold">{t.second}</h3>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {draw.second.numbers.map((n) => (
                  <LotteryBall key={n} number={n} accent={accentFor(lottery.slug)} />
                ))}
              </div>
              <p className="mb-4 mt-3 text-sm text-muted">{t.secondText}</p>
              {table(draw.second.tiers, t.second)}
            </div>
          )}
          {draw.codes.length > 0 && draw.codePrize > 0 && (
            <details className="rounded-[1.75rem] bg-surface p-5 ring-1 ring-black/5 sm:px-6">
              <summary className="font-display cursor-pointer font-bold">{t.codes(draw.codes.length, euros(draw.codePrize))}</summary>
              <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm tabular-nums text-muted">
                {draw.codes.map((code) => (
                  <li key={code}>{code}</li>
                ))}
              </ul>
            </details>
          )}
        </div>
      </div>
      <p className="mt-3 text-xs text-muted">
        {t.source}{' '}
        <a href={FDJ_RESULTS_URL} target="_blank" rel="noopener" className="underline underline-offset-2">
          FDJ
        </a>
      </p>
    </section>
  )
}
