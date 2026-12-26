import { Fragment } from 'react'
import Link from 'next/link'
import { BookOpen, Clock, RefreshCw } from 'lucide-react'
import type { Page } from '@/lib/types'
import { formatDrawDate } from '@/lib/format'
import type { Locale } from '@/lib/i18n'
import { messages } from '@/lib/messages'
import { accentFor, GOLD_HEX, SPHERE_HEXES } from '@/lib/theme'
import { decorativeNumbers, readingMinutes, withHeadingIds } from '@/lib/guide'
import { GuideDraws } from '@/components/guide-draws'
import { LotteryBall } from '@/components/lottery-ball'
import { Sphere } from '@/components/sphere'

// {draws Europe/Dublin: usa-powerball, eurojackpot}, with the paragraph the editor puts around it.
const DRAWS_TOKEN = /(?:<p>\s*)?\{draws\s+([\w/+-]+)\s*:\s*([\w\s,-]+)\}(?:\s*<\/p>)?/

const KICKER = 'inline-flex items-center gap-1.5 rounded-full bg-rose-500 px-3 py-1 font-bold uppercase tracking-[0.12em] text-white'

// A guide page: a dark header card (kicker, title, intro, section links, decorative balls)
// and the CMS content below it.
export function GuideArticle({ page, locale = 'en' }: { page: Page; locale?: Locale }) {
  const t = messages(locale).guide
  const accent = accentFor(page.slug)
  const { html, headings } = withHeadingIds(page.content ?? '')
  const minutes = readingMinutes(page.content)
  // Text, time zone, lotteries, text, …
  const parts = html.split(DRAWS_TOKEN)
  const balls = decorativeNumbers(page.slug)

  return (
    <article className="pb-16">
      <header className="mx-auto max-w-6xl px-4 pt-3 sm:px-6 sm:pt-8">
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-ink text-white">
          <div
            aria-hidden
            className="absolute inset-0 -z-10"
            style={{
              backgroundImage: `radial-gradient(65% 85% at 0% 0%, ${accent.hex}66, transparent 70%), radial-gradient(55% 75% at 100% 100%, rgb(99 102 241 / 0.35), transparent 70%)`,
            }}
          />
          <div aria-hidden className="grain absolute inset-0 -z-10" />
          <Sphere color={accent.hex} size={170} className="float -right-14 -top-16 -z-10 opacity-50" />
          <Sphere color={GOLD_HEX} size={44} className="float right-[30%] top-8 -z-10 opacity-60 hidden sm:block" style={{ animationDelay: '-3s' }} />
          <Sphere color={SPHERE_HEXES[4]} size={28} className="float left-[46%] top-6 -z-10 opacity-60 hidden lg:block" style={{ animationDelay: '-1.5s' }} />

          <div className="relative grid gap-8 px-5 pb-7 pt-7 sm:px-10 sm:pb-10 sm:pt-12 lg:grid-cols-[1fr_auto] lg:items-end">
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs font-semibold text-white/75 sm:text-sm">
                {/* Only English has a page that lists the guides. */}
                {locale === 'en' ? (
                  <Link href="/guides" className={`${KICKER} transition hover:bg-rose-400`}>
                    <BookOpen size={13} /> {t.kicker}
                  </Link>
                ) : (
                  <span className={KICKER}>
                    <BookOpen size={13} /> {t.kicker}
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5">
                  <Clock size={13} /> {t.minutes(minutes)}
                </span>
                {page.updated_at && (
                  <span className="inline-flex items-center gap-1.5">
                    <RefreshCw size={13} /> {t.updated(formatDrawDate(page.updated_at, locale))}
                  </span>
                )}
              </p>

              <h1 className="font-display mt-4 max-w-3xl text-[2.35rem] font-extrabold leading-[0.98] tracking-[-0.035em] [text-wrap:balance] sm:text-6xl">
                {page.title}
              </h1>
              {page.excerpt && <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/75 sm:text-lg">{page.excerpt}</p>}
            </div>

            {/* Decorative draw: five balls and a gold bonus, the same for every visit to this guide. */}
            <div aria-hidden className="flex items-center gap-1.5 sm:gap-2 lg:pb-2">
              {balls.main.map((n, i) => (
                <LotteryBall key={n} number={n} accent={accent} size="md" index={i} />
              ))}
              <span className="mx-0.5 text-lg font-bold text-white/40">+</span>
              <LotteryBall number={balls.bonus} variant="bonus" accent={accent} size="md" index={5} />
            </div>
          </div>

          {headings.length > 1 && (
            <nav aria-label={t.sections} className="relative border-t border-white/10 bg-black/15 px-5 py-4 sm:px-10">
              <p className="mb-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-white/50">{t.sections}</p>
              <ol className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
                {headings.map((h, i) => (
                  <li key={h.id} className="shrink-0">
                    <a
                      href={`#${h.id}`}
                      className="group inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-white/10 px-3 py-1.5 text-sm font-semibold text-white/85 ring-1 ring-white/10 transition hover:bg-white hover:text-ink"
                    >
                      <span className="text-xs font-bold text-white/45 transition group-hover:text-ink/45">{i + 1}</span>
                      {h.text}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          )}
        </div>
      </header>

      {html && (
        // Admin-authored CMS content, not user-submitted, so it's safe to render as HTML.
        <div className="mx-auto mt-10 max-w-3xl px-4 sm:px-6">
          {parts.map((part, i) => (
            <Fragment key={i}>
              {i % 3 === 0 && part.trim() && <div className="prose prose-neutral max-w-none [&_h2]:scroll-mt-28" dangerouslySetInnerHTML={{ __html: part }} />}
              {i % 3 === 1 && <GuideDraws timeZone={part} slugs={parts[i + 1].split(',').map((slug) => slug.trim())} locale={locale} />}
            </Fragment>
          ))}
        </div>
      )}
    </article>
  )
}
