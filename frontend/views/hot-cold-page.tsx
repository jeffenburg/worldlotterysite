import type { Metadata } from 'next'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { ArrowRight, ChevronRight, Flame, Hourglass, Snowflake, Ticket } from 'lucide-react'
import { getLottery, getLotteryDraws } from '@/lib/api'
import { alternates, INTL_LOCALE, localePath, type Locale } from '@/lib/i18n'
import { messages } from '@/lib/messages'
import { playPath } from '@/lib/thelotter'
import { formatDrawDay } from '@/lib/format'
import {
  allDraws,
  coldest,
  extraDraws,
  extraStats,
  HOT_COLD_GAMES,
  hottest,
  mainStats,
  mostOverdue,
  type BallStat,
  type HotColdGame,
  type HotColdKey,
} from '@/lib/draw-history'
import { jackpotOdds } from '@/lib/odds'
import { pageTitle } from '@/lib/site'
import { hotColdStructuredData } from '@/lib/structured-data'
import { accentFor, COLD_ACCENT, HOT_ACCENT, type Accent } from '@/lib/theme'
import { JsonLd } from '@/components/json-ld'
import { LotteryBall } from '@/components/lottery-ball'
import { RoundFlag } from '@/components/round-flag'
import { SectionHeading } from '@/components/section-heading'
import { Sphere } from '@/components/sphere'

const RECENT_DRAWS = 100

const list = (stats: BallStat[]) => stats.map((s) => s.number).join(', ')

async function loadStats(game: HotColdGame) {
  const draws = allDraws(game, await getLotteryDraws(game.slug))
  return { draws, main: mainStats(game, draws), extra: extraStats(game, draws) }
}

export async function hotColdMetadata(locale: Locale, gameKey: HotColdKey): Promise<Metadata> {
  const game = HOT_COLD_GAMES[gameKey]
  const { draws, main, extra } = await loadStats(game)
  const t = messages(locale).hotCold
  const words = t.games[gameKey]

  return {
    title: pageTitle(t.metaTitle(words.name)),
    description: t.metaDescription(
      words.name,
      words.extra ? `${words.extra.name} ${hottest(extra, 1)[0].number}` : null,
      list(hottest(main, 5)),
      list(coldest(main, 5)),
      draws.length.toLocaleString(INTL_LOCALE[locale]),
      formatDrawDay(draws[0].date, false, locale),
    ),
    alternates: alternates(locale, game.path),
  }
}

