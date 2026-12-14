// Helpers for guide pages (CMS pages with page_type 'guide').

export interface GuideHeading {
  id: string
  text: string
}

const plain = (html: string) =>
  html
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&rsquo;/g, "'")
    .trim()

const slugify = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'section'

// Gives every <h2> in the content an id (keeping any it already has) so the header's
// "In this guide" links can jump to it. Returns the new HTML and the list of sections.
export function withHeadingIds(html: string): { html: string; headings: GuideHeading[] } {
  const headings: GuideHeading[] = []
  const used = new Set<string>()

  const out = html.replace(/<h2(\s[^>]*)?>([\s\S]*?)<\/h2>/gi, (match, attrs: string | undefined, inner: string) => {
    const text = plain(inner)
    if (!text) return match
    const existing = attrs?.match(/\bid="([^"]+)"/)?.[1]
    let id = existing ?? slugify(text)
    if (!existing) {
      const base = id
      for (let n = 2; used.has(id); n++) id = `${base}-${n}`
    }
    used.add(id)
    headings.push({ id, text })
    return existing ? match : `<h2${attrs ?? ''} id="${id}">${inner}</h2>`
  })

  return { html: out, headings }
}

export function readingMinutes(html: string | null | undefined): number {
  const words = (html ?? '').replace(/<[^>]*>/g, ' ').split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 220))
}

// Five sorted "main" numbers from 1-49 and a bonus from 1-12, picked from the slug so each guide
// always shows the same decorative balls.
export function decorativeNumbers(seed: string): { main: number[]; bonus: number } {
  let h = 2166136261
  const next = () => {
    for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
    h = Math.imul(h ^ (h >>> 13), 1274126177)
    return (h >>> 0) / 4294967296
  }
  const main = new Set<number>()
  while (main.size < 5) main.add(1 + Math.floor(next() * 49))
  return { main: [...main].sort((a, b) => a - b), bonus: 1 + Math.floor(next() * 12) }
}
