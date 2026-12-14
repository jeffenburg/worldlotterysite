import type { CSSProperties } from 'react'

// A decorative glossy ball with no number. Purely visual.
export function Sphere({
  color,
  size,
  className = '',
  style,
}: {
  color: string
  size: number
  className?: string
  style?: CSSProperties
}) {
  return (
    <span
      aria-hidden
      className={`sphere pointer-events-none absolute block ${className}`}
      style={{ '--ball': color, width: size, height: size, ...style } as CSSProperties}
    />
  )
}
