import type { Metadata } from 'next'
import Link from 'next/link'
import { HandCoins, Heart, Info, ShieldCheck, Sparkles } from 'lucide-react'
import { Sphere } from '@/components/sphere'
import { GOLD_HEX, SPHERE_HEXES } from '@/lib/theme'

export const metadata: Metadata = {
  title: 'About Us & How We Make Money',
  description:
    'World Lottery Site is a tiny independent lottery site. Here is who we are, how we make money (commission from theLotter), where our facts come from and what we track.',
  alternates: { canonical: '/about' },
}

const SECTIONS = [
  { id: 'who-we-are', icon: Sparkles, title: 'Who we are' },
  { id: 'how-we-make-money', icon: HandCoins, title: 'How we make money' },
  { id: 'our-facts', icon: Info, title: 'Where our facts come from' },
  { id: 'privacy', icon: ShieldCheck, title: 'Privacy' },
  { id: 'play-responsibly', icon: Heart, title: 'Play responsibly' },
] as const

function Section({ id, children }: { id: (typeof SECTIONS)[number]['id']; children: React.ReactNode }) {
  const { icon: Icon, title } = SECTIONS.find((s) => s.id === id)!
  return (
    <section id={id} className="scroll-mt-28 rounded-[1.75rem] bg-surface p-6 ring-1 ring-black/5 sm:p-8">
      <h2 className="font-display flex items-center gap-3 text-2xl font-extrabold sm:text-3xl">
        <span className="sphere flex h-10 w-10 items-center justify-center text-white" style={{ '--ball': SPHERE_HEXES[SECTIONS.findIndex((s) => s.id === id) % SPHERE_HEXES.length] } as React.CSSProperties}>
          <Icon size={18} className="relative z-10" />
        </span>
        {title}
      </h2>
      <div className="prose prose-neutral mt-4 max-w-none">{children}</div>
    </section>
  )
}

export default function AboutPage() {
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
        <p className="inline-flex items-center gap-1.5 rounded-full bg-rose-500 px-3 py-1 text-xs font-bold uppercase tracking-[0.12em]">About us</p>
        <h1 className="font-display mt-4 max-w-3xl text-[2.35rem] font-extrabold leading-[0.98] tracking-[-0.035em] [text-wrap:balance] sm:text-6xl">
          A tiny lottery site, <span className="text-gold">honestly run</span>
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/75 sm:text-lg">
          No big company, no call centre, no hype. Just jackpots, results and plain-English guides, plus a straight answer about how we pay the bills.
        </p>
        <nav aria-label="On this page" className="mt-6 flex flex-wrap gap-2">
          {SECTIONS.map((s) => (
            <a key={s.id} href={`#${s.id}`} className="rounded-full bg-white/10 px-3 py-1.5 text-sm font-semibold text-white/85 ring-1 ring-white/10 transition hover:bg-white hover:text-ink">
              {s.title}
            </a>
          ))}
        </nav>
      </header>

      <div className="mx-auto mt-8 grid max-w-3xl gap-5">
        <Section id="who-we-are">
          <p>
            World Lottery Site is a small, independent site run by one or two people who like lotteries a bit too much. We&apos;re not a lottery, we
            don&apos;t sell tickets, and we&apos;re not connected to any lottery operator.
          </p>
          <p>
            What we do: track jackpots and results for lotteries around the world, explain how each game really works, and keep the numbers honest,
            including the not-so-fun ones, like the odds.
          </p>
        </Section>

        <Section id="how-we-make-money">
          <p>
            <strong>We earn a commission from theLotter.</strong> Many &ldquo;Play&rdquo; buttons and links on this site go to theLotter, an online
            service that buys official lottery tickets on players&apos; behalf. If you buy tickets after following one of our links, theLotter pays us
            a commission.
          </p>
          <ul>
            <li>It doesn&apos;t change the price you pay.</li>
            <li>It doesn&apos;t change what we write: odds, prices and rules are the same whether or not a lottery is on theLotter.</li>
            <li>We&apos;d rather you play a little, for fun, than a lot. See &ldquo;Play responsibly&rdquo; below.</li>
          </ul>
        </Section>

        <Section id="our-facts">
          <p>
            Jackpots and results update automatically several times an hour. Our reviews and guides are checked against the official lottery operators
            and reputable news reports, and each one shows the date it was last updated. Hot and cold number stats come from our own archive of past
            draws. The <Link href="/powerball-hot-cold-numbers">Powerball hot and cold numbers</Link> also use the New York Lottery&apos;s published draw history.
          </p>
          <p>
            We do our best, but mistakes happen. Always check your ticket against the official lottery before you celebrate (or despair).
          </p>
        </Section>

        <Section id="privacy">
          <p>There are no accounts, no newsletter and no advertising cookies here.</p>
          <p>
            The one thing we record is clicks on links to theLotter: which link was clicked and on which page, the time, your browser type and your
            approximate location (worked out from your IP address). We use it to see which links are useful. We don&apos;t sell it or share it with
            anyone. Once you&apos;re on theLotter&apos;s site, their own privacy policy applies.
          </p>
        </Section>

        <Section id="play-responsibly">
          <p>Lotteries are a game of chance and are designed to pay out less than they take in. Play for fun, never as a plan.</p>
          <ul>
            <li>You must be 18 or over to play (older in some places).</li>
            <li>Set a budget you&apos;re happy to lose, and stick to it.</li>
            <li>Never chase losses or spend money meant for bills.</li>
            <li>
              If it stops being fun, talk to someone: <a href="https://www.begambleaware.org" target="_blank" rel="noopener">BeGambleAware</a> in the
              UK, or call 1-800-GAMBLER in the US.
            </li>
          </ul>
          <p>
            New to all this? Start with our guide on <Link href="/pages/how-to-play-the-lottery">how to play the lottery</Link>.
          </p>
        </Section>
      </div>
    </div>
  )
}
