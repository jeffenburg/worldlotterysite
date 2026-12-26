import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { HandCoins, Heart, Info, ShieldCheck, Sparkles } from 'lucide-react'
import { Sphere } from '@/components/sphere'
import { alternates, type Locale } from '@/lib/i18n'
import { messages } from '@/lib/messages'
import { GOLD_HEX, SPHERE_HEXES } from '@/lib/theme'
import { aboutEn } from './about-text.en'
import { aboutEs } from './about-text.es'

// The ids are shared by every language: the footer links to them.
const SECTIONS = [
  { id: 'who-we-are', icon: Sparkles },
  { id: 'how-we-make-money', icon: HandCoins },
  { id: 'our-facts', icon: Info },
  { id: 'privacy', icon: ShieldCheck },
  { id: 'play-responsibly', icon: Heart },
] as const

export interface AboutText {
  metaTitle: string
  metaDescription: string
  kicker: string
  heading: [string, string]
  intro: string
  sections: Record<(typeof SECTIONS)[number]['id'], { title: string; body: ReactNode }>
}

const aboutText = (locale: Locale) => (locale === 'es' ? aboutEs : aboutEn)

export const aboutMetadata = (locale: Locale): Metadata => ({
  title: aboutText(locale).metaTitle,
  description: aboutText(locale).metaDescription,
  alternates: alternates(locale, '/about'),
})

export function AboutPage({ locale }: { locale: Locale }) {
  const t = aboutText(locale)

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-3 sm:px-6 sm:pt-8">
      <header className="relative isolate overflow-hidden rounded-[2rem] bg-ink px-5 pb-8 pt-8 text-white sm:px-10 sm:pb-12 sm:pt-14">
        <div
          aria-hidden
          className="absolute inset-0 -z-10"
          style={{ backgroundImage: 'radial-gradient(60% 80% at 10% 0%, rgb(244 63 94 / 0.4), transparent 70%), radial-gradient(50% 70% at 100% 100%, rgb(99 102 241 / 0.35), transparent 70%)' }}
        />
        <div aria-hidden className="grain absolute inset-0 -z-10" />
        <Sphere color={GOLD_HEX} size={150} className="float -right-10 -top-12 -z-10 opacity-60" />
        <p className="inline-flex items-center gap-1.5 rounded-full bg-rose-500 px-3 py-1 text-xs font-bold uppercase tracking-[0.12em]">{t.kicker}</p>
        <h1 className="font-display mt-4 max-w-3xl text-[2.35rem] font-extrabold leading-[0.98] tracking-[-0.035em] [text-wrap:balance] sm:text-6xl">
          {t.heading[0]}
          <span className="text-gold">{t.heading[1]}</span>
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/75 sm:text-lg">
          {t.intro}
        </p>
        <nav aria-label={messages(locale).common.onThisPage} className="mt-6 flex flex-wrap gap-2">
          {SECTIONS.map((s) => (
            <a key={s.id} href={`#${s.id}`} className="rounded-full bg-white/10 px-3 py-1.5 text-sm font-semibold text-white/85 ring-1 ring-white/10 transition hover:bg-white hover:text-ink">
              {t.sections[s.id].title}
            </a>
          ))}
        </nav>
      </header>

      <div className="mx-auto mt-8 grid max-w-3xl gap-5">
        {SECTIONS.map(({ id, icon: Icon }, i) => (
          <section key={id} id={id} className="scroll-mt-28 rounded-[1.75rem] bg-surface p-6 ring-1 ring-black/5 sm:p-8">
            <h2 className="font-display flex items-center gap-3 text-2xl font-extrabold sm:text-3xl">
              <span className="sphere flex h-10 w-10 items-center justify-center text-white" style={{ '--ball': SPHERE_HEXES[i % SPHERE_HEXES.length] } as React.CSSProperties}>
                <Icon size={18} className="relative z-10" />
              </span>
              {t.sections[id].title}
            </h2>
            <div className="prose prose-neutral mt-4 max-w-none">{t.sections[id].body}</div>
          </section>
        ))}
      </div>
    </div>
  )
}
