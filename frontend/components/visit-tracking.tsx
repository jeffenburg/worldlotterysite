'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { isLiveHost } from '@/lib/thelotter'

// What people do on a page and most crawlers don't.
const SIGNS_OF_A_PERSON = ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'scroll', 'keydown'] as const

// Counts page views for the admin's Visits page, without cookies or anything else stored in the browser.
// Each one is sent when the visitor first does something, or as they leave if they never do.
export function VisitTracking() {
  const path = usePathname()
  // Lasts while someone moves around the site: opening the next page was itself something they did.
  const active = useRef(false)
  const firstPage = useRef(true)

  useEffect(() => {
    // Only the live site counts, not localhost or Vercel previews.
    if (!isLiveHost(window.location.host)) return

    let sent = false
    const send = () => {
      if (sent) return
      sent = true
      const view = {
        path,
        // The site they came from. Later pages were reached from our own.
        referrer: firstPage.current ? document.referrer : null,
        active: active.current,
        automated: navigator.webdriver === true,
      }
      firstPage.current = false
      navigator.sendBeacon('/visit', JSON.stringify(view))
    }

    if (active.current) {
      send()
      return
    }

    const onSign = (event: Event) => {
      if (!event.isTrusted) return
      active.current = true
      send()
    }
    const onHide = () => {
      if (document.visibilityState === 'hidden') send()
    }
    for (const sign of SIGNS_OF_A_PERSON) window.addEventListener(sign, onSign, { passive: true })
    document.addEventListener('visibilitychange', onHide)
    return () => {
      for (const sign of SIGNS_OF_A_PERSON) window.removeEventListener(sign, onSign)
      document.removeEventListener('visibilitychange', onHide)
    }
  }, [path])

  return null
}
