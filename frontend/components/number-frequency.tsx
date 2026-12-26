import type { Locale } from '@/lib/i18n'
import { messages } from '@/lib/messages'
import type { Lottery, NumberCount } from '@/lib/types'
import { accentFor } from '@/lib/theme'
import { LotteryBall } from './lottery-ball'

// Most-drawn numbers across every stored draw (lottery.number_stats from the API).
export function NumberFrequency({ lottery, locale = 'en' }: { lottery: Lottery; locale?: Locale }) {
  const accent = accentFor(lottery.slug)
  const stats = lottery.number_stats
  const t = messages(locale)
  const hot = stats?.main.slice(0, 10) ?? []
  const bonus = stats?.bonus.slice(0, 5) ?? []

  if (!stats || stats.draw_count < 2 || hot.length === 0) {
    return <p className="text-sm text-muted">{t.stats.notEnough}</p>
  }

  return (
    <div>
      <Bars rows={hot} max={hot[0].count} accent={accent} drawCount={stats.draw_count} locale={locale} />

      {bonus.length > 0 && (
        <div className="mt-6 border-t border-black/5 pt-5">
          <p className="font-display text-sm font-bold">{t.stats.mostDrawnBonus}</p>
          <div className="mt-3 flex flex-wrap gap-3">
            {bonus.map((n) => (
              <div key={n.number} className="flex items-center gap-2 rounded-full bg-background py-1 pl-1 pr-3 ring-1 ring-black/5">
                <LotteryBall number={n.number} accent={accent} size="sm" variant="bonus" bonusLabel={t.common.bonusNumber} />
                <span className="text-sm text-muted">{n.count}×</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function Bars({ rows, max, accent, drawCount, locale }: { rows: NumberCount[]; max: number; accent: ReturnType<typeof accentFor>; drawCount: number; locale: Locale }) {
  const t = messages(locale).stats
  return (
    <div className="space-y-3">
      {rows.map((n) => (
        <div key={n.number} className="flex items-center gap-3">
          <LotteryBall number={n.number} accent={accent} size="sm" />
          <div className="h-3 flex-1 overflow-hidden rounded-full bg-background ring-1 ring-black/5">
            <div className={`h-3 rounded-full ${accent.solid}`} style={{ width: `${(n.count / max) * 100}%` }} />
          </div>
          <span className="w-24 shrink-0 text-right text-sm text-muted" title={t.share(Math.round((n.count / drawCount) * 100))}>
            {t.drawn(n.count)}
          </span>
        </div>
      ))}
    </div>
  )
}
