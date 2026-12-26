import Link from 'next/link'
import { LogoMark } from './site-header'
import { guidePath } from '@/lib/content'
import { HOT_COLD_GAMES, type HotColdKey } from '@/lib/draw-history'
import { countryName, localePath, type Locale } from '@/lib/i18n'
import { messages } from '@/lib/messages'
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

export function SiteFooter({ lotteries, pages, posts, locale = 'en' }: { lotteries: Lottery[]; pages: Page[]; posts: Post[]; locale?: Locale }) {
  const { common, footer: t, hotCold } = messages(locale)
  const link = (path: string) => localePath(locale, path)
  const tools = [
    ['/biggest-lottery-jackpots', t.jackpots],
    ['/lottery-draw-times', t.drawTimes],
    ['/lottery-tax-calculator', t.tax],
    ['/check-my-results', common.checkMyResults],
    ...Object.entries(HOT_COLD_GAMES).map(([key, game]) => [game.path, t.hotCold(hotCold.games[key as HotColdKey].name)]),
  ]
  const countries = [...new Set(lotteries.map((l) => l.country).filter(Boolean))] as string[]

  return (
    <footer className="relative mt-16 overflow-hidden bg-ink text-white">
      <div aria-hidden className="grain absolute inset-0" />
      <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className={`grid grid-cols-2 gap-8 ${locale === 'en' ? 'sm:grid-cols-3 lg:grid-cols-6' : pages.length > 0 ? 'sm:grid-cols-3 lg:grid-cols-5' : 'sm:grid-cols-4'}`}>
          <FooterColumn title={t.countries}>
            {countries.slice(0, 8).map((country) => (
              <li key={country}>
                <Link href={link(`/lotteries?country=${encodeURIComponent(country)}`)} className="text-white/65 transition hover:text-white">
                  {countryName(country, locale)}
                </Link>
              </li>
            ))}
          </FooterColumn>

          <FooterColumn title={common.lotteries}>
            {lotteries.slice(0, 8).map((lottery) => (
              <li key={lottery.id}>
                <Link href={link(`/lotteries/${lottery.slug}`)} className="text-white/65 transition hover:text-white">
                  {lottery.name}
                </Link>
              </li>
            ))}
            <li>
              <Link href={link('/lotteries')} className="font-semibold text-rose-400 transition hover:text-rose-300">
                {t.allLotteries}
              </Link>
            </li>
          </FooterColumn>

          <FooterColumn title={common.results}>
            {lotteries.filter((l) => l.latest_draw).slice(0, 8).map((lottery) => (
              <li key={lottery.id}>
                <Link href={resultsPath(lottery.slug, locale)} className="text-white/65 transition hover:text-white">
                  {common.resultsFor(lottery.name)}
                </Link>
              </li>
            ))}
            <li>
              <Link href={link('/results')} className="font-semibold text-rose-400 transition hover:text-rose-300">
                {common.allResults}
              </Link>
            </li>
          </FooterColumn>

          <FooterColumn title={t.tools}>
            {tools.map(([path, label]) => (
              <li key={path}>
                <Link href={link(path)} className="text-white/65 transition hover:text-white">
                  {label}
                </Link>
              </li>
            ))}
          </FooterColumn>

          {(locale === 'en' || pages.length > 0) && (
            <FooterColumn title={common.guides}>
              {pages.slice(0, 8).map((page) => (
                <li key={page.id}>
                  <Link href={guidePath(page)} className="text-white/65 transition hover:text-white">
                    {page.title}
                  </Link>
                </li>
              ))}
              {/* Only English has a page that lists the guides. */}
              {locale === 'en' && (
                <li>
                  <Link href="/guides" className="font-semibold text-rose-400 transition hover:text-rose-300">
                    {t.allGuides}
                  </Link>
                </li>
              )}
            </FooterColumn>
          )}

          {/* News is only written in English. */}
          {locale === 'en' && (
            <FooterColumn title={common.news}>
              {posts.slice(0, 8).map((post) => (
                <li key={post.id}>
                  <Link href={`/news/${post.slug}`} className="text-white/65 transition hover:text-white">
                    {post.title}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/news" className="font-semibold text-rose-400 transition hover:text-rose-300">
                  {t.allNews}
                </Link>
              </li>
            </FooterColumn>
          )}
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-sm text-white/55 sm:flex-row">
          <div className="flex items-center gap-2">
            <LogoMark size={30} />
            <span>© {new Date().getFullYear()} World Lottery. {t.tagline}</span>
          </div>
          <p className="flex items-center gap-2">
            <span className="font-display rounded-full border border-white/25 px-2 py-0.5 text-xs font-bold text-white">18+</span>
            {t.disclaimer}
          </p>
        </div>

        <div className="mt-5 flex flex-col items-center justify-between gap-3 text-xs text-white/45 sm:flex-row">
          <nav aria-label={t.aboutNav} className="flex flex-wrap justify-center gap-x-5 gap-y-2 font-semibold">
            <Link href={link('/about')} className="transition hover:text-white">{t.about}</Link>
            <Link href={link('/about#how-we-make-money')} className="transition hover:text-white">{t.money}</Link>
            <Link href={link('/about#privacy')} className="transition hover:text-white">{t.privacy}</Link>
            <Link href={link('/about#play-responsibly')} className="transition hover:text-white">{t.responsible}</Link>
          </nav>
          <p className="text-center sm:text-right">{t.commission}</p>
        </div>
      </div>
    </footer>
  )
}
