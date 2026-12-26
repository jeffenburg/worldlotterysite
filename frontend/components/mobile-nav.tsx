'use client'

import { useState } from 'react'
import type { ReactNode } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Languages, Menu, X } from 'lucide-react'
import { switchPath, type Locale } from '@/lib/i18n'
import { ui } from '@/lib/messages/ui'

type NavLink = { href: string; label: string; icon: ReactNode }

function useIsActive() {
  const pathname = usePathname()
  return (href: string) => pathname === href || pathname.startsWith(`${href}/`)
}

export function DesktopNav({ links }: { links: NavLink[] }) {
  const isActive = useIsActive()

  return (
    <nav className="hidden items-center gap-1 lg:flex">
      {links.map(({ href, label, icon }) => {
        const active = isActive(href)
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={`font-display flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold transition ${
              active ? 'bg-white text-rose-600 shadow-[0_2px_0_rgb(0_0_0/0.15)]' : 'text-white/90 hover:bg-white/15 hover:text-white'
            }`}
          >
            {icon}
            {label}
          </Link>
        )
      })}
    </nav>
  )
}

// Links to this same page in the other language, or to that language's homepage if it isn't translated.
export function LanguageLink({ locale }: { locale: Locale }) {
  const pathname = usePathname()
  const other = locale === 'en' ? 'es' : 'en'
  const t = ui(locale)

  return (
    // A plain link: each language has its own root layout, so switching is a full page load anyway.
    <a
      href={switchPath(pathname, other)}
      hrefLang={other}
      lang={other}
      aria-label={t.switchToLabel}
      className="font-display flex h-10 items-center gap-1.5 rounded-full bg-white/15 px-3 text-sm font-bold text-white transition hover:bg-white/25"
    >
      <Languages size={16} />
      <span className="sm:hidden">{other.toUpperCase()}</span>
      <span className="hidden sm:inline">{t.switchTo}</span>
    </a>
  )
}

export function MobileNav({ links, locale }: { links: NavLink[]; locale: Locale }) {
  const [open, setOpen] = useState(false)
  const isActive = useIsActive()

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={ui(locale).toggleMenu}
        className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
      >
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>

      {open && (
        <div className="absolute inset-x-0 top-full rounded-b-[1.5rem] bg-ink px-4 pb-4 pt-5 shadow-[0_20px_40px_-20px_rgb(0_0_0/0.6)]">
          <nav className="flex flex-col gap-1">
            {links.map(({ href, label, icon }) => {
              const active = isActive(href)
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setOpen(false)}
                  aria-current={active ? 'page' : undefined}
                  className={`font-display flex items-center gap-2.5 rounded-2xl px-4 py-3 text-base font-bold transition ${
                    active ? 'bg-rose-500 text-white' : 'text-white/85 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {icon}
                  {label}
                </Link>
              )
            })}
          </nav>
        </div>
      )}
    </div>
  )
}
