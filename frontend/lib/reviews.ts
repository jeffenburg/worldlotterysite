import { lotoChile } from '@/content/es/chile-clasico-loto'
import { baloto } from '@/content/es/colombia-baloto'
import { chispazo } from '@/content/es/mexico-chispazo'
import { melate } from '@/content/es/mexico-melate'
import { melateRetro } from '@/content/es/mexico-melate-retro'
import { trisClasico } from '@/content/es/mexico-tris-clasico'
import { kabala } from '@/content/es/peru-kabala'
import { bonoloto } from '@/content/es/spain-bonoloto'
import { elGordo } from '@/content/es/spain-el-gordo'
import { laPrimitiva } from '@/content/es/spain-la-primitiva'
import type { Locale } from './i18n'
import { hasLiveData } from './results'
import type { Lottery, Page } from './types'

// A lottery's written page in another language. The English ones are CMS pages; these live in content/{language}/.
export type Review = Pick<Page, 'title' | 'content' | 'excerpt' | 'meta_title' | 'meta_description' | 'updated_at'> & {
  // One line for the lottery's card, which has nothing else to show when there is no live data.
  description: string
}

const REVIEWS: Record<Exclude<Locale, 'en'>, Record<string, Review>> = {
  es: {
    'chile-clasico-loto': lotoChile,
    'colombia-baloto': baloto,
    'mexico-chispazo': chispazo,
    'mexico-melate': melate,
    'mexico-melate-retro': melateRetro,
    'mexico-tris-clasico': trisClasico,
    'peru-kabala': kabala,
    'spain-bonoloto': bonoloto,
    'spain-el-gordo': elGordo,
    'spain-la-primitiva': laPrimitiva,
  },
}

export const translatedReview = (slug: string, locale: Locale): Review | null =>
  (locale === 'en' ? null : REVIEWS[locale][slug]) ?? null

// Whether a lottery has a page in this language. Without live data or a translated text there would be nothing on it.
export const isAvailableIn = (lottery: Lottery, locale: Locale) =>
  locale === 'en' || hasLiveData(lottery) || translatedReview(lottery.slug, locale) !== null
