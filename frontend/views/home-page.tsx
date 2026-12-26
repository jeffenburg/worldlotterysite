import Link from 'next/link'
import { ChevronRight, Trophy } from 'lucide-react'
import { getLotteries, getPages } from '@/lib/api'
import { guidePages, homepagePage } from '@/lib/content'
import { localePath, type Locale } from '@/lib/i18n'
import { messages } from '@/lib/messages'
import { HomeHero } from '@/components/home-hero'
import { LotteryCard } from '@/components/lottery-card'
import { ResultRow } from '@/components/result-row'
import { SectionHeading } from '@/components/section-heading'
import { GuideCard } from '@/components/guide-card'
import { DrawsToday } from '@/components/draws-today'

export async function HomePage({ locale }: { locale: Locale }) {
  const { home: t, common } = messages(locale)
  // Guides and the CMS homepage text are only written in English.
  const [lotteries, allPages] = await Promise.all([getLotteries(locale), locale === 'en' ? getPages() : []])
  const pages = guidePages(allPages)
  const homepage = homepagePage(allPages)

  const featured = lotteries.slice(0, 3)
  const rest = lotteries.slice(3)

  const latestResults = lotteries
    .filter((l) => l.latest_draw)
    .sort((a, b) => (a.latest_draw!.draw_date < b.latest_draw!.draw_date ? 1 : -1))
    .slice(0, 6)

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-3 sm:px-6 sm:pt-8">
      {lotteries.length > 0 && <HomeHero lotteries={lotteries} locale={locale} />}

      <DrawsToday lotteries={lotteries} locale={locale} />

      {/* Featured / biggest jackpots */}
      <section id="featured" className="scroll-mt-24 pt-14">
        <SectionHeading
          {...t.biggest}
          action={
            <Link
              href={localePath(locale, '/biggest-lottery-jackpots')}
              className="font-display inline-flex items-center gap-1 rounded-full bg-surface px-4 py-2 text-sm font-bold ring-1 ring-black/5 transition hover:bg-ink hover:text-white"
            >
              {common.viewAll} <ChevronRight size={16} />
            </Link>
          }
        />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((lottery, i) => (
            <LotteryCard key={lottery.id} lottery={lottery} rank={i + 1} locale={locale} />
          ))}
        </div>
      </section>

      {/* Latest results */}
      {latestResults.length > 0 && (
        <section className="pt-14">
          <SectionHeading
            {...t.latest}
            action={
              <Link
                href={localePath(locale, '/results')}
                className="font-display inline-flex items-center gap-1 rounded-full bg-surface px-4 py-2 text-sm font-bold ring-1 ring-black/5 transition hover:bg-ink hover:text-white"
              >
                {common.allResults} <ChevronRight size={16} />
              </Link>
            }
          />
          <div className="overflow-hidden rounded-[1.75rem] bg-surface ring-1 ring-black/5">
            {latestResults.map((lottery) => (
              <ResultRow key={lottery.id} draw={lottery.latest_draw!} lottery={lottery} locale={locale} />
            ))}
          </div>
        </section>
      )}

      {/* All lotteries */}
      {rest.length > 0 && (
        <section className="pt-14">
          <SectionHeading
            {...t.all}
            action={
              <Link href={localePath(locale, '/lotteries')} className="font-display inline-flex items-center gap-1 rounded-full bg-surface px-4 py-2 text-sm font-bold ring-1 ring-black/5 transition hover:bg-ink hover:text-white">
                {common.viewAll} <ChevronRight size={16} />
              </Link>
            }
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((lottery) => (
              <LotteryCard key={lottery.id} lottery={lottery} locale={locale} />
            ))}
          </div>
        </section>
      )}

      {/* Guides / editorial content */}
      {pages.length > 0 && (
        <section className="pt-14">
          <SectionHeading
            {...t.guides}
          />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {pages.map((page, i) => (
              <GuideCard key={page.id} page={page} index={i} />
            ))}
          </div>
        </section>
      )}

      {/* CMS homepage content */}
      {homepage?.content && (
        <section className="pt-14">
          <div className="rounded-[1.75rem] bg-surface px-6 py-10 ring-1 ring-black/5 sm:px-10">
            {/* Admin-authored CMS content, not user-submitted — safe to render as HTML. */}
            <div className="prose prose-neutral mx-auto max-w-3xl" dangerouslySetInnerHTML={{ __html: homepage.content }} />
          </div>
        </section>
      )}

      {lotteries.length === 0 && (
        <div className="flex flex-col items-center gap-3 rounded-[1.75rem] bg-surface py-16 text-center">
          <Trophy className="text-muted" />
          <p className="text-muted">{t.empty}</p>
        </div>
      )}
    </div>
  )
}
