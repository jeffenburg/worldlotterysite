import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPage } from '@/lib/api'
import { guidePath } from '@/lib/content'
import { bestDescription, pageTitle, textSnippet } from '@/lib/site'
import { guideStructuredData } from '@/lib/structured-data'
import { GuideArticle } from '@/components/guide-article'
import { JsonLd } from '@/components/json-ld'

type Props = { params: Promise<{ slug: string }> }

// Built on the first visit, then cached like the English guides.
export function generateStaticParams() {
  return []
}

// Spanish guides are CMS pages of type "guide_es". They aren't translations, so there are no hreflang links.
async function getGuide({ params }: Props) {
  const page = await getPage((await params).slug)
  return page?.page_type === 'guide_es' ? page : null
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const page = await getGuide(props)
  if (!page) return {}
  return {
    title: pageTitle(page.meta_title || page.title),
    description: bestDescription(page.meta_description, page.excerpt, textSnippet(page.content)),
    alternates: { canonical: guidePath(page) },
  }
}

export default async function Page(props: Props) {
  const page = await getGuide(props)
  if (!page) notFound()

  return (
    <>
      <JsonLd data={guideStructuredData(page, bestDescription(page.meta_description, page.excerpt, textSnippet(page.content)), 'es')} />
      <GuideArticle page={page} locale="es" />
    </>
  )
}
