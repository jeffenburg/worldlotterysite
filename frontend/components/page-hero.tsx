import type { ReactNode } from 'react'
import { GOLD_HEX, SPHERE_HEXES } from '@/lib/theme'
import { Sphere } from '@/components/sphere'

// The dark header of a tool or live-table page. The second part of the heading is gold.
export function PageHero({ heading, intro, children }: { heading: string[]; intro: string; children?: ReactNode }) {
  return (
    <header className="relative isolate overflow-hidden rounded-[2rem] bg-ink text-white">
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{ backgroundImage: 'radial-gradient(60% 80% at 0% 0%, rgb(244 63 94 / 0.38), transparent 70%), radial-gradient(55% 75% at 100% 100%, rgb(99 102 241 / 0.32), transparent 70%)' }}
      />
      <div aria-hidden className="grain absolute inset-0 -z-10" />
      <Sphere color={GOLD_HEX} size={110} className="float -right-8 -top-10 -z-10 opacity-60" />
      <Sphere color={SPHERE_HEXES[2]} size={90} className="float -bottom-10 right-1/3 -z-10 hidden opacity-40 sm:block" />
      <div className="px-5 pb-6 pt-6 sm:px-10 sm:py-10">
        <h1 className="font-display max-w-3xl text-[2.1rem] font-extrabold leading-[1] tracking-[-0.03em] sm:text-5xl">
          {heading[0]}
          <span className="text-gold">{heading[1]}</span>
        </h1>
        <p className="mt-4 max-w-2xl text-white/75 sm:text-lg">{intro}</p>
        {children}
      </div>
    </header>
  )
}
