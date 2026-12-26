import type { Locale } from './i18n'
import { hasLiveData } from './results'
import type { Lottery, Page } from './types'

// A lottery's written text is a CMS page. The English one has the lottery's own slug and type "lottery".
// The Spanish one has "-es" after the slug and type "lottery_es", because page slugs are unique.
export const reviewSlug = (lotterySlug: string, locale: Locale) => (locale === 'en' ? lotterySlug : `${lotterySlug}-${locale}`)

export const findReview = (pages: Page[], lotterySlug: string, locale: Locale): Page | undefined =>
  pages.find((p) => p.slug === reviewSlug(lotterySlug, locale) && p.page_type === (locale === 'en' ? 'lottery' : `lottery_${locale}`))

// Whether a lottery has a page in this language. Without live data or a translated text there would be nothing on it.
export const isAvailableIn = (lottery: Lottery, locale: Locale, pages: Page[]) =>
  locale === 'en' || hasLiveData(lottery) || findReview(pages, lottery.slug, locale) !== undefined
