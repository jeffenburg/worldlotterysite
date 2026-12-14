import type { Metadata } from 'next'

// Public address of the site. Used for canonical URLs, the sitemap and robots.txt.
// The bare domain redirects to www on Vercel, so www is the canonical host.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.worldlotterysite.com').replace(/\/$/, '')

export const SITE_NAME = 'World Lottery Site'

// Appended to every page title by the root layout's title template.
export const TITLE_SUFFIX = ' | World Lottery'

// Google shows roughly 60 characters of a title. When the suffix would push a title past that,
// drop the suffix rather than have the end of the page's own title cut off.
const TITLE_LIMIT = 62

export function pageTitle(title: string): Metadata['title'] {
  return title.length + TITLE_SUFFIX.length > TITLE_LIMIT ? { absolute: title } : title
}

// Search engines ignore very short descriptions and write their own snippet instead.
const MIN_DESCRIPTION = 70

// The first candidate long enough to be a real description, or else the longest one given.
export function bestDescription(...candidates: (string | null | undefined)[]): string | undefined {
  const texts = candidates.map((c) => c?.replace(/\s+/g, ' ').trim()).filter((c): c is string => Boolean(c))
  return texts.find((t) => t.length >= MIN_DESCRIPTION) ?? texts.sort((a, b) => b.length - a.length)[0]
}

// Plain text from CMS HTML, cut at a word boundary. Used as a last-resort description.
export function textSnippet(html: string | null | undefined, max = 155): string | undefined {
  if (!html) return undefined
  const text = html
    .replace(/\{[a-z]+\}/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim()
  if (text.length <= max) return text || undefined
  return text.slice(0, text.lastIndexOf(' ', max - 1)).replace(/[,;:.\s]+$/, '') + '…'
}

export const absoluteUrl = (path: string) => SITE_URL + (path === '/' ? '' : path)