export async function HotColdPage({ locale, gameKey }: { locale: Locale; gameKey: HotColdKey }) {
  const game: HotColdGame = HOT_COLD_GAMES[gameKey]
  const accent = accentFor(game.slug)
  const { hotCold: t, common } = messages(locale)
  const words = t.games[gameKey]
  const day = (date: string) => formatDrawDay(date, false, locale)
  const [{ draws, main, extra }, lottery] = await Promise.all([loadStats(game), getLottery(game.slug)])
  const recent = draws.slice(0, RECENT_DRAWS)
  const recentMain = mainStats(game, recent)
  const latest = draws[0]
  const first = draws[draws.length - 1]
  const total = draws.length.toLocaleString(INTL_LOCALE[locale])
  const extraCounted = extraDraws(game, draws).length
  const expectedExtra = game.extraPool > 0 ? Math.round(extraCounted / game.extraPool) : 0

  // How far counts stray from the average by chance alone: about two thirds fall within one standard deviation.
  const chance = 5 / game.mainPool
  const average = draws.length * chance
  const spread = Math.sqrt(draws.length * chance * (1 - chance))
  const [low, high] = [Math.ceil(average - spread), Math.floor(average + spread)]
  const inRange = main.filter((s) => s.count >= low && s.count <= high).length

  const hot = hottest(main, 10)
  const cold = coldest(main, 10)
  const hotExtra = hottest(extra, 5)
  const coldExtra = coldest(extra, 5)
  const overdue = mostOverdue(main, 5)
  const overdueExtra = mostOverdue(extra, 1)[0]
  const playHref = playPath(lottery?.thelotter_slug, 'hot-cold', locale)
  const others = Object.entries(HOT_COLD_GAMES).filter(([k]) => k !== gameKey) as [HotColdKey, HotColdGame][]

  const odds = jackpotOdds(game.slug)
  const faqs = [
    { question: t.faq.common.question(words.name), answer: `${t.faq.common.answer(day(first.date), list(hot.slice(0, 5)))} ${words.extra?.most(hotExtra[0].number, hotExtra[0].count) ?? ''}`.trim() },
    { question: t.faq.rare.question(words.name), answer: `${t.faq.rare.answer(list(cold.slice(0, 5)))} ${words.extra?.least(coldExtra[0].number, coldExtra[0].count) ?? ''}`.trim() },
    { question: t.faq.overdue.question(words.name), answer: `${t.faq.overdue.answer(overdue[0].number, overdue[0].drawsSince)} ${words.extra?.overdue(overdueExtra.number, overdueExtra.drawsSince) ?? ''}`.trim() },
    ...(odds ? [{ question: t.faq.chances.question, answer: t.faq.chances.answer(odds.toLocaleString(INTL_LOCALE[locale])) }] : []),
    words.start,
  ]

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-3 sm:px-6 sm:pt-8">
      <JsonLd data={hotColdStructuredData(game.slug, words.name, game.path, faqs, locale)} />
      <nav aria-label={common.breadcrumb} className="mb-3 flex items-center gap-1 text-sm text-muted">
        <Link href={localePath(locale, '/results')} className="transition hover:text-foreground">
          {common.results}
        </Link>
        <ChevronRight size={14} />
        <Link href={localePath(locale, `/results/${game.slug}`)} className="whitespace-nowrap transition hover:text-foreground">
          {words.name}
        </Link>
        <ChevronRight size={14} />
        <span className="truncate text-foreground">{t.crumb}</span>
      </nav>

      <header className="relative isolate overflow-hidden rounded-[2rem] bg-ink text-white">
        <div aria-hidden className="absolute inset-0 -z-10" style={{ background: `radial-gradient(70% 90% at 0% 0%, ${accent.hex}55, transparent 70%)` }} />
        <div aria-hidden className="grain absolute inset-0 -z-10" />
        <Sphere color={accent.hex} size={150} className="float -right-12 -top-14 -z-10 opacity-50" />

        <div className="px-5 pb-6 pt-6 sm:px-10 sm:py-10">
          <h1 className="font-display flex items-center gap-2.5 text-[2rem] font-extrabold leading-[1] tracking-[-0.03em] sm:gap-3 sm:text-5xl">
            <RoundFlag locale={locale} country={game.country} size="lg" />
            {t.heading(words.name)}
          </h1>
          <p className="mt-4 max-w-2xl text-white/75 sm:text-lg">
            {words.intro(total, day(first.date), day(latest.date))}
          </p>

          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            <HeroRow icon={<Flame size={14} />} label={t.hottest} tone={HOT_ACCENT} main={hot.slice(0, 5)} extra={hotExtra[0]} bonusLabel={common.bonusNumber} />
            <HeroRow icon={<Snowflake size={14} />} label={t.coldest} tone={COLD_ACCENT} main={cold.slice(0, 5)} extra={coldExtra[0]} bonusLabel={common.bonusNumber} />
          </div>
          <p className="mt-4 text-xs text-white/55">{words.key}</p>
        </div>

        <div className="flex flex-col gap-4 border-t border-white/10 bg-white/[0.04] px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-10">
          <p className="text-sm text-white/70">
            {t.lastCounted} <strong className="text-white">{latest.main.join(', ')}{latest.extra ? ` + ${latest.extra}` : ''}</strong> {t.onDate(day(latest.date))}
          </p>
          {playHref && (
            <a
              href={playHref}
              target="_blank"
              rel="noopener noreferrer"
              className="font-display group inline-flex items-center justify-center gap-2 rounded-full bg-rose-500 px-6 py-3.5 text-base font-bold text-white transition hover:bg-rose-400"
            >
              <Ticket size={18} /> {common.play(words.name)}
              <ArrowRight size={16} className="transition group-hover:translate-x-1" />
            </a>
          )}
        </div>
      </header>

      <section className="pt-12">
        <SectionHeading
          title={t.main.title}
          description={t.main.description(Math.round(average))}
        />
        <div className="grid gap-5 lg:grid-cols-2">
          <BarCard locale={locale} title={t.mostDrawn} tone={HOT_ACCENT} rows={hot} max={hot[0].count} />
          <BarCard locale={locale} title={t.leastDrawn} tone={COLD_ACCENT} rows={cold} max={hot[0].count} />
        </div>
      </section>

      {words.extra && (
        <section className="pt-12">
          <SectionHeading
            title={words.extra.title}
            description={words.extra.description(expectedExtra, extraCounted)}
          />
          <div className="grid gap-5 lg:grid-cols-2">
            <BarCard locale={locale} title={t.mostDrawn} tone={HOT_ACCENT} rows={hotExtra} max={hotExtra[0].count} variant="bonus" />
            <BarCard locale={locale} title={t.leastDrawn} tone={COLD_ACCENT} rows={coldExtra} max={hotExtra[0].count} variant="bonus" />
          </div>
        </section>
      )}

      <section className="pt-12">
        <SectionHeading {...t.recent} />
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-[1.75rem] bg-surface p-6 ring-1 ring-black/5">
            <h3 className="font-display flex items-center gap-2 text-lg font-bold">
              <Flame size={18} className={HOT_ACCENT.text} /> {t.hotInLast(recent.length)}
            </h3>
            <ul className="mt-4 flex flex-wrap gap-3">
              {hottest(recentMain, 5).map((s) => (
                <Chip key={s.number} stat={s} tone={HOT_ACCENT} note={t.times(s.count)} />
              ))}
            </ul>
          </div>
          <div className="rounded-[1.75rem] bg-surface p-6 ring-1 ring-black/5">
            <h3 className="font-display flex items-center gap-2 text-lg font-bold">
              <Hourglass size={18} className={COLD_ACCENT.text} /> {t.longest}
            </h3>
            <ul className="mt-4 flex flex-wrap gap-3">
              {overdue.map((s) => (
                <Chip key={s.number} stat={s} tone={COLD_ACCENT} note={t.missed(s.drawsSince)} />
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="pt-12">
        <div className="rounded-[1.75rem] bg-surface p-6 ring-1 ring-black/5 sm:p-8">
          <h2 className="font-display text-2xl font-extrabold">{t.luck.title}</h2>
          <p className="mt-3 max-w-3xl leading-relaxed text-muted">
            {t.luck.text(hot[0].number, hot[0].count, Math.round(average), low, high, inRange, game.mainPool)}
          </p>
        </div>
      </section>

      <section className="pt-12">
        <SectionHeading title={t.every.title(words.name)} description={t.every.description} />
        <div className={`grid items-start gap-5 ${words.extra ? 'lg:grid-cols-[2fr_1fr]' : ''}`}>
          <StatTable locale={locale} caption={t.mainTable(game.mainPool)} stats={main} columns={words.extra ? 'sm:columns-2' : 'sm:columns-2 lg:columns-3'} />
          {words.extra && <StatTable locale={locale} caption={t.extraTable(words.extra.name, game.extraPool)} stats={extra} />}
        </div>
        <p className="mt-4 text-sm text-muted">
          {t.source}{' '}
          <a href={game.sourceUrl} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-2">
            {words.sourceLink}
          </a>
          {words.sourceAfter}
        </p>
      </section>

      <section className="pt-12">
        <div className="rounded-[1.75rem] bg-surface p-6 ring-1 ring-black/5 sm:p-8">
          <h2 className="font-display text-2xl font-extrabold">{t.faqTitle(words.name)}</h2>
          <div className="mt-5 space-y-5">
            {faqs.map((f) => (
              <div key={f.question}>
                <h3 className="font-display font-bold">{f.question}</h3>
                <p className="mt-1 max-w-3xl leading-relaxed text-muted">{f.answer}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
            <Link href={localePath(locale, `/results/${game.slug}`)} className={`font-display inline-flex items-center gap-1 text-sm font-bold ${accent.text}`}>
              {t.latestResults(words.name)} <ChevronRight size={16} />
            </Link>
            <Link href={localePath(locale, `/lotteries/${game.slug}`)} className={`font-display inline-flex items-center gap-1 text-sm font-bold ${accent.text}`}>
              {t.howItWorks(words.name)} <ChevronRight size={16} />
            </Link>
          </div>
          {others.length > 0 && (
            <p className="mt-4 text-sm text-muted">
              {t.others}{' '}
              {others.map(([k, g], i) => (
                <span key={k}>
                  {i > 0 && ', '}
                  <Link href={localePath(locale, g.path)} className="font-semibold underline underline-offset-2">
                    {t.games[k].name}
                  </Link>
                </span>
              ))}
            </p>
          )}
        </div>
      </section>
    </div>
  )
}

function HeroRow({ icon, label, tone, main, extra, bonusLabel }: { icon: ReactNode; label: string; tone: Accent; main: BallStat[]; extra?: BallStat; bonusLabel: string }) {
  return (
    <div>
      <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-white/60">
        {icon} {label}
      </p>
      <div className="mt-3 flex items-center gap-1.5 sm:gap-2">
        {main.map((s, i) => (
          <LotteryBall key={s.number} number={s.number} accent={tone} index={i} />
        ))}
        {extra && <span aria-hidden className="mx-0.5 h-8 w-px bg-white/20" />}
        {extra && <LotteryBall number={extra.number} accent={tone} variant="bonus" bonusLabel={bonusLabel} index={main.length} />}
      </div>
    </div>
  )
}

function BarCard({ title, tone, rows, max, variant = 'main', locale }: { title: string; tone: Accent; rows: BallStat[]; max: number; variant?: 'main' | 'bonus'; locale: Locale }) {
  return (
    <div className="rounded-[1.75rem] bg-surface p-6 ring-1 ring-black/5">
      <h3 className="font-display text-lg font-bold">{title}</h3>
      <ul className="mt-4 space-y-3">
        {rows.map((s) => (
          <li key={s.number} className="flex items-center gap-3">
            <LotteryBall number={s.number} accent={tone} size="sm" variant={variant} bonusLabel={messages(locale).common.bonusNumber} />
            <div aria-hidden className="h-3 flex-1 overflow-hidden rounded-full bg-background ring-1 ring-black/5">
              <div className={`h-3 rounded-full ${tone.solid}`} style={{ width: `${(s.count / max) * 100}%` }} />
            </div>
            <span className="w-20 shrink-0 text-right text-sm text-muted">{messages(locale).hotCold.times(s.count)}</span>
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

function StatTable({ caption, stats, columns = '', locale }: { caption: string; stats: BallStat[]; columns?: string; locale: Locale }) {
  return (
    <div className="rounded-[1.75rem] bg-surface p-6 ring-1 ring-black/5">
      <h3 className="font-display text-lg font-bold">{caption}</h3>
      <ul className={`mt-3 gap-8 text-sm ${columns}`}>
        {stats.map((s) => (
          <li key={s.number} className="flex break-inside-avoid items-baseline gap-3 border-b border-black/5 py-1.5">
            <span className="font-display w-7 font-bold">{s.number}</span>
            <span className="flex-1">{messages(locale).hotCold.times(s.count)}</span>
            <span className="text-muted">{s.lastDrawn ? formatDrawDay(s.lastDrawn, false, locale) : messages(locale).hotCold.never}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
