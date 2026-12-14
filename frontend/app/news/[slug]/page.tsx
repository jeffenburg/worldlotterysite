import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowUpRight, ChevronRight, Newspaper } from 'lucide-react'
import { getLotteries, getPost, getPosts } from '@/lib/api'
import { formatDrawDate } from '@/lib/format'
import { accentFor, SPHERE_HEXES } from '@/lib/theme'
import { bestDescription, pageTitle, SITE_NAME, textSnippet } from '@/lib/site'
import { postStructuredData } from '@/lib/structured-data'
import { JsonLd } from '@/components/json-ld'
import type { Lottery, Post } from '@/lib/types'
import { LotteryCard } from '@/components/lottery-card'
import { SectionHeading } from '@/components/section-heading'
import { Sphere } from '@/components/sphere'

// Lotteries the article talks about come first, then the biggest jackpots fill the rest.
function lotteriesFor(post: Post, lotteries: Lottery[], count: number): Lottery[] {
  const text = `${post.title} ${post.excerpt ?? ''} ${post.content ?? ''}`.toLowerCase()
  const mentioned = lotteries.filter((l) => text.includes(l.name.toLowerCase()))
  const rest = lotteries.filter((l) => !mentioned.includes(l))
  return [...mentioned, ...rest].slice(0, count)
}

// No pages are built ahead of time: each one is built on its first visit, then served from the
// cache and rebuilt in the background at most every 5 minutes (ISR; see API_REVALIDATE_SECONDS).
export function generateStaticParams() {
  return []
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const post = await getPost(slug)

  if (!post) {
    return { title: 'Article not found' }
  }

  return {
    title: pageTitle(post.meta_title || post.title),
    description: bestDescription(post.meta_description, post.excerpt, textSnippet(post.content)),
    alternates: { canonical: `/news/${post.slug}` },
    openGraph: {
      type: 'article',
      siteName: SITE_NAME,
      publishedTime: post.published_at ?? undefined,
      ...(post.image_url ? { images: [post.image_url] } : {}),
    },
  }
}

