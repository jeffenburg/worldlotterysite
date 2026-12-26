import type { Locale } from './i18n'
import type { Page } from './types'

// Only guides are standalone editorial content; 'lottery' and 'homepage' pages render in place.
// A guide is written in one language: 'guide' is English and 'guide_es' is Spanish.
export function guidePages(pages: Page[], locale: Locale = 'en'): Page[] {
  return pages.filter((page) => page.page_type === (locale === 'es' ? 'guide_es' : 'guide'))
}

export const guidePath = (page: Page) => (page.page_type === 'guide_es' ? `/es/guias/${page.slug}` : `/pages/${page.slug}`)

export function homepagePage(pages: Page[]): Page | undefined {
  return pages.find((page) => page.page_type === 'homepage')
}
