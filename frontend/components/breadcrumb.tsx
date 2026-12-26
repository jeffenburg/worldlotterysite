import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { localePath, type Locale } from '@/lib/i18n'
import { messages } from '@/lib/messages'

// Home, then the page itself, for pages that sit directly under the homepage.
export function Breadcrumb({ current, locale }: { current: string; locale: Locale }) {
  const { common } = messages(locale)
  return (
    <nav aria-label={common.breadcrumb} className="mb-3 flex items-center gap-1 text-sm text-muted">
      <Link href={localePath(locale, '/')} className="transition hover:text-foreground">
        {common.home}
      </Link>
      <ChevronRight size={14} />
      <span className="truncate text-foreground">{current}</span>
    </nav>
  )
}
