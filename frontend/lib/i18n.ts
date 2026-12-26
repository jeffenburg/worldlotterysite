import type { Metadata } from 'next'
import { countryCode } from './flags'
import type { Lottery } from './types'

// The site's languages. English lives at the root (/results), every other language under its own
// prefix with translated addresses (/es/resultados). Adding a language means: a prefix and paths
// here, words in lib/messages/, and route files under app/{language}/.
export type Locale = 'en' | 'es'

export const LOCALES: Locale[] = ['en', 'es']

// For Intl date and number formats. Spanish is written for Latin America (12.5 M, "premio mayor").
export const INTL_LOCALE: Record<Locale, string> = { en: 'en-US', es: 'es-419' }

export const OPEN_GRAPH_LOCALE: Record<Locale, string> = { en: 'en_US', es: 'es_LA' }

// English path → translated path, for pages that exist in the other language. Lottery slugs stay the
// same, so /results/usa-powerball is /es/resultados/usa-powerball. News and guides are English only.
const PATHS: Record<Exclude<Locale, 'en'>, Record<string, string>> = {
  es: {
    '/': '/es',
    '/lotteries': '/es/loterias',
    '/results': '/es/resultados',
    '/check-my-results': '/es/comprobar-resultados',
    '/powerball-hot-cold-numbers': '/es/numeros-calientes-y-frios-powerball',
    '/mega-millions-hot-cold-numbers': '/es/numeros-calientes-y-frios-mega-millions',
    '/france-loto-hot-cold-numbers': '/es/numeros-calientes-y-frios-loto-francia',
    '/otoslotto-hot-cold-numbers': '/es/numeros-calientes-y-frios-otoslotto',
    '/biggest-lottery-jackpots': '/es/premios-mayores-mas-grandes',
    '/lottery-draw-times': '/es/horarios-de-sorteos',
    '/lottery-tax-calculator': '/es/calculadora-de-impuestos-loteria',
    '/about': '/es/quienes-somos',
  },
}

// Only these have pages below them (/lotteries/{slug}); anything under the others is a 404.
const HAS_SLUGS = new Set(['/lotteries', '/results'])

function splitPath(path: string): [base: string, rest: string] {
  const [, base, rest] = path.match(/^(\/[^/?#]*)(.*)$/) ?? [null, path, '']
  return [base, rest]
}

export const isTranslated = (path: string) => {
  const [base, rest] = splitPath(path)
  return base in PATHS.es && (!rest.startsWith('/') || HAS_SLUGS.has(base))
}

// The address of an English path in another language. Pages that aren't translated keep their English address.
export function localePath(locale: Locale, path: string): string {
  if (locale === 'en' || !isTranslated(path)) return path
  const [base, rest] = splitPath(path)
  return PATHS[locale][base] + rest
}

// The same page in the other language, for the language switch. Falls back to that language's homepage.
export function switchPath(pathname: string, to: Locale): string {
  const path = pathname.replace(/(.)\/$/, '$1')
  const inSpanish = path === '/es' || path.startsWith('/es/')
  if (to === 'es') return inSpanish ? path : isTranslated(path) ? localePath('es', path) : '/es'
  if (!inSpanish) return path
  const match = Object.entries(PATHS.es).find(([, es]) => es !== '/es' && (path === es || path.startsWith(`${es}/`)))
  return match ? match[0] + path.slice(match[1].length) : '/'
}

// Canonical address plus the hreflang links that tell search engines which language is which.
// `path` is the English path.
export function alternates(locale: Locale, path: string): Metadata['alternates'] {
  return {
    canonical: localePath(locale, path),
    languages: { ...Object.fromEntries(LOCALES.map((l) => [l, localePath(l, path)])), 'x-default': path },
  }
}

const COUNTRY_NAMES: Record<Exclude<Locale, 'en'>, Record<string, string>> = {
  es: { Europe: 'Europa', Other: 'Otros' },
}

// Countries are stored in English, which flags and the country filter rely on, so only translate them for display.
export function countryName(country: string, locale: Locale): string {
  if (locale === 'en') return country
  const fixed = COUNTRY_NAMES[locale][country]
  if (fixed) return fixed
  const code = countryCode(country)
  return code === 'xx' ? country : (new Intl.DisplayNames([INTL_LOCALE[locale]], { type: 'region' }).of(code.toUpperCase()) ?? country)
}

// Lotteries whose English name isn't what Spanish speakers call them. Everything else (Powerball,
// La Primitiva, Tinka…) keeps its own name, as does any lottery added later without an entry here.
const LOTTERY_NAMES: Record<Exclude<Locale, 'en'>, Record<string, string>> = {
  es: {
    'australian-powerball': 'Powerball de Australia',
    euromillions: 'EuroMillones',
    'france-loto': 'Loto de Francia',
    'italy-lotto': 'Lotto de Italia',
    'japan-loto-6': 'Loto 6 de Japón',
    'japan-loto-7': 'Loto 7 de Japón',
    'japan-mini-loto': 'Mini Loto de Japón',
    'poland-lotto': 'Lotto de Polonia',
    'poland-mini-lotto': 'Mini Lotto de Polonia',
    'romania-joker': 'Joker de Rumania',
    'romania-loto-649': 'Loto 6/49 de Rumania',
    'south-africa-daily-lotto': 'Daily Lotto de Sudáfrica',
    'south-africa-lotto': 'Lotto de Sudáfrica',
    'south-africa-powerball': 'PowerBall de Sudáfrica',
  },
}

export function localizeLottery<T extends Lottery>(lottery: T, locale: Locale): T {
  const name = locale === 'en' ? undefined : LOTTERY_NAMES[locale][lottery.slug]
  return name ? { ...lottery, name } : lottery
}

// " (Hungary)" for titles and descriptions, unless the lottery's name already says where it is.
export function countrySuffix(lottery: Lottery, locale: Locale): string {
  if (!lottery.country) return ''
  const country = countryName(lottery.country, locale)
  return lottery.name.toLowerCase().includes(country.toLowerCase()) ? '' : ` (${country})`
}

// "United States" for "US".
export const regionName = (code: string, locale: Locale) => new Intl.DisplayNames(INTL_LOCALE[locale], { type: 'region' }).of(code) ?? code
