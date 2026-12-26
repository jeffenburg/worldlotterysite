// schema.org structured data (JSON-LD). It tells search engines and AI tools what a page is:
// the site itself, an article, its FAQs and where the page sits in the site.
import { guidePath } from './content'
import { LOCALES, localePath, type Locale } from './i18n'
import { messages } from './messages'
import type { Review } from './reviews'
import type { Lottery, Page, Post } from './types'
import { absoluteUrl, SITE_NAME, SITE_URL } from './site'

type Thing = Record<string, unknown>

const ORGANIZATION_ID = `${SITE_URL}/#organization`
const WEBSITE_ID = `${SITE_URL}/#website`

// On every page (root layout).
export function siteStructuredData(): Thing {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Organization', '@id': ORGANIZATION_ID, name: SITE_NAME, url: SITE_URL },
      { '@type': 'WebSite', '@id': WEBSITE_ID, name: SITE_NAME, url: SITE_URL, publisher: { '@id': ORGANIZATION_ID }, inLanguage: LOCALES },
    ],
  }
}

// [name, English path] pairs from the homepage down, e.g. [['Results', '/results'], ['Powerball', '/results/usa-powerball']].
export function breadcrumbs(trail: [string, string][], locale: Locale = 'en'): Thing {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [[messages(locale).common.home, '/'] as [string, string], ...trail].map(([name, path], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: absoluteUrl(localePath(locale, path)),
    })),
  }
}

function article(type: 'Article' | 'NewsArticle', fields: { headline: string; path: string; locale?: Locale; description?: string; published?: string | null; modified?: string | null; image?: string | null }): Thing {
  return {
    '@type': type,
    headline: fields.headline.slice(0, 110),
    url: absoluteUrl(localePath(fields.locale ?? 'en', fields.path)),
    mainEntityOfPage: absoluteUrl(localePath(fields.locale ?? 'en', fields.path)),
    ...(fields.description ? { description: fields.description } : {}),
    ...(fields.published ? { datePublished: fields.published } : {}),
    ...(fields.modified ? { dateModified: fields.modified } : {}),
    ...(fields.image ? { image: [fields.image] } : {}),
    author: { '@id': ORGANIZATION_ID },
    publisher: { '@id': ORGANIZATION_ID },
    isPartOf: { '@id': WEBSITE_ID },
    inLanguage: fields.locale ?? 'en',
  }
}

const plain = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&rsquo;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()

// Questions and answers from a CMS page's FAQ section: the <h3> questions after an <h2> that
// mentions "FAQ" (or "Preguntas frecuentes"), up to the next <h2> or section token. Each answer runs until the next question.
export function faqFromHtml(html: string | null | undefined): { question: string; answer: string }[] {
  if (!html) return []
  const start = html.search(/<h2[^>]*>[^<]*(\bFAQ|\bpreguntas frecuentes)/i)
  if (start < 0) return []
  const rest = html.slice(start).replace(/^<h2[\s\S]*?<\/h2>/i, '')
  const end = rest.search(/<h2\b|\{[a-z]+\}/i)
  const section = end < 0 ? rest : rest.slice(0, end)

  return section
    .split(/<h3[^>]*>/i)
    .slice(1)
    .map((chunk) => {
      const [q, a = ''] = chunk.split(/<\/h3>/i)
      return { question: plain(q), answer: plain(a) }
    })
    .filter((f) => f.question && f.answer)
}

function faqPage(faqs: { question: string; answer: string }[]): Thing {
  return {
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
  }
}

const graph = (...things: (Thing | null)[]): Thing => ({ '@context': 'https://schema.org', '@graph': things.filter(Boolean) })

export function lotteryStructuredData(lottery: Lottery, page: Page | Review | null, description?: string, locale: Locale = 'en'): Thing {
  const path = `/lotteries/${lottery.slug}`
  // Only pages with written CMS content count as articles; the rest are data pages.
  const hasArticle = Boolean(page?.content && page.content.replace(/\{[a-z]+\}/g, '').replace(/<[^>]+>/g, '').trim().length > 200)
  const faqs = faqFromHtml(page?.content)

  return graph(
    breadcrumbs([[messages(locale).common.lotteries, '/lotteries'], [lottery.name, path]], locale),
    hasArticle && page ? article('Article', { headline: page.meta_title || page.title, path, locale, description, modified: page.updated_at }) : null,
    faqs.length > 0 ? faqPage(faqs) : null,
  )
}

export function resultsStructuredData(lottery: Lottery, locale: Locale = 'en'): Thing {
  const t = messages(locale).common
  return graph(breadcrumbs([[t.results, '/results'], [t.resultsFor(lottery.name), `/results/${lottery.slug}`]], locale))
}

// A lottery's hot and cold numbers page.
export function hotColdStructuredData(slug: string, name: string, path: string, faqs: { question: string; answer: string }[], locale: Locale = 'en'): Thing {
  const t = messages(locale)
  return graph(
    breadcrumbs([[t.common.results, '/results'], [t.common.resultsFor(name), `/results/${slug}`], [t.hotCold.crumb, path]], locale),
    faqPage(faqs),
  )
}

// Tools and live tables that sit directly under the homepage.
export function toolStructuredData(name: string, path: string, faqs: { question: string; answer: string }[], locale: Locale = 'en'): Thing {
  return graph(breadcrumbs([[name, path]], locale), faqPage(faqs))
}

export function postStructuredData(post: Post, description?: string): Thing {
  const path = `/news/${post.slug}`
  return graph(
    breadcrumbs([['News', '/news'], [post.title, path]]),
    article('NewsArticle', { headline: post.title, path, description, published: post.published_at, modified: post.updated_at, image: post.image_url }),
  )
}

export function guideStructuredData(page: Page, description?: string, locale: Locale = 'en'): Thing {
  const path = guidePath(page)
  const faqs = faqFromHtml(page.content)
  return graph(
    // Spanish guides have no list page to sit under.
    breadcrumbs([...(locale === 'en' ? [['Guides', '/guides'] as [string, string]] : []), [page.title, path]], locale),
    article('Article', { headline: page.title, path, locale, description, modified: page.updated_at }),
    faqs.length > 0 ? faqPage(faqs) : null,
  )
}
