import type { Accent } from '@/lib/theme'
import { Sphere } from './sphere'

// Glossy spheres tucked into the corners of an accent panel, like stray balls from the draw machine.
export function DecorativeCircles({ accent, className = '' }: { accent: Accent; className?: string }) {
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      <Sphere color={accent.hex} size={150} className="-right-12 -top-14 opacity-60" />
      <Sphere color={accent.hex} size={34} className="right-24 top-10 opacity-50" />
      <div className="grain absolute inset-0" />
    </div>
  )
}
