import type { Metadata } from 'next'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { ArrowRight, ChevronRight, Flame, Hourglass, Snowflake, Ticket } from 'lucide-react'
import { getLottery, getLotteryDraws } from '@/lib/api'
import { formatDrawDay } from '@/lib/format'
import {
  coldest,
  hottest,
  MAIN_POOL,
  mainStats,
  mostOverdue,
  POWERBALL_POOL,
  POWERBALL_SOURCE_URL,
  powerballDraws,
  powerballStats,
  type BallStat,
} from '@/lib/powerball-history'
import { pageTitle } from '@/lib/site'
import { hotColdStructuredData } from '@/lib/structured-data'
import { accentFor, COLD_ACCENT, HOT_ACCENT, type Accent } from '@/lib/theme'
import { JsonLd } from '@/components/json-ld'
import { LotteryBall } from '@/components/lottery-ball'
import { RoundFlag } from '@/components/round-flag'
import { SectionHeading } from '@/components/section-heading'
import { Sphere } from '@/components/sphere'

const SLUG = 'usa-powerball'
const PATH = '/powerball-hot-cold-numbers'
const RECENT_DRAWS = 100
const accent = accentFor(SLUG)

const day = (date: string) => formatDrawDay(date, false)
const list = (stats: BallStat[]) => stats.map((s) => s.number).join(', ')

async function loadStats() {
  const draws = powerballDraws(await getLotteryDraws(SLUG))
  return { draws, main: mainStats(draws), red: powerballStats(draws) }
}

export async function generateMetadata(): Promise<Metadata> {
  const { draws, main, red } = await loadStats()

  return {
    title: pageTitle('Powerball Hot and Cold Numbers'),
    description: `Hottest Powerball numbers: ${list(hottest(main, 5))} and Powerball ${hottest(red, 1)[0].number}. Coldest: ${list(coldest(main, 5))}. Counted from ${draws.length.toLocaleString('en-US')} draws up to ${day(draws[0].date)}.`,
    alternates: { canonical: PATH },
  }
}

