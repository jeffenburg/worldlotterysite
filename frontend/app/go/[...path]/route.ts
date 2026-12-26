import { NextResponse, after } from 'next/server'
import { EXTRA_PLAY_PATHS, isLiveHost, pageTag, theLotterPlayUrl } from '@/lib/thelotter'
import { getPlayableSlugs, trackClick, type Gesture } from '@/lib/api'
import { header, visitorDetails } from '@/lib/request'

export const dynamic = 'force-dynamic'

// Browsers send Sec-Fetch-User only when a click, tap or key press opened the address. Page scripts can't
// set these headers, and most crawlers don't. The backend uses this to tell people from crawlers.
function gesture(request: Request): Gesture {
  // HEAD requests (answered by this route too) and pages loaded in advance aren't clicks.
  if (request.method !== 'GET' || header(request, 'sec-purpose')?.includes('prefetch')) return 'no'
  if (header(request, 'sec-fetch-user') === '?1') return 'yes'
  return header(request, 'sec-fetch-mode') ? 'no' : 'none'
}

// /go/{slug} or /go/{slug}/{placement}
// {slug} is theLotter's slug for the lottery. Unknown slugs (typos, lotteries we don't track)
// fall back to theLotter's homepage so the visitor still lands somewhere with our affiliate ID.
// The click is still recorded under the slug that was used, so bad links show up in Clicks.
// ?lang=es (added to links on Spanish pages) opens theLotter in Spanish.
// Only the live site redirects and records. Test hosts get a text page showing the address instead.
export async function GET(request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params
  const [rawSlug, placement] = path
  const slug = rawSlug.toLowerCase()

  const known = slug === 'home' || slug in EXTRA_PLAY_PATHS ? null : await getPlayableSlugs()
  // If the lottery list couldn't be loaded, trust the slug rather than break real links.
  const target = known && !known.has(slug) ? 'home' : slug
  const visitor = visitorDetails(request)
  const referer = header(request, 'referer')
  const locale = new URL(request.url).searchParams.get('lang') === 'es' ? 'es' : 'en'
  const url = theLotterPlayUrl(target, { country: visitor.country, page: pageTag(referer, placement ?? null), locale })

  if (!isLiveHost(request.headers.get('host'))) {
    return new NextResponse(`Test site: this click was not sent to theLotter or recorded.\nThe live site would go to:\n${url}\n`)
  }

  const payload = {
    slug,
    placement: placement ?? null,
    target_url: url,
    ...visitor,
    region: header(request, 'x-vercel-ip-country-region'),
    city: header(request, 'x-vercel-ip-city'),
    referer,
    gesture: gesture(request),
  }

  after(() => trackClick(payload))

  return NextResponse.redirect(url, 302)
}
