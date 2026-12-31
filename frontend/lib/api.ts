import type { Lottery, LotteryDraw, Page, Post } from './types'
import { localizeLottery, type Locale } from './i18n'
import { findReview, isAvailableIn } from './reviews'
import { FDJ_SLUG, getOfficialDraws, withOfficialDraws, withOfficialResults } from './fdj'
import { routePlayLinks, spanishLinks } from './thelotter'

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api'

// How long API data (and so every page built from it) is cached, in seconds. Scrapes run every
// 15 minutes, so 5 minutes keeps pages fresh while serving almost every visit from the cache.
// Admin edits show up on the site within this time.
export const API_REVALIDATE_SECONDS = 300

async function getJson<T>(path: string): Promise<T | null> {
  const response = await fetch(`${API_BASE}${path}`, { next: { revalidate: API_REVALIDATE_SECONDS } })

  // Not found is a real answer (the page 404s). Server errors throw instead, so a cached page
  // keeps being served rather than being replaced by an empty one while the API is down.
  if (response.status === 404) {
    return null
  }
  if (!response.ok) {
    throw new Error(`API ${path} returned ${response.status}`)
  }

  return response.json() as Promise<T>
}

// Sends direct theLotter links in written content through /go/, so they carry the tags too.
function withPlayLinks<T extends { content: string | null } | null>(item: T): T {
  return item?.content ? { ...item, content: routePlayLinks(item.content) } : item
}

// The editor's ready-made links are English ones, so point those in Spanish pages at the Spanish addresses.
function withPageLinks<T extends Page | null>(page: T): T {
  const routed = withPlayLinks(page)
  return routed?.content && routed.page_type.endsWith('_es') ? { ...routed, content: spanishLinks(routed.content) } : routed
}

// `locale` sets the language of the lottery names and descriptions. Lotteries that are only a written page
// are left out of other languages until that text is translated.
export async function getLotteries(locale: Locale = 'en'): Promise<Lottery[]> {
  const [data, pages] = await Promise.all([getJson<Lottery[]>('/lotteries'), locale === 'en' ? [] : getPages()])
  return (data ?? [])
    .filter((l) => isAvailableIn(l, locale, pages))
    .map((l) => (locale === 'en' ? l : { ...localizeLottery(l, locale), description: findReview(pages, l.slug, locale)?.excerpt ?? null }))
}

export function getLottery(slug: string, locale: Locale = 'en') {
  return getJson<Lottery>(`/lotteries/${slug}`).then((l) => l && withOfficialResults(localizeLottery(l, locale)))
}

// Every stored draw for one lottery, newest first (for the results checker).
export async function getLotteryDraws(slug: string): Promise<LotteryDraw[]> {
  const draws = (await getJson<LotteryDraw[]>(`/lotteries/${slug}/draws`)) ?? []
  return slug === FDJ_SLUG ? withOfficialDraws(draws, await getOfficialDraws()) : draws
}

export function getPages() {
  return getJson<Page[]>('/pages').then((data) => (data ?? []).map((page) => withPageLinks(page)))
}

export function getPage(slug: string) {
  return getJson<Page>(`/pages/${slug}`).then(withPageLinks)
}

// Newest first. The API sorts too; sorting here keeps the order right even against an older backend.
export function getPosts() {
  return getJson<Post[]>('/posts').then((data) =>
    (data ?? []).sort((a, b) => (b.published_at ?? '').localeCompare(a.published_at ?? '') || b.id - a.id),
  )
}

export function getPost(slug: string) {
  return getJson<Post>(`/posts/${slug}`).then(withPlayLinks)
}

// theLotter slugs of active lotteries, used to check /go/ links. Cached for 5 minutes so
// redirects stay fast. Returns null if the API can't be reached, so callers can fail open.
export async function getPlayableSlugs(): Promise<Set<string> | null> {
  try {
    const response = await fetch(`${API_BASE}/lotteries`, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(3000),
    })
    if (!response.ok) return null
    const lotteries = (await response.json()) as Lottery[]
    if (!Array.isArray(lotteries) || lotteries.length === 0) return null
    return new Set(lotteries.map((l) => l.thelotter_slug?.toLowerCase()).filter((s): s is string => Boolean(s)))
  } catch {
    return null
  }
}

// Whether the browser says somebody clicked or tapped to get here. "none" means it doesn't say.
export type Gesture = 'yes' | 'no' | 'none'

export interface ClickPayload {
  slug: string
  placement: string | null
  target_url: string
  ip: string | null
  country: string | null
  region: string | null
  city: string | null
  user_agent: string | null
  referer: string | null
  gesture: Gesture
}

export interface VisitPayload {
  path: string
  source: string | null
  active: boolean
  automated: boolean
  ip: string | null
  country: string | null
  user_agent: string | null
}

export const trackClick = (payload: ClickPayload) => record('clicks', payload)
export const trackVisit = (payload: VisitPayload) => record('visits', payload)

async function record(endpoint: string, payload: ClickPayload | VisitPayload): Promise<void> {
  try {
    await fetch(`${API_BASE}/${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(3000),
    })
  } catch {
    // Tracking must never block or break the page or redirect.
  }
}