export default async function PowerballHotColdPage() {
  const [{ draws, main, red }, lottery] = await Promise.all([loadStats(), getLottery(SLUG)])
  const recent = draws.slice(0, RECENT_DRAWS)
  const recentMain = mainStats(recent)
  const latest = draws[0]
  const first = draws[draws.length - 1]
  const total = draws.length.toLocaleString('en-US')
  const expectedMain = Math.round((draws.length * 5) / MAIN_POOL)
  const expectedRed = Math.round(draws.length / POWERBALL_POOL)
  const hot = hottest(main, 10)
  const cold = coldest(main, 10)
  const hotRed = hottest(red, 5)
  const coldRed = coldest(red, 5)
  const overdue = mostOverdue(main, 5)
  const overdueRed = mostOverdue(red, 1)[0]
  const playHref = lottery?.thelotter_slug ? `/go/${lottery.thelotter_slug}/hot-cold` : null

  const faqs = [
    {
      question: 'What are the most common Powerball numbers?',
      answer: `Since ${day(first.date)}, the most drawn main numbers are ${list(hot.slice(0, 5))}. The most drawn Powerball is ${hotRed[0].number}, which has come up ${hotRed[0].count} times.`,
    },
    {
      question: 'What are the least common Powerball numbers?',
      answer: `The least drawn main numbers are ${list(cold.slice(0, 5))}. The least drawn Powerball is ${coldRed[0].number}, with ${coldRed[0].count} appearances.`,
    },
    {
      question: 'Which Powerball number is most overdue?',
      answer: `Main number ${overdue[0].number} has waited longest: ${overdue[0].drawsSince} draws without coming up. Among the Powerballs it is ${overdueRed.number}, at ${overdueRed.drawsSince} draws.`,
    },
    {
      question: 'Do hot or cold numbers improve your chances?',
      answer:
        'No. Every draw is random and the balls have no memory, so every number has the same chance each time. The jackpot odds are 1 in 292,201,338 whichever numbers you choose.',
    },
    {
      question: 'Why do the counts start in October 2015?',
      answer:
        'That is when Powerball moved to its current format: five main numbers from 1 to 69 and one Powerball from 1 to 26. Older draws used different ranges, so mixing them in would make some numbers look hot or cold when they are not.',
    },
  ]

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-3 sm:px-6 sm:pt-8">
      <JsonLd data={hotColdStructuredData(PATH, faqs)} />
      <nav aria-label="Breadcrumb" className="mb-3 flex items-center gap-1 text-sm text-muted">
        <Link href="/results" className="transition hover:text-foreground">
          Results
        </Link>
        <ChevronRight size={14} />
        <Link href={`/results/${SLUG}`} className="transition hover:text-foreground">
          Powerball
        </Link>
        <ChevronRight size={14} />
        <span className="truncate text-foreground">Hot and cold numbers</span>
      </nav>

      <header className="relative isolate overflow-hidden rounded-[2rem] bg-ink text-white">
        <div aria-hidden className="absolute inset-0 -z-10" style={{ background: `radial-gradient(70% 90% at 0% 0%, ${accent.hex}55, transparent 70%)` }} />
        <div aria-hidden className="grain absolute inset-0 -z-10" />
        <Sphere color={accent.hex} size={150} className="float -right-12 -top-14 -z-10 opacity-50" />

        <div className="px-5 pb-6 pt-6 sm:px-10 sm:py-10">
          <h1 className="font-display flex items-center gap-2.5 text-[2rem] font-extrabold leading-[1] tracking-[-0.03em] sm:gap-3 sm:text-5xl">
            <RoundFlag country="United States" size="lg" />
            Powerball hot and cold numbers
          </h1>
          <p className="mt-4 max-w-2xl text-white/75 sm:text-lg">
            How often every US Powerball number has come up in {total} draws, from {day(first.date)} to {day(latest.date)}. Updated after every draw.
          </p>

          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            <HeroRow icon={<Flame size={14} />} label="Hottest" tone={HOT_ACCENT} main={hot.slice(0, 5)} red={hotRed[0]} />
            <HeroRow icon={<Snowflake size={14} />} label="Coldest" tone={COLD_ACCENT} main={cold.slice(0, 5)} red={coldRed[0]} />
          </div>
          <p className="mt-4 text-xs text-white/55">Red is hot and blue is cold. The gold ball is the Powerball, which is drawn from its own set of 26.</p>
        </div>

        <div className="flex flex-col gap-4 border-t border-white/10 bg-white/[0.04] px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-10">
          <p className="text-sm text-white/70">
            Last draw counted: <strong className="text-white">{latest.main.join(', ')} + {latest.powerball}</strong> on {day(latest.date)}
          </p>
          {playHref && (
            <a
              href={playHref}
              target="_blank"
              rel="noopener noreferrer"
              className="font-display group inline-flex items-center justify-center gap-2 rounded-full bg-rose-500 px-6 py-3.5 text-base font-bold text-white transition hover:bg-rose-400"
            >
              <Ticket size={18} /> Play Powerball
              <ArrowRight size={16} className="transition group-hover:translate-x-1" />
            </a>
          )}
        </div>
      </header>

      <section className="pt-12">
        <SectionHeading
          title="Hottest and coldest main numbers"
          description={`If every number came up equally often, each would have been drawn about ${expectedMain} times by now.`}
        />
        <div className="grid gap-5 lg:grid-cols-2">
          <BarCard title="Most drawn" tone={HOT_ACCENT} rows={hot} max={hot[0].count} />
          <BarCard title="Least drawn" tone={COLD_ACCENT} rows={cold} max={hot[0].count} />
        </div>
      </section>

      <section className="pt-12">
        <SectionHeading
          title="Hottest and coldest Powerballs"
          description={`Each of the 26 Powerballs would be expected about ${expectedRed} times.`}
        />
        <div className="grid gap-5 lg:grid-cols-2">
          <BarCard title="Most drawn" tone={HOT_ACCENT} rows={hotRed} max={hotRed[0].count} variant="bonus" />
          <BarCard title="Least drawn" tone={COLD_ACCENT} rows={coldRed} max={hotRed[0].count} variant="bonus" />
        </div>
      </section>

      <section className="pt-12">
        <SectionHeading title="Recent form" description="What has been coming up lately, and what has gone missing." />
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-[1.75rem] bg-surface p-6 ring-1 ring-black/5">
            <h3 className="font-display flex items-center gap-2 text-lg font-bold">
              <Flame size={18} className={HOT_ACCENT.text} /> Hot in the last {recent.length} draws
            </h3>
            <ul className="mt-4 flex flex-wrap gap-3">
              {hottest(recentMain, 5).map((s) => (
                <Chip key={s.number} stat={s} tone={HOT_ACCENT} note={`${s.count} times`} />
              ))}
            </ul>
          </div>
          <div className="rounded-[1.75rem] bg-surface p-6 ring-1 ring-black/5">
            <h3 className="font-display flex items-center gap-2 text-lg font-bold">
              <Hourglass size={18} className={COLD_ACCENT.text} /> Longest since last drawn
            </h3>
            <ul className="mt-4 flex flex-wrap gap-3">
              {overdue.map((s) => (
                <Chip key={s.number} stat={s} tone={COLD_ACCENT} note={`${s.drawsSince} draws missed`} />
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="pt-12">
        <SectionHeading title="Every Powerball number" description="How many times each ball has been drawn, and when it last came up." />
        <div className="grid items-start gap-5 lg:grid-cols-[2fr_1fr]">
          <StatTable caption="Main numbers, 1 to 69" stats={main} columns="sm:columns-2" />
          <StatTable caption="Powerball, 1 to 26" stats={red} />
        </div>
        <p className="mt-4 text-sm text-muted">
          Source:{' '}
          <a href={POWERBALL_SOURCE_URL} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-2">
            New York Lottery winning numbers on data.ny.gov
          </a>
          , plus our own results for the newest draws. Double Play draws are not counted.
        </p>
      </section>

      <section className="pt-12">
        <div className="rounded-[1.75rem] bg-surface p-6 ring-1 ring-black/5 sm:p-8">
          <h2 className="font-display text-2xl font-extrabold">Powerball hot and cold numbers FAQ</h2>
          <div className="mt-5 space-y-5">
            {faqs.map((f) => (
              <div key={f.question}>
                <h3 className="font-display font-bold">{f.question}</h3>
                <p className="mt-1 max-w-3xl leading-relaxed text-muted">{f.answer}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
            <Link href={`/results/${SLUG}`} className={`font-display inline-flex items-center gap-1 text-sm font-bold ${accent.text}`}>
              Latest Powerball results <ChevronRight size={16} />
            </Link>
            <Link href={`/lotteries/${SLUG}`} className={`font-display inline-flex items-center gap-1 text-sm font-bold ${accent.text}`}>
              How Powerball works <ChevronRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

function HeroRow({ icon, label, tone, main, red }: { icon: ReactNode; label: string; tone: Accent; main: BallStat[]; red: BallStat }) {
  return (
    <div>
      <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-white/60">
        {icon} {label}
      </p>
      <div className="mt-3 flex items-center gap-1.5 sm:gap-2">
        {main.map((s, i) => (
          <LotteryBall key={s.number} number={s.number} accent={tone} index={i} />
        ))}
        <span aria-hidden className="mx-0.5 h-8 w-px bg-white/20" />
        <LotteryBall number={red.number} accent={tone} variant="bonus" index={main.length} />
      </div>
    </div>
  )
}

function BarCard({ title, tone, rows, max, variant = 'main' }: { title: string; tone: Accent; rows: BallStat[]; max: number; variant?: 'main' | 'bonus' }) {
  return (
    <div className="rounded-[1.75rem] bg-surface p-6 ring-1 ring-black/5">
      <h3 className="font-display text-lg font-bold">{title}</h3>
      <ul className="mt-4 space-y-3">
        {rows.map((s) => (
          <li key={s.number} className="flex items-center gap-3">
            <LotteryBall number={s.number} accent={tone} size="sm" variant={variant} />
            <div aria-hidden className="h-3 flex-1 overflow-hidden rounded-full bg-background ring-1 ring-black/5">
              <div className={`h-3 rounded-full ${tone.solid}`} style={{ width: `${(s.count / max) * 100}%` }} />
            </div>
            <span className="w-20 shrink-0 text-right text-sm text-muted">{s.count} times</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Chip({ stat, tone, note }: { stat: BallStat; tone: Accent; note: string }) {
  return (
    <li className="flex items-center gap-2 rounded-full bg-background py-1 pl-1 pr-3 ring-1 ring-black/5">
      <LotteryBall number={stat.number} accent={tone} size="sm" />
      <span className="text-sm text-muted">{note}</span>
    </li>
  )
}

function StatTable({ caption, stats, columns = '' }: { caption: string; stats: BallStat[]; columns?: string }) {
  return (
    <div className="rounded-[1.75rem] bg-surface p-6 ring-1 ring-black/5">
      <h3 className="font-display text-lg font-bold">{caption}</h3>
      <ul className={`mt-3 gap-8 text-sm ${columns}`}>
        {stats.map((s) => (
          <li key={s.number} className="flex break-inside-avoid items-baseline gap-3 border-b border-black/5 py-1.5">
            <span className="font-display w-7 font-bold">{s.number}</span>
            <span className="flex-1">{s.count} times</span>
            <span className="text-muted">{s.lastDrawn ? day(s.lastDrawn) : 'Not drawn yet'}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
