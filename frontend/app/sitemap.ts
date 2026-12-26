import type { MetadataRoute } from 'next'
import { getLotteries, getPages, getPosts } from '@/lib/api'
import { guidePages } from '@/lib/content'
import { COUNTRY_GUIDES } from '@/lib/country-guides'
import { HOT_COLD_GAMES } from '@/lib/draw-history'
import { alternates, isTranslated, LOCALES, localePath } from '@/lib/i18n'
import { isAvailableIn } from '@/lib/reviews'
import { SITE_URL } from '@/lib/site'

// Route handlers like this one are built once per deploy unless they say otherwise, so new
// pages and posts would only appear after the next deploy. Rebuild it at most once an hour.
export const revalidate = 3600

const url = (path: string) => `${SITE_URL}${path}`
const date = (value: string | null | undefined) => (value ? new Date(value) : undefined)

// /sitemap.xml — every public page, built from live data.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [lotteries, pages, posts] = await Promise.all([getLotteries(), getPages(), getPosts()])
  const newestDraw = lotteries
    .map((l) => l.latest_draw?.draw_date)
    .filter(Boolean)
    .sort()
    .at(-1)

  const entries: MetadataRoute.Sitemap = [
    { url: url('/'), changeFrequency: 'daily', priority: 1 },
    { url: url('/results'), lastModified: date(newestDraw), changeFrequency: 'daily', priority: 0.9 },
    { url: url('/lotteries'), changeFrequency: 'daily', priority: 0.8 },
    { url: url('/check-my-results'), changeFrequency: 'monthly', priority: 0.7 },
    ...Object.values(HOT_COLD_GAMES).map((g) => ({
      url: url(g.path),
      lastModified: date(lotteries.find((l) => l.slug === g.slug)?.latest_draw?.draw_date),
      changeFrequency: 'daily' as const,
      priority: 0.8,
    })),
    { url: url('/biggest-lottery-jackpots'), lastModified: date(newestDraw), changeFrequency: 'daily', priority: 0.8 },
    { url: url('/lottery-draw-times'), changeFrequency: 'daily', priority: 0.8 },
    { url: url('/lottery-tax-calculator'), changeFrequency: 'monthly', priority: 0.7 },
    // Each is in one language only, at its own address.
    ...Object.values(COUNTRY_GUIDES).map((g) => ({ url: url(g.path), lastModified: date(g.updated), changeFrequency: 'monthly' as const, priority: 0.7 })),
    { url: url('/news'), lastModified: date(posts[0]?.published_at), changeFrequency: 'daily', priority: 0.7 },
    { url: url('/guides'), changeFrequency: 'weekly', priority: 0.5 },
    { url: url('/about'), changeFrequency: 'yearly', priority: 0.3 },

    ...lotteries
      .filter((l) => l.latest_draw)
      .map((l) => ({
        url: url(`/results/${l.slug}`),
        lastModified: date(l.latest_draw?.draw_date),
        changeFrequency: 'daily' as const,
        priority: 0.8,
      })),

    ...lotteries.map((l) => ({
      url: url(`/lotteries/${l.slug}`),
      lastModified: date(l.updated_at),
      changeFrequency: 'daily' as const,
      priority: 0.7,
    })),

    ...posts.map((p) => ({
      url: url(`/news/${p.slug}`),
      lastModified: date(p.updated_at ?? p.published_at),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),

    ...guidePages(pages).map((p) => ({
      url: url(`/pages/${p.slug}`),
      lastModified: date(p.updated_at),
      changeFrequency: 'monthly' as const,
      priority: 0.5,
    })),
  ]

  // Pages that exist in several languages are listed once per language, each pointing to the others.
  // Lotteries with only a written page are English only until it is translated.
  const englishOnly = new Set(lotteries.filter((l) => !isAvailableIn(l, 'es')).map((l) => `/lotteries/${l.slug}`))
  return entries.flatMap((entry) => {
    const path = entry.url.slice(SITE_URL.length) || '/'
    if (!isTranslated(path) || englishOnly.has(path)) return [entry]
    const languages = Object.fromEntries(Object.entries(alternates('en', path)?.languages ?? {}).map(([lang, p]) => [lang, url(String(p))]))
    return LOCALES.map((locale) => ({ ...entry, url: url(localePath(locale, path)), alternates: { languages } }))
  })
}