export default async function NewsPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const [post, lotteries, posts] = await Promise.all([getPost(slug), getLotteries(), getPosts()])

  if (!post) {
    notFound()
  }

  const related = lotteriesFor(post, lotteries, 3)
  const words = (post.content ?? '').replace(/<[^>]*>/g, ' ').split(/\s+/).filter(Boolean).length
  const readMinutes = Math.max(1, Math.round(words / 220))
  const morePosts = posts.filter((p) => p.id !== post.id).slice(0, 4)

  return (
    <>
    <JsonLd data={postStructuredData(post, bestDescription(post.meta_description, post.excerpt, textSnippet(post.content)))} />
    {/* Header: the featured image as a full-bleed card with the headline over it, or a dark stage without one. */}
    <header className="mx-auto max-w-6xl px-4 pt-3 sm:px-6 sm:pt-8">
      <div className="relative isolate overflow-hidden rounded-[2rem] bg-ink text-white">
        {post.image_url ? (
          <div className="relative aspect-[4/3] w-full sm:aspect-[21/9]">
            <Image src={post.image_url} alt={post.title} fill priority sizes="(min-width: 1152px) 1152px, 100vw" className="object-cover" />
            <div aria-hidden className="absolute inset-x-0 top-0 -bottom-1 bg-gradient-to-t from-ink from-10% via-ink/60 to-transparent" />
          </div>
        ) : (
          <>
            <div
              aria-hidden
              className="absolute inset-0 -z-10"
              style={{
                backgroundImage:
                  'radial-gradient(60% 80% at 10% 0%, rgb(244 63 94 / 0.4), transparent 70%), radial-gradient(50% 70% at 100% 100%, rgb(99 102 241 / 0.35), transparent 70%)',
              }}
            />
            <div aria-hidden className="grain absolute inset-0 -z-10" />
            <Sphere color={SPHERE_HEXES[0]} size={150} className="float -right-10 -top-12 -z-10 opacity-60" />
            <Sphere color={SPHERE_HEXES[3]} size={36} className="float right-[22%] bottom-6 -z-10 opacity-70" style={{ animationDelay: '-2s' }} />
          </>
        )}

        <div className={`relative px-5 sm:px-10 ${post.image_url ? '-mt-24 pb-6 sm:-mt-44 sm:pb-10' : 'pb-7 pt-8 sm:pb-12 sm:pt-14'}`}>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-white/75 sm:text-sm">
            <Link
              href="/news"
              className="inline-flex items-center gap-1.5 rounded-full bg-rose-500 px-3 py-1 font-bold uppercase tracking-[0.12em] text-white transition hover:bg-rose-400"
            >
              <Newspaper size={13} /> News
            </Link>
            {post.published_at && <span>{formatDrawDate(post.published_at)}</span>}
            <span aria-hidden className="h-1 w-1 rounded-full bg-white/40" />
            <span>{readMinutes} min read</span>
          </p>
          <h1 className="font-display mt-3 max-w-4xl text-[2rem] font-extrabold leading-[1.02] tracking-[-0.03em] [text-wrap:balance] sm:mt-4 sm:text-6xl">
            {post.title}
          </h1>
          {post.excerpt && <p className="mt-3 max-w-2xl text-base leading-relaxed text-white/75 sm:mt-4 sm:text-lg">{post.excerpt}</p>}
        </div>
      </div>
    </header>

    <article className="mx-auto max-w-3xl px-4 pb-4 sm:px-6">
      {post.content && (
        // Admin-authored CMS content, not user-submitted — safe to render as HTML.
        <div className="prose prose-neutral mt-8 max-w-none prose-img:rounded-2xl" dangerouslySetInnerHTML={{ __html: post.content }} />
      )}
    </article>

    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      {related.length > 0 && (
        <section className="pt-12">
          <SectionHeading
            kicker="Play the big ones"
            title="Jackpots worth a look"
            action={
              <Link
                href="/lotteries"
                className="font-display inline-flex items-center gap-1 rounded-full bg-surface px-4 py-2 text-sm font-bold ring-1 ring-black/5 transition hover:bg-ink hover:text-white"
              >
                All lotteries <ChevronRight size={16} />
              </Link>
            }
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((lottery) => (
              <LotteryCard key={lottery.id} lottery={lottery} />
            ))}
          </div>
        </section>
      )}

      {morePosts.length > 0 && (
        <section className="pt-14">
          <SectionHeading
            kicker="Keep reading"
            title="More lottery news"
            action={
              <Link
                href="/news"
                className="font-display inline-flex items-center gap-1 rounded-full bg-surface px-4 py-2 text-sm font-bold ring-1 ring-black/5 transition hover:bg-ink hover:text-white"
              >
                All news <ChevronRight size={16} />
              </Link>
            }
          />
          <div className="overflow-hidden rounded-[1.75rem] bg-surface ring-1 ring-black/5">
            {morePosts.map((p) => {
              const accent = accentFor(p.slug)
              return (
                <Link
                  key={p.id}
                  href={`/news/${p.slug}`}
                  className="group flex items-center gap-4 border-b border-black/5 p-4 transition last:border-b-0 hover:bg-background/60 sm:p-5"
                >
                  <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl sm:h-20 sm:w-28">
                    {p.image_url ? (
                      <Image src={p.image_url} alt="" fill sizes="112px" className="object-cover" />
                    ) : (
                      <span
                        className="flex h-full w-full items-center justify-center text-white"
                        style={{ background: `linear-gradient(140deg, ${accent.from}, ${accent.to})` }}
                      >
                        <Newspaper size={20} />
                      </span>
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    {p.published_at && <span className="block text-xs font-semibold text-muted">{formatDrawDate(p.published_at)}</span>}
                    <span className="font-display line-clamp-2 block text-lg font-bold leading-snug">{p.title}</span>
                  </span>
                  <ArrowUpRight size={18} className="shrink-0 text-muted transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground" />
                </Link>
              )
            })}
          </div>
        </section>
      )}
    </div>
    </>
  )
}
