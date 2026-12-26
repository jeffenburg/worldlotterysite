import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, ChevronRight, SearchCheck, Ticket } from 'lucide-react'
import { getLotteries, getLotteryDraws } from '@/lib/api'
import { alternates, type Locale } from '@/lib/i18n'
import { messages } from '@/lib/messages'
import { playPath } from '@/lib/thelotter'
import { CHECKER_PATH, checkTicket, describeMatch, parsePicks, pickShape, type DrawMatch } from '@/lib/checker'
import { formatDrawDay } from '@/lib/format'
import { resultsPath } from '@/lib/results'
import { accentFor, SPHERE_HEXES, type Accent } from '@/lib/theme'
import type { LotteryDraw } from '@/lib/types'
import { LotteryBall } from '@/components/lottery-ball'
import { Sphere } from '@/components/sphere'
import { TicketCheckerForm, type CheckerLottery } from '@/components/ticket-checker-form'

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>

export async function checkerMetadata(locale: Locale, searchParams: SearchParams): Promise<Metadata> {
  const params = await searchParams
  const t = messages(locale).checker

  return {
    title: t.metaTitle,
    description: t.metaDescription,
    alternates: alternates(locale, CHECKER_PATH),
    // Someone's own numbers make an endless set of URLs: keep those out of search results.
    ...(Object.keys(params).length > 0 ? { robots: { index: false, follow: true } } : {}),
  }
}

export async function CheckerPage({ locale, searchParams }: { locale: Locale; searchParams: SearchParams }) {
  const { checker: t, common } = messages(locale)
  const params = await searchParams
  const lotteries = await getLotteries(locale)

  const options: CheckerLottery[] = lotteries.flatMap((l) => {
    const shape = pickShape(l)
    return shape ? [{ slug: l.slug, name: l.name, country: l.country, shape }] : []
  })

  const slug = typeof params.lottery === 'string' ? params.lottery : undefined
  const lottery = lotteries.find((l) => l.slug === slug)
  const shape = options.find((o) => o.slug === slug)?.shape
  const main = shape ? parsePicks(params.n, shape.main) : []
  const extra = shape ? parsePicks(params.x, shape.extra, 0) : []

  const draws = lottery && main.length > 0 ? await getLotteryDraws(lottery.slug) : []
  const playHref = playPath(lottery?.thelotter_slug, 'checker', locale)
  const matches = checkTicket(draws, { main, extra })

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-3 sm:px-6 sm:pt-8">
      <header className="relative isolate overflow-hidden rounded-[2rem] bg-ink px-4 pb-4 pt-6 text-white sm:px-10 sm:py-10">
        <div
          aria-hidden
          className="absolute inset-0 -z-10"
          style={{
            backgroundImage:
              'radial-gradient(60% 80% at 0% 0%, rgb(244 63 94 / 0.35), transparent 70%), radial-gradient(50% 70% at 100% 100%, rgb(99 102 241 / 0.3), transparent 70%)',
          }}
        />
        <div aria-hidden className="grain absolute inset-0 -z-10" />
        <Sphere color={SPHERE_HEXES[2]} size={110} className="float -right-8 -top-10 -z-10 opacity-60" />

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-center">
          <div className="px-1">
            <h1 className="font-display text-[2.35rem] font-extrabold leading-[0.95] tracking-[-0.035em] sm:text-6xl">
              {t.heading[0]}
              <span className="text-gold">{t.heading[1]}</span>
            </h1>
            <p className="mt-3 max-w-md text-white/70 sm:text-lg">
              {t.intro}
            </p>
          </div>
          <TicketCheckerForm lotteries={options} selected={shape ? slug : undefined} main={main} extra={extra} locale={locale} />
        </div>
      </header>

      {slug && !lottery && <p className="pt-8 text-muted">{t.unknown}</p>}

      {lottery && main.length > 0 && (
        <section className="pt-10" aria-live="polite">
          <Summary lotteryName={lottery.name} matches={matches} draws={draws} accent={accentFor(lottery.slug)} locale={locale} />

          {matches.length > 0 && (
            <div className="mt-6 overflow-hidden rounded-[1.75rem] bg-surface ring-1 ring-black/5">
              {matches.map((m) => (
                <MatchRow key={m.draw.id} match={m} accent={accentFor(lottery.slug)} locale={locale} />
              ))}
            </div>
          )}

          <p className="mt-4 text-xs text-muted">
            {t.disclaimer}
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            {playHref && (
              <a
                href={playHref}
                target="_blank"
                rel="noopener"
                className="font-display group inline-flex items-center justify-center gap-2 rounded-full bg-ink px-6 py-3.5 text-base font-bold text-white transition hover:bg-rose-500"
              >
                <Ticket size={18} /> {common.play(lottery.name)}
                <ArrowRight size={16} className="transition group-hover:translate-x-1" />
              </a>
            )}
            <Link
              href={resultsPath(lottery.slug, locale)}
              className="font-display inline-flex items-center justify-center gap-1 rounded-full bg-surface px-6 py-3.5 text-base font-bold ring-1 ring-black/10 transition hover:bg-white"
            >
              {t.latestResults(lottery.name)} <ChevronRight size={16} />
            </Link>
          </div>
        </section>
      )}
    </div>
  )
}

