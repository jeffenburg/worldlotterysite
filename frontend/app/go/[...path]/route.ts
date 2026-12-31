import { NextResponse, after } from 'next/server'
import { continuePage } from '@/lib/continue-page'
import { isIgnored } from '@/lib/ignore-me'
import { CLICK_MARK, EXTRA_PLAY_PATHS, isLiveHost, pageTag, theLotterPlayUrl } from '@/lib/thelotter'
import { getPlayableSlugs, trackClick, type Gesture } from '@/lib/api'
import { header, visitorDetails } from '@/lib/request'

export const dynamic = 'force-dynamic'

type Context = { params: Promise<{ path: string[] }> }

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
//
// Crawlers open these addresses all day, and theLotter would see each one as traffic from us. So only a link
// that somebody clicked on our pages (it has CLICK_MARK) redirects straight away. Anything else, such as a link
// in an email or a browser without JavaScript, gets a page with a "Continue to theLotter" button. Nobody is
// ever refused, so a real visitor who ends up there is one press away.
// Only the live site redirects and records. Test hosts get a text page showing the address instead.
export async function GET(request: Request, { params }: Context) {
  const { path } = await params
  const referer = header(request, 'referer')
  const { url, slug, placement, locale, visitor } = await destination(request, path, referer)

  if (!isLiveHost(request.headers.get('host'))) return testPage(url)

  const payload = {
    slug,
    placement,
    target_url: url,
    ...visitor,
    region: header(request, 'x-vercel-ip-country-region'),
    city: header(request, 'x-vercel-ip-city'),
    referer,
    gesture: gesture(request),
  }

  if (!isIgnored(request)) after(() => trackClick(payload))

  if (!new URL(request.url).searchParams.has(CLICK_MARK)) return continuePage(locale, referer)
  return NextResponse.redirect(url, 302)
}

// The button on that page. The click was recorded when the page opened, so it isn't recorded again.
export async function POST(request: Request, { params }: Context) {
  const { path } = await params
  // The page the play link was on: the browser now gives the button's page as the referer. The form can be
  // missing or broken, which must not stop anyone.
  const from = await request.formData().then((form) => form.get('from'), () => null)
  const { url } = await destination(request, path, typeof from === 'string' ? from : null)

  return isLiveHost(request.headers.get('host')) ? NextResponse.redirect(url, 303) : testPage(url)
}

function testPage(url: string) {
  return new NextResponse(`Test site: this click was not sent to theLotter or recorded.\nThe live site would go to:\n${url}\n`)
}

async function destination(request: Request, path: string[], referer: string | null) {
  const [rawSlug, placement] = path
  const slug = rawSlug.toLowerCase()

  const known = slug === 'home' || slug in EXTRA_PLAY_PATHS ? null : await getPlayableSlugs()
  // If the lottery list couldn't be loaded, trust the slug rather than break real links.
  const target = known && !known.has(slug) ? 'home' : slug
  const visitor = visitorDetails(request)
  const locale = new URL(request.url).searchParams.get('lang') === 'es' ? 'es' : 'en'
  const url = theLotterPlayUrl(target, { country: visitor.country, page: pageTag(referer, placement ?? null), locale })

  return { url, slug, placement: placement ?? null, locale, visitor } as const
}
