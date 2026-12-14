import Link from 'next/link'
import { ArrowUpRight, BookOpen, Clock } from 'lucide-react'
import type { Page } from '@/lib/types'
import { accentFor, accentPanelStyle, GOLD_HEX } from '@/lib/theme'
import { readingMinutes } from '@/lib/guide'
import { Sphere } from '@/components/sphere'

// A guide teaser: a colour panel with the title (like a ticket stub), then the intro and a link.
export function GuideCard({ page, index }: { page: Page; index: number }) {
  const accent = accentFor(page.slug)

  return (
    <Link
      href={`/pages/${page.slug}`}
      className="group relative flex flex-col overflow-hidden rounded-[1.75rem] bg-surface ring-1 ring-black/5 transition hover:-translate-y-1 hover:shadow-[0_24px_40px_-24px_rgb(29_21_48/0.5)]"
    >
      <div className="relative isolate overflow-hidden px-6 pb-7 pt-5 text-white" style={accentPanelStyle(accent)}>
        <div aria-hidden className="grain absolute inset-0 -z-10" />
        <Sphere color={GOLD_HEX} size={84} className="float -bottom-8 -right-6 -z-10 opacity-80 transition duration-500 group-hover:-translate-y-2" />
        <span
          aria-hidden
          className="font-display pointer-events-none absolute -top-5 right-3 -z-10 text-[6.5rem] font-extrabold leading-none text-white/15"
        >
          {String(index + 1).padStart(2, '0')}
        </span>

        <p className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.16em] text-white/85">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-black/20 px-2.5 py-1">
            <BookOpen size={12} /> Guide
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock size={12} /> {readingMinutes(page.content)} min read
          </span>
        </p>
        <h3 className="font-display mt-8 pr-12 text-2xl font-extrabold leading-[1.05] tracking-[-0.02em] [text-shadow:0_2px_0_rgb(0_0_0/0.12)] [text-wrap:balance] sm:text-[1.75rem]">
          {page.title}
        </h3>
      </div>

      <div className="flex flex-1 flex-col px-6 pb-6 pt-5">
        {page.excerpt && <p className="text-sm leading-relaxed text-muted">{page.excerpt}</p>}
        <span className={`font-display mt-auto inline-flex items-center gap-1 pt-5 text-sm font-bold ${accent.text}`}>
          Read the guide <ArrowUpRight size={16} className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  )
}
