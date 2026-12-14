import Link from 'next/link'
import { LogoMark } from './site-header'
import { resultsPath } from '@/lib/results'
import type { Lottery, Page, Post } from '@/lib/types'

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="font-display text-xs font-bold uppercase tracking-[0.18em] text-gold">{title}</p>
      <ul className="mt-3 space-y-2 text-sm">{children}</ul>
    </div>
  )
}

export function SiteFooter({ lotteries, pages, posts }: { lotteries: Lottery[]; pages: Page[]; posts: Post[] }) {
  const countries = [...new Set(lotteries.map((l) => l.country).filter(Boolean))] as string[]

  return (
    <footer className="relative mt-16 overflow-hidden bg-ink text-white">
      <div aria-hidden className="grain absolute inset-0" />
      <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-5">
          <FooterColumn title="Countries">
            {countries.slice(0, 8).map((country) => (
              <li key={country}>
                <Link href={`/lotteries?country=${encodeURIComponent(country)}`} className="text-white/65 transition hover:text-white">
                  {country}
                </Link>
              </li>
            ))}
          </FooterColumn>

          <FooterColumn title="Lotteries">
            {lotteries.slice(0, 8).map((lottery) => (
              <li key={lottery.id}>
                <Link href={`/lotteries/${lottery.slug}`} className="text-white/65 transition hover:text-white">
                  {lottery.name}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/lotteries" className="font-semibold text-rose-400 transition hover:text-rose-300">
                View all lotteries
              </Link>
            </li>
          </FooterColumn>

          <FooterColumn title="Results">
            {lotteries.filter((l) => l.latest_draw).slice(0, 8).map((lottery) => (
              <li key={lottery.id}>
                <Link href={resultsPath(lottery.slug)} className="text-white/65 transition hover:text-white">
                  {lottery.name} results
                </Link>
              </li>
            ))}
            <li>
              <Link href="/results" className="font-semibold text-rose-400 transition hover:text-rose-300">
                All results
              </Link>
            </li>
          </FooterColumn>

          <FooterColumn title="Guides">
            {pages.slice(0, 8).map((page) => (
              <li key={page.id}>
                <Link href={`/pages/${page.slug}`} className="text-white/65 transition hover:text-white">
                  {page.title}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/guides" className="font-semibold text-rose-400 transition hover:text-rose-300">
                All guides
              </Link>
            </li>
          </FooterColumn>

          <FooterColumn title="News">
            {posts.slice(0, 8).map((post) => (
              <li key={post.id}>
                <Link href={`/news/${post.slug}`} className="text-white/65 transition hover:text-white">
                  {post.title}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/news" className="font-semibold text-rose-400 transition hover:text-rose-300">
                All news
              </Link>
            </li>
          </FooterColumn>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-sm text-white/55 sm:flex-row">
          <div className="flex items-center gap-2">
            <LogoMark size={30} />
            <span>© {new Date().getFullYear()} World Lottery. Independent results & information site.</span>
          </div>
          <p className="flex items-center gap-2">
            <span className="font-display rounded-full border border-white/25 px-2 py-0.5 text-xs font-bold text-white">18+</span>
            Not affiliated with any lottery operator. Always play responsibly.
          </p>
        </div>

        <div className="mt-5 flex flex-col items-center justify-between gap-3 text-xs text-white/45 sm:flex-row">
          <nav aria-label="About this site" className="flex flex-wrap justify-center gap-x-5 gap-y-2 font-semibold">
            <Link href="/about" className="transition hover:text-white">About us</Link>
            <Link href="/about#how-we-make-money" className="transition hover:text-white">How we make money</Link>
            <Link href="/about#privacy" className="transition hover:text-white">Privacy</Link>
            <Link href="/about#play-responsibly" className="transition hover:text-white">Play responsibly</Link>
          </nav>
          <p className="text-center sm:text-right">We earn a commission when you buy tickets through our links to theLotter.</p>
        </div>
      </div>
    </footer>
  )
}
