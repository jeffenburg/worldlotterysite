import type { Metadata } from 'next'
import Link from 'next/link'
import { Trophy } from 'lucide-react'
import { getLotteries } from '@/lib/api'
import { formatDrawDay } from '@/lib/format'
import { hasLiveData, resultsPath } from '@/lib/results'
import { SPHERE_HEXES } from '@/lib/theme'
import { ResultRow } from '@/components/result-row'
import { RoundFlag } from '@/components/round-flag'
import { SectionHeading } from '@/components/section-heading'
import { Sphere } from '@/components/sphere'

export const metadata: Metadata = {
  title: 'Latest Lottery Results – Winning Numbers Today',
  description:
    'Latest lottery results and winning numbers from around the world: Powerball, Mega Millions, EuroMillions, SuperEnalotto and more, updated after every draw.',
  alternates: { canonical: '/results' },
}

export default async function ResultsPage() {
  const lotteries = await getLotteries()

  const withResults = lotteries
    .filter((l) => l.latest_draw)
    .sort((a, b) => (a.latest_draw!.draw_date < b.latest_draw!.draw_date ? 1 : -1))

  const latestDate = withResults[0]?.latest_draw?.draw_date

  // A–Z by country, then lottery: an index of every results page (good for visitors and search engines).
  const byCountry = new Map<string, typeof lotteries>()
  for (const l of lotteries.filter(hasLiveData).sort((a, b) => a.name.localeCompare(b.name))) {
    const country = l.country ?? 'Other'
    byCountry.set(country, [...(byCountry.get(country) ?? []), l])
  }
  const countries = [...byCountry.keys()].sort((a, b) => a.localeCompare(b))

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-3 sm:px-6 sm:pt-8">
      <header className="relative isolate overflow-hidden rounded-[2rem] bg-ink px-5 pb-6 pt-6 text-white sm:px-10 sm:py-12">
        <div
          aria-hidden
          className="absolute inset-0 -z-10"
          style={{
            backgroundImage:
              'radial-gradient(60% 80% at 0% 0%, rgb(244 63 94 / 0.35), transparent 70%), radial-gradient(50% 70% at 100% 100%, rgb(99 102 241 / 0.3), transparent 70%)',
          }}
        />
        <div aria-hidden className="grain absolute inset-0 -z-10" />
        <Sphere color={SPHERE_HEXES[3]} size={110} className="float -right-8 -top-10 -z-10 opacity-60" />
        <Sphere color={SPHERE_HEXES[6]} size={40} className="float right-[20%] bottom-4 -z-10 opacity-70 hidden sm:block" style={{ animationDelay: '-2s' }} />

        <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white/85 ring-1 ring-white/15">
          <Trophy size={13} /> {withResults.length} lotteries
        </p>
        <h1 className="font-display mt-3 text-[2.35rem] font-extrabold leading-[0.95] tracking-[-0.035em] sm:text-6xl">
          Latest lottery <span className="text-gold">results</span>
        </h1>
        <p className="mt-3 max-w-xl text-white/70 sm:text-lg">
          Winning numbers from every lottery we track, newest first.
          {latestDate && <> Most recent draw: {formatDrawDay(latestDate, 'long')}.</>}
        </p>
      </header>

      {withResults.length > 0 ? (
        <section className="pt-8">
          <div className="overflow-hidden rounded-[1.75rem] bg-surface ring-1 ring-black/5">
            {withResults.map((lottery) => (
              <ResultRow key={lottery.id} draw={lottery.latest_draw!} lottery={lottery} />
            ))}
          </div>
        </section>
      ) : (
        <p className="pt-8 text-muted">No results available right now. Check back soon.</p>
      )}

      <section className="pt-14">
        <SectionHeading kicker="A–Z" title="Results by lottery" description="Jump straight to the results page for any lottery." />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {countries.map((country) => (
            <div key={country} className="rounded-[1.5rem] bg-surface p-5 ring-1 ring-black/5">
              <h3 className="font-display flex items-center gap-2 text-lg font-bold">
                <RoundFlag country={country} size="sm" /> {country}
              </h3>
              <ul className="mt-2 space-y-1">
                {byCountry.get(country)!.map((l) => (
                  <li key={l.id}>
                    <Link href={resultsPath(l.slug)} className="text-muted transition hover:text-rose-600">
                      {l.name} results
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
