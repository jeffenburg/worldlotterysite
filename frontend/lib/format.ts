import { INTL_LOCALE, type Locale } from './i18n'
import { ui } from './messages/ui'
import type { LotteryDraw } from './types'

const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  AUD: 'A$',
  CAD: 'C$',
  ZAR: 'R',
  JPY: '¥',
  HUF: 'Ft ',
  RON: 'lei ',
  PLN: 'zł ',
  PEN: 'S/',
  NZD: 'NZ$',
  BRL: 'R$',
  MXN: 'MX$',
  INR: '₹',
}

export function currencySymbol(currency: string | null | undefined): string {
  if (!currency) return ''
  return CURRENCY_SYMBOLS[currency] ?? `${currency} `
}

// Compact jackpot number for display, e.g. 389000000 -> "389M"
export function formatCompactAmount(value: string | number | null | undefined, locale: Locale = 'en'): string {
  const amount = typeof value === 'string' ? parseFloat(value) : value

  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return '—'
  }

  return new Intl.NumberFormat(INTL_LOCALE[locale], {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(amount)
}

export function formatMoney(value: string | number | null | undefined, currency?: string | null, locale: Locale = 'en'): string {
  const amount = typeof value === 'string' ? parseFloat(value) : value

  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return '—'
  }

  return `${currencySymbol(currency)}${new Intl.NumberFormat(INTL_LOCALE[locale]).format(amount)}`
}

// A scraped jackpot of 0 (or none) means "not announced yet", so it isn't shown as an amount.
export function hasJackpot(value: string | number | null | undefined): boolean {
  const amount = typeof value === 'string' ? parseFloat(value) : value
  return typeof amount === 'number' && Number.isFinite(amount) && amount > 0
}

export function formatCompactMoney(value: string | number | null | undefined, currency?: string | null, locale: Locale = 'en'): string {
  return `${currencySymbol(currency)}${formatCompactAmount(value, locale)}`
}

export function formatUSD(value: string | number | null | undefined, locale: Locale = 'en'): string {
  const amount = typeof value === 'string' ? parseFloat(value) : value

  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return '—'
  }

  return `$${new Intl.NumberFormat(INTL_LOCALE[locale], {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(amount)}`
}

export function formatDrawDate(value: string | null | undefined, locale: Locale = 'en'): string {
  if (!value) return ui(locale).tba

  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(value))
}

// "Tuesday, Dec 29, 2026": the day of an upcoming draw, in the given time zone.
export function formatNextDrawDay(value: string, timeZone: string | undefined, locale: Locale = 'en'): string {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric', timeZone }).format(new Date(value))
}

// "11:00 PM Eastern Time". The zone's name is always shown: a time without one means nothing to a visitor abroad.
export function formatNextDrawTime(value: string, timeZone: string | undefined, locale: Locale = 'en'): string {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], { hour: 'numeric', minute: '2-digit', timeZone, timeZoneName: 'longGeneric' }).format(new Date(value))
}

// "Today", "Tomorrow", "in 4 days", or a short date for anything further out / in the past.
// Days are counted where the lottery is drawn, so a late-night US draw isn't "tomorrow" because it is already tomorrow in London.
export function formatRelativeDraw(value: string | null | undefined, locale: Locale = 'en', timeZone = 'UTC'): string {
  if (!value) return ui(locale).dateTba

  const target = new Date(value)
  const dayNumber = (d: Date) => Date.parse(new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d)) / (1000 * 60 * 60 * 24)
  const diffDays = Math.round(dayNumber(target) - dayNumber(new Date()))

  if (diffDays === 0) return ui(locale).today
  if (diffDays === 1) return ui(locale).tomorrow
  if (diffDays > 1 && diffDays <= 6) return ui(locale).inDays(diffDays)

  return new Intl.DateTimeFormat(INTL_LOCALE[locale], { month: 'short', day: 'numeric', year: 'numeric', timeZone }).format(target)
}

// "Ireland Time" for Europe/Dublin, or null if the zone's name is wrong (it can be typed by hand in a guide).
export function timeZoneLabel(timeZone: string, locale: Locale): string | null {
  try {
    const parts = new Intl.DateTimeFormat(INTL_LOCALE[locale], { hour: 'numeric', timeZone, timeZoneName: 'longGeneric' }).formatToParts(new Date())
    return parts.find((p) => p.type === 'timeZoneName')?.value ?? null
  } catch {
    return null
  }
}

// Draw dates are calendar dates stored as midnight UTC, so format them in UTC or they can
// show as the previous day in timezones behind UTC. e.g. "Sat, Dec 12, 2026"
export function formatDrawDay(value: string | null | undefined, weekday: 'short' | 'long' | false = 'short', locale: Locale = 'en'): string {
  if (!value) return ui(locale).tba

  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    ...(weekday ? { weekday } : {}),
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(value))
}

// The draw_time of a second draw held on the same ticket.
export const SECOND_DRAW = '2'

// The day of a past draw. Lotteries drawn more than once a day also have a time ("13:00", where it is
// drawn), e.g. "Sat, Dec 26, 2026 · 1:00 PM". A second draw on the same ticket says so instead.
export function formatDraw(draw: Pick<LotteryDraw, 'draw_date' | 'draw_time'>, weekday: 'short' | 'long' | false = 'short', locale: Locale = 'en'): string {
  const day = formatDrawDay(draw.draw_date, weekday, locale)
  if (!draw.draw_time) return day
  if (draw.draw_time === SECOND_DRAW) return `${day} · ${ui(locale).secondDraw}`
  const time = new Intl.DateTimeFormat(INTL_LOCALE[locale], { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' }).format(new Date(`1970-01-01T${draw.draw_time}:00Z`))
  return `${day} · ${time}`
}
