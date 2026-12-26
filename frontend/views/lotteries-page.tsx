import type { Metadata } from 'next'
import Link from 'next/link'
import { getLotteries } from '@/lib/api'
import { alternates, countryName, localePath, type Locale } from '@/lib/i18n'
import { messages } from '@/lib/messages'
import { LotteryCard } from '@/components/lottery-card'
import { ArrowRight, Crown, Globe2 } from 'lucide-react'
import { RoundFlag } from '@/components/round-flag'
import { Sphere } from '@/components/sphere'
import { accentFor, accentPanelStyle, GOLD_HEX, SPHERE_HEXES } from '@/lib/theme'
import { formatCompactMoney, formatUSD, hasJackpot } from '@/lib/format'

export const lotteriesMetadata = (locale: Locale): Metadata => ({
  title: messages(locale).lotteries.metaTitle,
  description: messages(locale).lotteries.metaDescription,
  // Country-filtered views (?country=...) point back to the main list.
  alternates: alternates(locale, '/lotteries'),
})

// `country` is the English name, as stored, in every language.
export async function LotteriesPage({ locale, country }: { locale: Locale; country?: string }) {
  const { lotteries: t, common } = messages(locale)
  const lotteries = await getLotteries(locale)

  const filtered = country ? lotteries.filter((l) => l.country === country) : lotteries
  const countries = [...new Set(lotteries.map((l) => l.country).filter(Boolean))] as string[]

  // The biggest jackpot in this view, by dollar value, for the spotlight card.
  const biggest = [...filtered]
    .filter((l) => hasJackpot(l.jackpot) && Number(l.jackpot_usd) > 0)
    .sort((a, b) => Number(b.jackpot_usd) - Number(a.jackpot_usd))[0]
  const totalUsd = filtered.reduce((sum, l) => sum + (hasJackpot(l.jackpot) ? Number(l.jackpot_usd) || 0 : 0), 0)
  const viewCountries = new Set(filtered.map((l) => l.country).filter(Boolean)).size

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-3 sm:px-6 sm:pt-8">
      <header className="relative isolate overflow-hidden rounded-[2rem] bg-ink text-white">
        <div
          aria-hidden
          className="absolute inset-0 -z-10"
          style={{
            backgroundImage:
              'radial-gradient(60% 80% at 0% 0%, rgb(244 63 94 / 0.38), transparent 70%), radial-gradient(55% 75% at 100% 100%, rgb(99 102 241 / 0.32), transparent 70%), radial-gradient(35% 45% at 75% 10%, rgb(250 204 21 / 0.12), transparent 70%)',
          }}
        />
        <div aria-hidden className="grain absolute inset-0 -z-10" />
        <Sphere color={SPHERE_HEXES[2]} size={130} className="float -left-12 -bottom-14 -z-10 opacity-40" />
        <Sphere color={GOLD_HEX} size={46} className="float right-[38%] top-6 -z-10 opacity-60 hidden lg:block" style={{ animationDelay: '-3s' }} />
        <Sphere color={SPHERE_HEXES[5]} size={24} className="float right-[46%] bottom-24 -z-10 opacity-70 hidden lg:block" style={{ animationDelay: '-1s' }} />

        <div className="grid gap-6 px-5 pb-6 pt-6 sm:px-10 sm:pb-10 sm:pt-12 lg:grid-cols-[1fr_20rem] lg:items-end">
          <div>
            <h1 className="font-display flex items-center gap-3 text-[2.35rem] font-extrabold leading-[0.95] tracking-[-0.035em] sm:gap-4 sm:text-6xl">
              {country ? (
                <>
                  <span className="shrink-0">
                    <RoundFlag locale={locale} country={country} size="lg" />
                  </span>
                  <span className="min-w-0">
                    {t.headingIn}
                    <span className="text-gold">{countryName(country, locale)}</span>
                  </span>
                </>
              ) : (
                <span>
                  {t.heading[0]}
                  <span className="text-gold">{t.heading[1]}</span>
                </span>
              )}
            </h1>
            <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white/85 ring-1 ring-white/15">
              <Globe2 size={13} /> {common.lotteryCount(filtered.length)}
              {!country && t.inCountries(viewCountries)}
            </p>
            <p className="mt-3 max-w-xl text-white/70 sm:text-lg">
              {country ? t.introCountry(countryName(country, locale)) : t.intro}
              {totalUsd > 0 && (
                <>
                  {' '}
                  <span className="font-display font-bold text-white">{formatUSD(totalUsd, locale)}</span> {t.totalAfter}
                </>
              )}
            </p>
          </div>

          {biggest && (
            <Link
              href={localePath(locale, `/lotteries/${biggest.slug}`)}
              className="group relative overflow-hidden rounded-[1.5rem] p-5 text-white shadow-[0_20px_40px_-20px_rgb(0_0_0/0.7)] ring-1 ring-white/15 transition hover:-translate-y-1"
              style={accentPanelStyle(accentFor(biggest.slug))}
            >
              <div aria-hidden className="grain absolute inset-0" />
              <Sphere color={GOLD_HEX} size={70} className="float -bottom-6 -right-5 opacity-80" />
              <p className="relative flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-white/80">
                <Crown size={13} /> {country ? t.biggestHere : t.biggestNow}
              </p>
              <p className="relative mt-3 flex items-center gap-2 font-display text-lg font-bold">
                <RoundFlag locale={locale} country={biggest.country} size="sm" /> {biggest.name}
              </p>
              <p className="font-display relative text-[2.75rem] font-extrabold leading-none tracking-tight [text-shadow:0_2px_0_rgb(0_0_0/0.15)]">
                {formatCompactMoney(biggest.jackpot, biggest.jackpot_currency, locale)}
              </p>
              <p className="relative mt-3 inline-flex items-center gap-1 text-sm font-bold text-white/90">
                {t.seeJackpot} <ArrowRight size={15} className="transition group-hover:translate-x-1" />
              </p>
            </Link>
          )}
        </div>

        {/* Country filter */}
        <nav aria-label={t.filter} className="border-t border-white/10 bg-black/15 px-5 py-4 sm:px-10">
          <ul className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
            <li className="shrink-0">
              <Link
                href={localePath(locale, '/lotteries')}
                className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-semibold ring-1 transition ${
                  !country ? 'bg-white text-ink ring-white' : 'bg-white/10 text-white/85 ring-white/10 hover:bg-white/20'
                }`}
              >
                <Globe2 size={15} /> {t.allCountries}
              </Link>
            </li>
            {countries.map((c) => (
              <li key={c} className="shrink-0">
                <Link
                  href={localePath(locale, `/lotteries?country=${encodeURIComponent(c)}`)}
                  className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full py-1.5 pl-1.5 pr-3.5 text-sm font-semibold ring-1 transition ${
                    country === c ? 'bg-white text-ink ring-white' : 'bg-white/10 text-white/85 ring-white/10 hover:bg-white/20'
                  }`}
                >
                  <RoundFlag locale={locale} country={c} size="sm" />
                  {countryName(c, locale)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <div className="pt-8">
      {filtered.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((lottery) => (
            <LotteryCard key={lottery.id} lottery={lottery} locale={locale} />
          ))}
        </div>
      ) : (
        <p className="text-muted">{t.none}</p>
      )}
      </div>
    </div>
  )
}
