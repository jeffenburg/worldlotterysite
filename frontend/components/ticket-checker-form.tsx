'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { Search } from 'lucide-react'
import type { PickShape } from '@/lib/checker'
import { countryName, localePath, type Locale } from '@/lib/i18n'
import { ui } from '@/lib/messages/ui'

export interface CheckerLottery {
  slug: string
  name: string
  country: string | null
  shape: PickShape
}

// Pick a lottery, type your numbers into ball-shaped boxes, check. Submits as a plain GET
// (?lottery=…&n=…&x=…) so results pages are shareable and work without JavaScript.
export function TicketCheckerForm({
  lotteries,
  selected,
  main,
  extra,
  locked = false,
  locale = 'en',
}: {
  lotteries: CheckerLottery[]
  selected?: string
  main: number[]
  extra: number[]
  // One lottery only (e.g. on its results page): no lottery picker, and the steps aren't numbered.
  locked?: boolean
  locale?: Locale
}) {
  const t = ui(locale)
  const action = localePath(locale, '/check-my-results')
  const router = useRouter()
  const [slug, setSlug] = useState(selected ?? '')
  const [error, setError] = useState<string | null>(null)
  const lottery = lotteries.find((l) => l.slug === slug)
  const keepValues = slug === selected

  const byCountry = new Map<string, CheckerLottery[]>()
  for (const l of [...lotteries].sort((a, b) => a.name.localeCompare(b.name))) {
    const country = countryName(l.country ?? 'Other', locale)
    byCountry.set(country, [...(byCountry.get(country) ?? []), l])
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const values = (name: string) => data.getAll(name).map(String).map((v) => v.trim()).filter(Boolean)
    const n = values('n')
    const x = values('x')

    if (!slug) return setError(t.errorNoLottery)
    if (n.length === 0) return setError(t.errorNoNumbers)
    if (new Set(n).size !== n.length) return setError(t.errorRepeated)

    setError(null)
    const query = new URLSearchParams({ lottery: slug })
    n.forEach((v) => query.append('n', v))
    x.forEach((v) => query.append('x', v))
    router.push(`${action}?${query}`, { scroll: false })
  }

  // Jump to the next box once two digits are in.
  function onInput(event: FormEvent<HTMLInputElement>) {
    const input = event.currentTarget
    if (input.value.length < 2) return
    const boxes = [...(input.form?.querySelectorAll<HTMLInputElement>('input[data-ball]') ?? [])]
    boxes[boxes.indexOf(input) + 1]?.focus()
  }

  return (
    <form action={action} method="get" onSubmit={onSubmit} className="rounded-[1.5rem] bg-white p-4 text-foreground shadow-[0_20px_40px_-24px_rgb(0_0_0/0.6)] sm:p-6">
      {locked ? (
        <input type="hidden" name="lottery" value={slug} />
      ) : (
      <>
      <label htmlFor="lottery" className="text-xs font-bold uppercase tracking-[0.16em] text-muted">
        1. {t.yourLottery}
      </label>
      <select
        id="lottery"
        name="lottery"
        value={slug}
        onChange={(e) => {
          setSlug(e.target.value)
          setError(null)
        }}
        className="font-display mt-2 block w-full rounded-2xl bg-background px-4 py-3 text-base font-bold ring-1 ring-black/10 focus:outline-none focus:ring-2 focus:ring-rose-500"
      >
        <option value="">{t.chooseLottery}</option>
        {[...byCountry.keys()].sort((a, b) => a.localeCompare(b)).map((country) => (
          <optgroup key={country} label={country}>
            {byCountry.get(country)!.map((l) => (
              <option key={l.slug} value={l.slug}>
                {l.name}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
      </>
      )}

      {lottery && (
        <div key={lottery.slug}>
          <p className={`${locked ? '' : 'mt-5 '}text-xs font-bold uppercase tracking-[0.16em] text-muted`}>
            {locked ? '' : '2. '}
            {t.yourNumbers(lottery.shape.main)}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {Array.from({ length: lottery.shape.main }, (_, i) => (
              <BallInput key={i} name="n" label={t.numberLabel(i + 1)} defaultValue={keepValues ? main[i] : undefined} onInput={onInput} />
            ))}
          </div>

          {lottery.shape.extra > 0 && (
            <>
              <p className="mt-4 text-xs font-bold uppercase tracking-[0.16em] text-muted">
                {t.yourExtra(lottery.shape.extra)}
                <span className="ml-1 font-medium normal-case tracking-normal">{t.extraExamples}</span>
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {Array.from({ length: lottery.shape.extra }, (_, i) => (
                  <BallInput key={i} name="x" label={t.extraLabel(i + 1)} gold defaultValue={keepValues ? extra[i] : undefined} onInput={onInput} />
                ))}
              </div>
            </>
          )}
          <p className="mt-3 text-xs text-muted">{t.leaveEmpty}</p>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700">
          {error}
        </p>
      )}

      <button
        type="submit"
        className="font-display mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-rose-500 px-6 py-3.5 text-base font-bold text-white transition hover:bg-rose-400 sm:w-auto"
      >
        <Search size={18} /> {t.checkNumbers}
      </button>
    </form>
  )
}

function BallInput({
  name,
  label,
  defaultValue,
  gold = false,
  onInput,
}: {
  name: string
  label: string
  defaultValue?: number
  gold?: boolean
  onInput: (event: FormEvent<HTMLInputElement>) => void
}) {
  return (
    <input
      data-ball
      name={name}
      aria-label={label}
      defaultValue={defaultValue}
      inputMode="numeric"
      pattern="[0-9]*"
      maxLength={2}
      autoComplete="off"
      onInput={onInput}
      className={`font-display h-12 w-12 rounded-full text-center text-lg font-extrabold ring-2 transition focus:outline-none focus:ring-4 sm:h-14 sm:w-14 sm:text-xl ${
        gold ? 'bg-amber-50 ring-amber-400 focus:ring-amber-300' : 'bg-background ring-black/15 focus:ring-rose-400'
      }`}
    />
  )
}
