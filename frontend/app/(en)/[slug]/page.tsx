import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPage } from '@/lib/api'
import { GuideArticle } from '@/components/guide-article'
import { bestDescription, textSnippet } from '@/lib/site'

// No pages are built ahead of time: each one is built on its first visit, then served from the
// cache and rebuilt in the background at most every 5 minutes (ISR; see API_REVALIDATE_SECONDS).
export function generateStaticParams() {
  return []
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params

  const page = await getPage(slug)

  return {
    title: page?.meta_title || page?.title,
    description: bestDescription(page?.meta_description, page?.excerpt, textSnippet(page?.content)),
    // Guides also load at /{slug}; the site links to /pages/{slug}, so that's the official address.
    alternates: page ? { canonical: `/pages/${page.slug}` } : undefined,
  }
}

export default async function ContentPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params

  const page = await getPage(slug)

  if (!page || page.page_type !== 'guide') {
    notFound()
  }

  return <GuideArticle page={page} />
}
