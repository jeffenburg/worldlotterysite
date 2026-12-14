import type { Lottery, LotteryDraw, Page, Post } from './types'

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api'

async function getJson<T>(path: string): Promise<T | null> {
  const response = await fetch(`${API_BASE}${path}`, { cache: 'no-store' })

  if (!response.ok) {
    return null
  }

  return response.json() as Promise<T>
}

export function getLotteries() {
  return getJson<Lottery[]>('/lotteries').then((data) => data ?? [])
}

export function getLottery(slug: string) {
  return getJson<Lottery>(`/lotteries/${slug}`)
}

// Every stored draw for one lottery, newest first (for the results checker).
export function getLotteryDraws(slug: string) {
  return getJson<LotteryDraw[]>(`/lotteries/${slug}/draws`).then((data) => data ?? [])
}

export function getPages() {
  return getJson<Page[]>('/pages').then((data) => data ?? [])
}

export function getPage(slug: string) {
  return getJson<Page>(`/pages/${slug}`)
}

// Newest first. The API sorts too; sorting here keeps the order right even against an older backend.
export function getPosts() {
  return getJson<Post[]>('/posts').then((data) =>
    (data ?? []).sort((a, b) => (b.published_at ?? '').localeCompare(a.published_at ?? '') || b.id - a.id),
  )
}

export function getPost(slug: string) {
  return getJson<Post>(`/posts/${slug}`)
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
}

export async function trackClick(payload: ClickPayload): Promise<void> {
  try {
    await fetch(`${API_BASE}/clicks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(3000),
    })
  } catch {
    // Tracking must never block or break the redirect.
  }
}
