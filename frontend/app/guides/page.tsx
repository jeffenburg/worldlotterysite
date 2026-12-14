import type { Metadata } from 'next'
import { getPages } from '@/lib/api'
import { guidePages } from '@/lib/content'
import { SectionHeading } from '@/components/section-heading'
import { GuideCard } from '@/components/guide-card'

export const metadata: Metadata = {
  title: 'Lottery Guides',
  description: 'Straightforward lottery guides: how draws work, what the odds really mean, how to play from abroad and how prizes are paid and taxed.',
  alternates: { canonical: '/guides' },
}

export default async function GuidesIndexPage() {
  const pages = guidePages(await getPages())

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <SectionHeading as="h1" kicker="Play smarter" title="Lottery guides" description="No-nonsense explainers to help you understand the games you play." />

      {pages.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {pages.map((page, i) => (
            <GuideCard key={page.id} page={page} index={i} />
          ))}
        </div>
      ) : (
        <p className="text-muted">No guides published yet. Check back soon.</p>
      )}
    </div>
  )
}
