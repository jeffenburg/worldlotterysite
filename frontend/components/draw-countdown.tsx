'use client'

import { useSyncExternalStore } from 'react'
import { formatRelativeDraw } from '@/lib/format'

// One shared 1-second clock for every countdown on the page.
const listeners = new Set<() => void>()
let timer: ReturnType<typeof setInterval> | undefined

function subscribe(callback: () => void) {
  listeners.add(callback)
  if (!timer) {
    timer = setInterval(() => listeners.forEach((l) => l()), 1000)
  }
  return () => {
    listeners.delete(callback)
    if (listeners.size === 0 && timer) {
      clearInterval(timer)
      timer = undefined
    }
  }
}

const getSnapshot = () => Math.floor(Date.now() / 1000)
// On the server (and during hydration) there is no clock, so render the static fallback.
const getServerSnapshot = () => null

const WEEK = 7 * 24 * 3600

function parts(seconds: number) {
  return {
    d: Math.floor(seconds / 86400),
    h: Math.floor((seconds % 86400) / 3600),
    m: Math.floor((seconds % 3600) / 60),
    s: seconds % 60,
  }
}

const pad = (n: number) => String(n).padStart(2, '0')

export function DrawCountdown({
  at,
  variant = 'inline',
}: {
  at: string | null | undefined
  variant?: 'inline' | 'blocks'
}) {
  const now = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

  if (!at) return <span>Date TBA</span>

  const target = Math.floor(new Date(at).getTime() / 1000)
  const remaining = now === null ? null : target - now

  // Static text before the clock starts, or when the draw is far off.
  if (remaining === null || remaining > WEEK) {
    if (variant === 'blocks') {
      return <span className="font-display text-2xl font-extrabold">{formatRelativeDraw(at)}</span>
    }
    return <span>{formatRelativeDraw(at)}</span>
  }

  if (remaining <= 0) {
    return <span className="font-semibold">Drawing now · results soon</span>
  }

  const { d, h, m, s } = parts(remaining)

  if (variant === 'blocks') {
    const units = [
      ...(d > 0 ? [{ v: d, l: 'days' }] : []),
      { v: h, l: 'hrs' },
      { v: m, l: 'min' },
      { v: s, l: 'sec' },
    ]
    return (
      <span className="flex gap-2" aria-label={`${d} days ${h} hours ${m} minutes ${s} seconds`}>
        {units.map((u) => (
          <span key={u.l} className="flex min-w-[3.25rem] flex-col items-center rounded-xl bg-ink px-2 py-1.5 text-white ring-1 ring-white/15">
            <span className="font-display text-2xl font-extrabold tabular-nums leading-none">{pad(u.v)}</span>
            <span className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-white/60">{u.l}</span>
          </span>
        ))}
      </span>
    )
  }

  return (
    <span className="tabular-nums">
      {d > 0 ? `${d}d ${pad(h)}h ${pad(m)}m` : `${pad(h)}h ${pad(m)}m ${pad(s)}s`}
    </span>
  )
}
