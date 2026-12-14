import Link from 'next/link'
import { Ticket, Newspaper, BookOpen, LayoutGrid, SearchCheck, Trophy } from 'lucide-react'
import { DesktopNav, MobileNav } from './mobile-nav'

const NAV_LINKS = [
  { href: '/lotteries', label: 'Lotteries', icon: LayoutGrid },
  { href: '/results', label: 'Results', icon: Trophy },
  { href: '/check-my-results', label: 'Check my results', icon: SearchCheck },
  { href: '/guides', label: 'Guides', icon: BookOpen },
  { href: '/news', label: 'News', icon: Newspaper },
]

export function LogoMark({
  size = 40,
  color = '#f43f5e',
  iconClassName = 'text-white',
}: {
  size?: number
  color?: string
  iconClassName?: string
}) {
  return (
    <span
      className={`sphere flex items-center justify-center ${iconClassName}`}
      style={{ '--ball': color, width: size, height: size } as React.CSSProperties}
    >
      <Ticket size={size * 0.45} strokeWidth={2.4} className="relative z-10 -rotate-12" />
    </span>
  )
}

export function SiteHeader() {
  const links = NAV_LINKS.map(({ href, label, icon: Icon }) => ({ href, label, icon: <Icon size={16} /> }))

  return (
    <header className="site-header sticky top-0 z-30 text-white">
      <div className="relative mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6 sm:py-3">
        <Link href="/" className="wiggle-on-hover flex items-center gap-2.5">
          <span className="wiggle-target">
            <LogoMark color="#ffc53d" iconClassName="text-ink" />
          </span>
          <span className="font-display flex items-center gap-1.5 text-xl font-extrabold leading-none tracking-tight [text-shadow:0_2px_0_rgb(0_0_0/0.12)]">
            World Lottery
            <span className="inline-block -rotate-6 rounded-md bg-gold px-1.5 py-0.5 text-base text-ink shadow-[0_2px_0_rgb(0_0_0/0.18)] [text-shadow:none]">
              Site
            </span>
          </span>
        </Link>

        <DesktopNav links={links} />
        <MobileNav links={links} />
      </div>
    </header>
  )
}
