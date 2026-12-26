'use client'

import { Analytics, type BeforeSendEvent } from '@vercel/analytics/next'
import { isLiveHost } from '@/lib/thelotter'

// Only visits to the live site count, not localhost or Vercel previews. Query strings are left out:
// on the results checker they hold the visitor's numbers.
function beforeSend(event: BeforeSendEvent): BeforeSendEvent | null {
  const url = new URL(event.url)
  return isLiveHost(url.host) ? { ...event, url: url.origin + url.pathname } : null
}

// Vercel Web Analytics: page views without cookies, shown on the Analytics tab in Vercel.
export function VisitTracking() {
  return <Analytics beforeSend={beforeSend} />
}
