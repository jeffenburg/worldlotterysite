'use client'

import { useSyncExternalStore } from 'react'
import { formatNextDrawDay, formatNextDrawTime } from '@/lib/format'
import type { Locale } from '@/lib/i18n'
import { ui } from '@/lib/messages/ui'

const subscribe = () => () => {}
const visitorZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone
// The server doesn't know where the visitor is, so their own time only appears in the browser.
const serverZone = () => null

// When the next draw is, on the local clock of the draw, then on the visitor's own clock if that differs.
export function NextDrawTime({ at, timeZone, locale }: { at: string; timeZone: string; locale: Locale }) {
  const zone = useSyncExternalStore(subscribe, visitorZone, serverZone)
  const clock = (tz: string) => new Intl.DateTimeFormat('en-GB', { dateStyle: 'short', timeStyle: 'short', timeZone: tz }).format(new Date(at))

  return (
    <>
      <time dateTime={at}>
        {formatNextDrawDay(at, timeZone, locale)} · {formatNextDrawTime(at, timeZone, locale)}
      </time>
      {zone && clock(zone) !== clock(timeZone) && (
        <span className="mt-0.5 block">
          {ui(locale).yourTime} {formatNextDrawDay(at, zone, locale)} · {formatNextDrawTime(at, zone, locale)}
        </span>
      )}
    </>
  )
}
