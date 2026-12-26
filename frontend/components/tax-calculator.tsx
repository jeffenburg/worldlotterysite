'use client'

import { useState } from 'react'
import { INTL_LOCALE, regionName, type Locale } from '@/lib/i18n'
import { afterTax, HOMES, TICKETS, ticketById } from '@/lib/lottery-tax'
import { ui } from '@/lib/messages/ui'

const OTHER = 'other'
const field = 'mt-1.5 h-12 w-full rounded-xl bg-background px-3 text-base font-semibold ring-1 ring-black/10'

// `jackpots`: the current jackpot of each lottery by slug, used to fill in the prize.
export function TaxCalculator({ jackpots, locale }: { jackpots: Record<string, number>; locale: Locale }) {
  const t = ui(locale).tax
  const startingPrize = (id: string) => jackpots[ticketById(id).slug] ?? 1_000_000
  const [ticketId, setTicketId] = useState(TICKETS[0].id)
  const [prize, setPrize] = useState(startingPrize(TICKETS[0].id))
  const [home, setHome] = useState(locale === 'en' ? HOMES[0].code : OTHER)
  const [usJackpot, setUsJackpot] = useState(true)
  const [stateTax, setStateTax] = useState('0')

  const ticket = ticketById(ticketId)
  const us = ticket.soldIn === 'US'
  const statePercent = Math.min(20, Math.max(0, Number(stateTax) || 0))
  const result = afterTax({ prize, ticket, home, usJackpot, stateTax: statePercent })
  const money = (n: number) => `${us ? '$' : '€'}${new Intl.NumberFormat(INTL_LOCALE[locale], { maximumFractionDigits: 0 }).format(n)}`

  const lines: [label: string, amount: string][] = [
    [t.advertised, money(prize)],
    ...(us && usJackpot ? [[t.cash, money(result.cash)] as [string, string]] : []),
    [t.taxIn(regionName(ticket.soldIn, locale)), result.tax > 0 ? `−${money(result.tax)}` : money(0)],
    ...(result.state > 0 ? [[t.state, `−${money(result.state)}`] as [string, string]] : []),
    ...(result.reclaim > 0
      ? [[t.paid, money(result.paid)] as [string, string], [t.reclaim, `+${money(result.reclaim)}`] as [string, string]]
      : []),
  ]

  return (
    <div className="grid overflow-hidden rounded-[1.75rem] bg-surface ring-1 ring-black/5 lg:grid-cols-2">
      <div className="space-y-5 p-6 sm:p-8">
        <label className="block text-sm font-semibold">
          {t.ticket}
          <select
            value={ticketId}
            onChange={(e) => {
              setTicketId(e.target.value)
              setPrize(startingPrize(e.target.value))
            }}
            className={field}
          >
            {TICKETS.map((option) => (
              <option key={option.id} value={option.id}>
                {option.lottery} ({regionName(option.soldIn, locale)})
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm font-semibold">
          {t.prize} ({us ? 'USD' : 'EUR'})
          <input
            inputMode="numeric"
            value={prize ? new Intl.NumberFormat(INTL_LOCALE[locale]).format(prize) : ''}
            onChange={(e) => setPrize(Number(e.target.value.replace(/\D/g, '').slice(0, 12)))}
            className={field}
          />
        </label>

        <label className="block text-sm font-semibold">
          {t.home}
          <select value={home} onChange={(e) => setHome(e.target.value)} className={field}>
            {HOMES.map(({ code }) => (
              <option key={code} value={code}>
                {regionName(code, locale)}
              </option>
            ))}
            <option value={OTHER}>{t.otherHome}</option>
          </select>
        </label>

        {us && (
          <>
            <label className="flex items-start gap-3 text-sm font-semibold">
              <input type="checkbox" checked={usJackpot} onChange={(e) => setUsJackpot(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-rose-500" />
              {t.usJackpot}
            </label>
            <label className="block text-sm font-semibold">
              {t.stateTax}
              <input type="number" min={0} max={20} step={0.1} value={stateTax} onChange={(e) => setStateTax(e.target.value)} aria-describedby="state-tax-help" className={field} />
              <span id="state-tax-help" className="mt-1.5 block font-normal text-muted">
                {t.stateHelp}
              </span>
            </label>
          </>
        )}
      </div>

      <div className="bg-ink p-6 text-white sm:p-8" aria-live="polite">
        <dl className="space-y-3 text-sm">
          {lines.map(([label, amount]) => (
            <div key={label} className="flex items-baseline justify-between gap-4 border-b border-white/10 pb-3">
              <dt className="text-white/70">{label}</dt>
              <dd className="font-display whitespace-nowrap text-base font-bold tabular-nums">{amount}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 text-sm font-semibold text-white/70">{result.homeKnown ? t.keep : t.beforeHome}</p>
        <p className="font-display mt-1 break-words text-[2.25rem] font-extrabold leading-none tracking-tight text-gold sm:text-5xl">{money(result.paid + result.reclaim)}</p>
        <p className="mt-4 text-sm leading-relaxed text-white/70">
          {result.homeKnown ? t.noHomeTax(regionName(home, locale)) : t.unknownHome} {result.reclaim > 0 && t.reclaimNote}
        </p>
      </div>
    </div>
  )
}
