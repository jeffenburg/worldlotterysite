import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight, Newspaper } from 'lucide-react'
import { getPosts } from '@/lib/api'
import { formatDrawDate } from '@/lib/format'
import { accentFor, SPHERE_HEXES } from '@/lib/theme'
import type { Post } from '@/lib/types'
import { SectionHeading } from '@/components/section-heading'
import { Sphere } from '@/components/sphere'

export const metadata: Metadata = {
  title: 'Lottery News',
  description: 'The latest lottery news: record jackpots, big winners, rule changes and draw updates from Powerball, EuroMillions, SuperEnalotto and lotteries worldwide.',
  alternates: { canonical: '/news' },
}

function Thumb({ post, sizes, priority = false }: { post: Post; sizes: string; priority?: boolean }) {
  const accent = accentFor(post.slug)

  if (post.image_url) {
    return <Image src={post.image_url} alt="" fill priority={priority} sizes={sizes} className="object-cover transition duration-500 group-hover:scale-105" />
  }

  return (
    <span
      className="flex h-full w-full items-center justify-center text-white/80"
      style={{ background: `linear-gradient(140deg, ${accent.from}, ${accent.to})` }}
    >
      <Newspaper size={40} />
    </span>
  )
}

export default async function NewsIndexPage() {
  const posts = await getPosts()
  const [lead, ...rest] = posts

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-3 sm:px-6 sm:pt-8">
      {lead ? (
        // Lead story: the newest post, as a big feature card that doubles as the page header.
        <section className="relative isolate overflow-hidden rounded-[2rem] bg-ink text-white">
          <div
            aria-hidden
            className="absolute inset-0 -z-10"
            style={{
              backgroundImage:
                'radial-gradient(60% 80% at 0% 0%, rgb(244 63 94 / 0.35), transparent 70%), radial-gradient(50% 70% at 100% 100%, rgb(99 102 241 / 0.3), transparent 70%)',
            }}
          />
          <div aria-hidden className="grain absolute inset-0 -z-10" />
          <Sphere color={SPHERE_HEXES[3]} size={120} className="float -right-10 -top-12 -z-10 opacity-60 hidden lg:block" />
          <Sphere color={SPHERE_HEXES[6]} size={34} className="float left-[48%] bottom-5 -z-10 opacity-70 hidden lg:block" style={{ animationDelay: '-2s' }} />

          <div className="flex items-center justify-between gap-3 px-5 pb-3 pt-5 sm:px-8 sm:pt-7">
            <h1 className="font-display flex items-center gap-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
              <span className="sphere flex h-9 w-9 items-center justify-center text-white" style={{ '--ball': '#f43f5e' } as React.CSSProperties}>
                <Newspaper size={16} className="relative z-10" />
              </span>
              Lottery news
            </h1>
            <span className="text-xs font-semibold text-white/60 sm:text-sm">
              {posts.length} {posts.length === 1 ? 'story' : 'stories'}
            </span>
          </div>

          <Link href={`/news/${lead.slug}`} className="group grid gap-0 p-2 pt-0 sm:p-3 sm:pt-0 lg:grid-cols-[1.25fr_1fr] lg:items-center lg:gap-8">
            <div className="relative aspect-[16/10] overflow-hidden rounded-[1.5rem] lg:aspect-[4/3]">
              <Thumb post={lead} sizes="(min-width: 1024px) 640px, 100vw" priority />
              <span className="font-display absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-gold px-3 py-1 text-xs font-extrabold uppercase tracking-[0.12em] text-ink shadow-[0_2px_0_rgb(0_0_0/0.2)]">
                <span className="live-dot h-1.5 w-1.5 rounded-full bg-emerald-500" /> Latest
              </span>
            </div>
            <div className="px-3 pb-4 pt-4 sm:px-5 lg:px-0 lg:pb-6 lg:pr-8">
              {lead.published_at && <p className="text-xs font-semibold text-white/60 sm:text-sm">{formatDrawDate(lead.published_at)}</p>}
              <h2 className="font-display mt-1.5 text-[1.75rem] font-extrabold leading-[1.05] tracking-[-0.03em] [text-wrap:balance] sm:text-5xl">
                {lead.title}
              </h2>
              {lead.excerpt && <p className="mt-3 line-clamp-3 text-white/70 sm:text-lg">{lead.excerpt}</p>}
              <span className="font-display mt-5 inline-flex items-center gap-2 rounded-full bg-rose-500 px-5 py-2.5 text-sm font-bold text-white transition group-hover:bg-rose-400 sm:text-base">
                Read the story <ArrowRight size={16} className="transition group-hover:translate-x-1" />
              </span>
            </div>
          </Link>
        </section>
      ) : (
        <>
          <SectionHeading kicker="Stay in the loop" title="Lottery news" />
          <p className="text-muted">No news yet. Check back soon.</p>
        </>
      )}

      {rest.length > 0 && (
        <section className="pt-12">
          <SectionHeading kicker="Earlier" title="More stories" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((post) => (
              <Link
                key={post.id}
                href={`/news/${post.slug}`}
                className="group flex flex-col overflow-hidden rounded-[1.75rem] bg-surface ring-1 ring-black/5 transition hover:-translate-y-1 hover:shadow-[0_24px_40px_-24px_rgb(29_21_48/0.5)]"
              >
                <div className="relative aspect-[16/10] overflow-hidden">
                  <Thumb post={post} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  {post.published_at && <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{formatDrawDate(post.published_at)}</p>}
                  <h3 className="font-display mt-1.5 text-xl font-bold leading-snug">{post.title}</h3>
                  {post.excerpt && <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">{post.excerpt}</p>}
                  <span className="font-display mt-auto inline-flex items-center gap-1 pt-4 text-sm font-bold text-rose-600">
                    Read <ArrowUpRight size={16} className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
