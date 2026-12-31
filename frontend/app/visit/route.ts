import { after } from 'next/server'
import { trackVisit } from '@/lib/api'
import { ignoreCookie, isIgnored } from '@/lib/ignore-me'
import { visitorDetails } from '@/lib/request'
import { isLiveHost } from '@/lib/thelotter'

// Receives page views from components/visit-tracking.tsx and passes them to the backend.
export async function POST(request: Request) {
  const done = new Response(null, { status: 204 })
  // Only from our own pages on the live site.
  const origin = request.headers.get('origin')
  if (!isLiveHost(request.headers.get('host')) || !origin || !URL.canParse(origin) || !isLiveHost(new URL(origin).host)) return done

  // The site's owner, who asked not to be counted. Renewing the cookie keeps it from running out.
  if (isIgnored(request)) return new Response(null, { status: 204, headers: { 'Set-Cookie': ignoreCookie(true) } })

  let view
  try {
    view = JSON.parse((await request.text()).slice(0, 4000))
  } catch {
    return done
  }
  if (typeof view?.path !== 'string' || !view.path.startsWith('/')) return done

  const payload = {
    path: view.path.slice(0, 255),
    source: source(view.referrer),
    active: view.active === true,
    automated: view.automated === true,
    ...visitorDetails(request),
  }
  after(() => trackVisit(payload))
  return done
}

// The site a visitor came from: "google.com", or "direct" when there's none (typed, bookmarked, hidden).
// null means they were already on ours.
function source(referrer: unknown): string | null {
  if (typeof referrer !== 'string') return null
  if (!URL.canParse(referrer)) return 'direct'
  const { host } = new URL(referrer)
  if (isLiveHost(host)) return null
  return host.replace(/^www\./, '').slice(0, 100) || 'direct'
}
