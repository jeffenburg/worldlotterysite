import { ireland } from '@/content/play-from/ireland'
import { peru } from '@/content/play-from/peru'
import type { Locale } from './i18n'

// "Play from {country}" guides. Each is written for one country, in one language, so there is no
// translated version: the path is the real address, and the page has no hreflang links.
export interface CountryGuide {
  locale: Locale
  path: string
  // The clock in that country, for the draw times.
  timeZone: string
  updated: string
  metaTitle: string
  metaDescription: string
  crumb: string
  // Link text in the footer.
  footer: string
  heading: [string, string]
  intro: string
  disclosure: string
  lotteries: {
    title: string
    description: string
    // Our lottery slugs, with what to know about ordering each one.
    list: { slug: string; note: string }[]
  }
  jackpot: string
  // "Drawn Tuesday and Thursday at 3:59 AM"
  drawn: (times: string) => string
  daysAt: (days: string, time: string) => string
  odds: (odds: string) => string
  about: (lottery: string) => string
  // Written text, as HTML. Its links go to pages in the same language.
  content: string
  faqTitle: string
  faqs: { question: string; answer: string }[]
  checked: string
}

export const COUNTRY_GUIDES = { ireland, peru } satisfies Record<string, CountryGuide>
