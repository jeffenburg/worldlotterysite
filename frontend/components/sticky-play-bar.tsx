'use client'

import { useEffect, useState } from 'react'
import { ArrowRight, Ticket } from 'lucide-react'
import type { Locale } from '@/lib/i18n'
import { ui } from '@/lib/messages/ui'

// A slim bar pinned to the bottom of the screen on phones and tablets. It slides up as soon as the
// element with id `watchId` (the hero's own Play button) has scrolled up out of view.
export function StickyPlayBar({
  watchId,
  href,
  name,
  jackpot,
  accentHex,
  locale = 'en',
}: {
  watchId: string
  href: string
  name: string
  jackpot: string | null
  accentHex: string
  locale?: Locale
}) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const target = document.getElementById(watchId)
    if (!target) return
    const observer = new IntersectionObserver(([entry]) => {
      // Only once the button is above the viewport, not before it has come into view.
      setVisible(!entry.isIntersecting && entry.boundingClientRect.top < 0)
    })
    observer.observe(target)
    return () => observer.disconnect()
  }, [watchId])

  return (
    <div
      aria-hidden={!visible}
      className={`fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition duration-300 lg:hidden ${
        visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-full opacity-0'
      }`}
    >
      <div className="mx-auto flex max-w-xl items-center gap-3 rounded-full bg-ink py-2 pl-5 pr-2 text-white shadow-[0_18px_40px_-12px_rgb(0_0_0/0.6)] ring-1 ring-white/10">
        <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: accentHex }} />
        <span className="min-w-0 flex-1 leading-tight">
          <span className="block truncate text-xs font-semibold text-white/65">{name}</span>
          <span className="font-display block truncate text-lg font-extrabold">{jackpot ?? ui(locale).nextDraw}</span>
        </span>
        <a
          href={href}
          target="_blank"
          rel="noopener"
          tabIndex={visible ? 0 : -1}
          className="font-display inline-flex shrink-0 items-center gap-1.5 rounded-full bg-rose-500 px-5 py-3 text-sm font-extrabold transition hover:bg-rose-400"
        >
          <Ticket size={16} /> {ui(locale).playNow} <ArrowRight size={15} />
        </a>
      </div>
    </div>
  )
}
