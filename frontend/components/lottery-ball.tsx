import type { CSSProperties } from 'react'
import { GOLD_HEX, type Accent } from '@/lib/theme'

const SIZES = {
  xs: 'h-7 w-7 text-[12px]',
  sm: 'h-9 w-9 text-[14px]',
  md: 'h-11 w-11 text-[17px]',
  lg: 'h-16 w-16 text-[26px]',
  // Big, but six still fit on one line of a phone.
  hero: 'h-11 w-11 text-[17px] sm:h-16 sm:w-16 sm:text-[26px]',
  xl: 'h-20 w-20 text-[32px]',
}

// A glossy draw-machine ball. Main balls take the lottery's accent; bonus balls are gold.
// Pass `index` to have the balls drop in one after another.
export function LotteryBall({
  number,
  variant = 'main',
  accent,
  size = 'md',
  index,
  dim = false,
  bonusLabel = 'Bonus number',
}: {
  number: number
  variant?: 'main' | 'bonus'
  accent: Accent
  size?: keyof typeof SIZES
  index?: number
  // Faded out, e.g. a drawn number the player didn't match.
  dim?: boolean
  // Tooltip on bonus balls, in the page's language.
  bonusLabel?: string
}) {
  const style = {
    '--ball': variant === 'bonus' ? GOLD_HEX : accent.hex,
    ...(index !== undefined ? { '--i': index } : {}),
  } as CSSProperties

  return (
    <span
      className={`ball ${SIZES[size]} ${index !== undefined ? 'ball-drop' : ''} ${dim ? 'opacity-30 saturate-0' : ''}`}
      style={style}
      title={variant === 'bonus' ? bonusLabel : undefined}
    >
      <span>{number}</span>
    </span>
  )
}
