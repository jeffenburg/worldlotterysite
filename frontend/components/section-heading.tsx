import type { ReactNode } from 'react'

export function SectionHeading({
  kicker,
  title,
  description,
  action,
}: {
  kicker?: string
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        {kicker && (
          <p className="mb-2 inline-flex items-center gap-2 rounded-full bg-ink px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-white">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-rose-400" />
            {kicker}
          </p>
        )}
        <h2 className="font-display text-3xl font-extrabold leading-[1.05] sm:text-[2.75rem]">{title}</h2>
        {description && <p className="mt-2 max-w-2xl text-muted">{description}</p>}
      </div>
      {action}
    </div>
  )
}
