import { NextResponse, after } from 'next/server'
import { EXTRA_PLAY_PATHS, theLotterPlayUrl } from '@/lib/thelotter'
import { getPlayableSlugs, trackClick } from '@/lib/api'

export const dynamic = 'force-dynamic'

function header(request: Request, name: string): string | null {
  const value = request.headers.get(name)
  return value ? decodeURIComponent(value) : null
}

// /go/{slug} or /go/{slug}/{placement}
// {slug} is theLotter's slug for the lottery. Unknown slugs (typos, lotteries we don't track)
// fall back to theLotter's homepage so the visitor still lands somewhere with our affiliate ID.
// The click is still recorded under the slug that was used, so bad links show up in Clicks.
export async function GET(request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params
  const [rawSlug, placement] = path
  const slug = rawSlug.toLowerCase()

  const known = slug === 'home' || slug in EXTRA_PLAY_PATHS ? null : await getPlayableSlugs()
  // If the lottery list couldn't be loaded, trust the slug rather than break real links.
  const url = known && !known.has(slug) ? theLotterPlayUrl('home') : theLotterPlayUrl(slug)

  if (!url) {
    return new NextResponse('Not found', { status: 404 })
  }

  // Geo headers are populated by Vercel (x-vercel-ip-*) or Cloudflare (cf-*); null elsewhere.
  const payload = {
    slug,
    placement: placement ?? null,
    target_url: url,
    ip: header(request, 'x-forwarded-for')?.split(',')[0].trim() ?? header(request, 'x-real-ip'),
    country: header(request, 'x-vercel-ip-country') ?? header(request, 'cf-ipcountry'),
    region: header(request, 'x-vercel-ip-country-region'),
    city: header(request, 'x-vercel-ip-city'),
    user_agent: header(request, 'user-agent'),
    referer: header(request, 'referer'),
  }

  after(() => trackClick(payload))

  return NextResponse.redirect(url, 302)
}
