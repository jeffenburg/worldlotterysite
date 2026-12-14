import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight, BookOpen, ChevronRight, Trophy } from 'lucide-react'
import { getLotteries, getPages } from '@/lib/api'
import { guidePages, homepagePage } from '@/lib/content'
import { HomeHero } from '@/components/home-hero'
import { LotteryCard } from '@/components/lottery-card'
import { ResultRow } from '@/components/result-row'
import { SectionHeading } from '@/components/section-heading'
import { accentFor, accentVars } from '@/lib/theme'

export const metadata: Metadata = {
  alternates: { canonical: '/' },
}

export default async function Home() {
  const [lotteries, allPages] = await Promise.all([getLotteries(), getPages()])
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
      {lotteries.length > 0 && <HomeHero lotteries={lotteries} />}

      {/* Featured / biggest jackpots */}
      <section id="featured" className="scroll-mt-24 pt-14">
        <SectionHeading
          kicker="Don't miss out"
          title="Biggest jackpots right now"
          description="The lotteries with the most life-changing prizes on the table today."
        />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((lottery, i) => (
            <LotteryCard key={lottery.id} lottery={lottery} rank={i + 1} />
          ))}
        </div>
      </section>

      {/* Latest results */}
      {latestResults.length > 0 && (
        <section className="pt-14">
          <SectionHeading
            kicker="Fresh off the draw"
            title="Latest results"
            description="The most recent winning numbers from lotteries around the world."
            action={
              <Link
                href="/results"
                className="font-display inline-flex items-center gap-1 rounded-full bg-surface px-4 py-2 text-sm font-bold ring-1 ring-black/5 transition hover:bg-ink hover:text-white"
              >
                All results <ChevronRight size={16} />
              </Link>
            }
          />
          <div className="overflow-hidden rounded-[1.75rem] bg-surface ring-1 ring-black/5">
            {latestResults.map((lottery) => (
              <ResultRow key={lottery.id} draw={lottery.latest_draw!} lottery={lottery} />
            ))}
          </div>
        </section>
      )}

      {/* All lotteries */}
      {rest.length > 0 && (
        <section className="pt-14">
          <SectionHeading
            kicker="Full lineup"
            title="All lotteries"
            description="Every lottery we track, updated as jackpots and draws change."
            action={
              <Link href="/lotteries" className="font-display inline-flex items-center gap-1 rounded-full bg-surface px-4 py-2 text-sm font-bold ring-1 ring-black/5 transition hover:bg-ink hover:text-white">
                View all <ChevronRight size={16} />
              </Link>
            }
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((lottery) => (
              <LotteryCard key={lottery.id} lottery={lottery} />
            ))}
          </div>
        </section>
      )}

      {/* Guides / editorial content */}
      {pages.length > 0 && (
        <section className="pt-14">
          <SectionHeading
            kicker="Play smarter"
            title="Lottery guides"
            description="Straightforward, no-nonsense explainers to help you understand the games you play."
          />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {pages.map((page, i) => {
              const accent = accentFor(page.slug)
              return (
                <Link
                  key={page.id}
                  href={`/pages/${page.slug}`}
                  className="group relative flex flex-col overflow-hidden rounded-[1.75rem] bg-surface p-6 ring-1 ring-black/5 transition hover:-translate-y-1 hover:shadow-[0_24px_40px_-24px_rgb(29_21_48/0.5)]"
                >
                  <span
                    aria-hidden
                    className="font-display pointer-events-none absolute -right-2 -top-6 text-[7rem] font-extrabold leading-none opacity-[0.08]"
                    style={{ color: accent.from }}
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="sphere flex h-11 w-11 items-center justify-center text-white" style={accentVars(accent)}>
                    <BookOpen size={18} className="relative z-10" />
                  </span>
                  <h3 className="font-display mt-5 text-xl font-bold leading-snug">{page.title}</h3>
                  {page.excerpt && <p className="mt-2 text-sm leading-relaxed text-muted">{page.excerpt}</p>}
                  <span className={`font-display mt-auto inline-flex items-center gap-1 pt-5 text-sm font-bold ${accent.text}`}>
                    Read guide <ArrowUpRight size={16} className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                </Link>
              )
            })}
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
          <p className="text-muted">No lottery data available right now. Check back soon.</p>
        </div>
      )}
    </div>
  )
}
