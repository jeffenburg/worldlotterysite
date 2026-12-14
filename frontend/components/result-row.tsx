import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import type { Lottery, LotteryDraw } from '@/lib/types'
import { accentFor } from '@/lib/theme'
import { formatDrawDay, formatMoney, hasJackpot } from '@/lib/format'
import { isBonusBall, resultsPath } from '@/lib/results'
import { LotteryBall } from './lottery-ball'
import { RoundFlag } from './round-flag'

// One row of a results board, linking to that lottery's results page. Rows are meant to sit stacked inside a rounded container.
export function ResultRow({ draw, lottery }: { draw: LotteryDraw; lottery: Lottery }) {
  const accent = accentFor(lottery.slug)
  const numbers = draw.numbers ?? []
  const mainNumbers = numbers.filter((n) => n.type === 'main').sort((a, b) => a.position - b.position)
  const otherNumbers = numbers.filter(isBonusBall).sort((a, b) => a.position - b.position)

  return (
    <Link
      href={resultsPath(lottery.slug)}
      className="group relative flex flex-col gap-3 border-b border-black/5 px-5 py-4 transition last:border-b-0 hover:bg-background/60 sm:flex-row sm:items-center sm:gap-6 sm:px-6"
    >
      <span aria-hidden className="absolute inset-y-3 left-0 w-1 rounded-r-full" style={{ background: accent.hex }} />

      <div className="flex min-w-0 items-center gap-3 sm:w-56 sm:shrink-0">
        <RoundFlag country={lottery.country} size="md" />
        <div className="min-w-0">
          <p className="font-display truncate font-bold">{lottery.name}</p>
          <p className="text-xs text-muted">{formatDrawDay(draw.draw_date)}</p>
        </div>
      </div>

      <div className="flex flex-1 flex-wrap items-center gap-1.5">
        {mainNumbers.map((n) => (
          <LotteryBall key={n.id} number={n.number} accent={accent} size="sm" />
        ))}
        {otherNumbers.map((n) => (
          <LotteryBall key={n.id} number={n.number} accent={accent} size="sm" variant="bonus" />
        ))}
        {numbers.length === 0 && <span className="text-sm text-muted">Numbers pending</span>}
      </div>

      <div className="flex items-center justify-between gap-2 sm:justify-end">
        {hasJackpot(draw.jackpot) && (
          <p className="text-sm text-muted">
            Jackpot <span className="font-display font-bold text-foreground">{formatMoney(draw.jackpot, draw.jackpot_currency ?? lottery.jackpot_currency)}</span>
          </p>
        )}
        <ChevronRight size={18} className="text-muted transition group-hover:translate-x-0.5 group-hover:text-foreground" />
      </div>
    </Link>
  )
}