function Summary({ lotteryName, matches, draws, accent, locale }: { lotteryName: string; matches: DrawMatch[]; draws: LotteryDraw[]; accent: Accent; locale: Locale }) {
  const t = messages(locale).checker
  const oldest = draws.at(-1)?.draw_date
  const checked = t.checked(draws.length, lotteryName, oldest ? formatDrawDay(oldest, false, locale) : null)
  const best = matches[0]

  return (
    <div className="flex items-start gap-4 rounded-[1.75rem] bg-surface p-5 ring-1 ring-black/5 sm:p-6">
      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white ${accent.solid}`}>
        <SearchCheck size={22} />
      </span>
      <div>
        {best ? (
          <>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">{t.best}</p>
            <p className="font-display mt-1 text-2xl font-extrabold leading-tight sm:text-3xl">
              {t.bestOn(describeMatch(best, locale), formatDrawDay(best.draw.draw_date, 'long', locale))}
            </p>
            <p className="mt-1 text-sm text-muted">
              {t.matchesIn(matches.length)} {checked}
            </p>
          </>
        ) : (
          <>
            <p className="font-display text-2xl font-extrabold leading-tight">{t.noMatches}</p>
            <p className="mt-1 text-sm text-muted">{draws.length > 0 ? `${t.noneCameUp} ${checked}` : t.noDraws(lotteryName)}</p>
          </>
        )}
      </div>
    </div>
  )
}

function MatchRow({ match, accent, locale }: { match: DrawMatch; accent: Accent; locale: Locale }) {
  const numbers = match.draw.numbers ?? []
  const byPosition = [...numbers].sort((a, b) => a.position - b.position)
  const hit = (type: string, n: number) =>
    type === 'main' ? match.main.includes(n) : type === 'bonus' ? match.bonus.includes(n) : match.extra.includes(n)

  return (
    <div className="flex flex-col gap-3 border-b border-black/5 px-5 py-4 last:border-b-0 sm:flex-row sm:items-center sm:gap-6 sm:px-6">
      <div className="sm:w-48 sm:shrink-0">
        <p className="font-display text-sm font-bold">{formatDrawDay(match.draw.draw_date, 'short', locale)}</p>
        <p className={`font-display mt-0.5 text-sm font-extrabold ${accent.text}`}>{describeMatch(match, locale)}</p>
      </div>
      <div className="flex flex-1 flex-wrap gap-1.5">
        {byPosition
          .filter((n) => n.type === 'main')
          .map((n) => (
            <LotteryBall key={n.id} number={n.number} accent={accent} size="sm" dim={!hit('main', n.number)} />
          ))}
        {byPosition
          .filter((n) => n.type === 'bonus' || n.type === 'additional')
          .map((n) => (
            <LotteryBall key={n.id} number={n.number} accent={accent} size="sm" variant="bonus" bonusLabel={messages(locale).common.bonusNumber} dim={!hit(n.type, n.number)} />
          ))}
      </div>
    </div>
  )
}

