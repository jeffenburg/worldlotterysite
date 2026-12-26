import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import { getPage } from '@/lib/api'
import { guidePath } from '@/lib/content'
import { GuideArticle } from '@/components/guide-article'
import { bestDescription, pageTitle, textSnippet } from '@/lib/site'
import { guideStructuredData } from '@/lib/structured-data'
import { JsonLd } from '@/components/json-ld'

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

  if (!page) {
    return { title: 'Page not found' }
  }

  return {
    title: pageTitle(page.meta_title || page.title),
    description: bestDescription(page.meta_description, page.excerpt, textSnippet(page.content)),
    alternates: { canonical: `/pages/${page.slug}` },
  }
}

export default async function ContentPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const page = await getPage(slug)

  // A Spanish guide first saved as an English one leaves this address behind, so send visitors and Google on.
  if (page?.page_type === 'guide_es') {
    permanentRedirect(guidePath(page))
  }
  if (!page || page.page_type !== 'guide') {
    notFound()
  }

  return (
    <>
      <JsonLd data={guideStructuredData(page, bestDescription(page.meta_description, page.excerpt, textSnippet(page.content)))} />
      <GuideArticle page={page} />
    </>
  )
}
