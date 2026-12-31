import { localePath, type Locale } from './i18n'

const AFFILIATE_ID = '8436'

// The only hosts whose clicks count. Everything else (localhost, Vercel previews, other test
// hosts) never reaches theLotter. This is checked by host rather than by an environment
// variable, so a missing variable can't switch off the live site's links.
const LIVE_HOSTS = new Set(['www.worldlotterysite.com', 'worldlotterysite.com'])

// Added to a play link's address when someone clicks it (components/play-link-mark.tsx).
export const CLICK_MARK = 'ok'

// theLotter products that aren't in our lotteries table, with their path on theLotter.
// Raffles (like Spain's Christmas lottery) live under /online-raffle/ rather than /lottery-tickets/.
// Tris Clásico has a page but no thelotter_slug: its results are five ordered digits, which the
// results checker and number counts can't handle.
export const EXTRA_PLAY_PATHS: Record<string, string> = {
  'spanish-loteria-de-navidad': 'online-raffle/spanish-loteria-de-navidad',
  'mexico-tris-clasico': 'lottery-tickets/mexico-tris-clasico',
}

// theLotter's Spanish address for each lottery (/es/jugar-loteria/{slug}/), read from the hreflang links on
// its English pages. A lottery missing here opens in English, so add new ones when they're added to the site.
const SPANISH_SLUGS: Record<string, string> = {
  'mexico-melate': 'mexico-melate',
  'portugal-totoloto': 'portugal-totoloto',
  'austria-lotto': 'austria-loto',
  'canada-ontario-49': 'canada-ontario-49',
  'japan-mini-loto': 'mini-loto-japon',
  'mexico-chispazo': 'mexico-chispazo',
  'mexico-melate-retro': 'mexico-melate-retro',
  'mexico-tris-clasico': 'mexico-tris-clasico',
  'peru-kabala': 'peru-kabala',
  'poland-mini-lotto': 'polonia-mini-lotto',
  'south-africa-daily-lotto': 'sudafrica-daily-lotto',
  'win-for-italia-team': 'win-for-italia-team',
  'australia-oz-lotto': 'australia-oz-lotto',
  'australia-saturday-lotto': 'australia-saturday-lotto',
  'australia-weekday-windfall': 'australia-weekday-windfall',
  'australia-powerball-lotto': 'australia-loteria-powerball',
  'canada-lotto-649': 'canada-loto-649',
  eurodreams: 'eurodreams',
  eurojackpot: 'eurojackpot',
  'austria-euromillions': 'austria-euromillones',
  'france-loto': 'francia-loto',
  'hungary-hatoslotto': 'hungria-hatoslotto',
  'hungary-otoslotto': 'hungria-otoslotto',
  'italy-lotto': 'italia-lotto',
  'italy-millionday': 'italia-millionday',
  'italy-superenalotto': 'italia-superenalotto',
  'japan-loto-6': 'japon-loto-6',
  'japan-loto-7': 'japon-loto-7',
  'peru-tinka': 'peru-tinka',
  'poland-lotto': 'polonia-loto',
  'romania-joker': 'joker-rumania',
  'romania-lotto-649': 'rumania-lotto-649',
  'south-africa-lotto': 'sud-africa-loto',
  'south-africa-powerball': 'sud-africa-powerball',
  'spain-bonoloto': 'espana-bonoloto',
  'spain-el-gordo': 'espana-el-gordo',
  'spain-la-primitiva': 'espana-la-primitiva',
  'usa-megamillions': 'eeuu-megamillions',
  'usa-powerball': 'usa-powerball',
}

export interface PlayTags {
  // Two-letter country code of the visitor.
  country: string | null
  // Name of the page the link was on, from pageTag().
  page: string
  // Language of the page the link was on, so the visitor carries on in the same one.
  locale?: Locale
}

export function isLiveHost(host: string | null): boolean {
  return host !== null && LIVE_HOSTS.has(host.toLowerCase())
}

// Our own redirect for a play link. Every link to theLotter goes through it, because the
// visitor's country is only known when they click (pages are cached for everyone).
export function playPath(thelotterSlug: string | null | undefined, placement: string, locale: Locale = 'en'): string | null {
  return thelotterSlug ? `/go/${thelotterSlug}/${placement}${locale === 'en' ? '' : `?lang=${locale}`}` : null
}

const englishPath = (slug: string) => (slug === 'home' ? '' : `${EXTRA_PLAY_PATHS[slug] ?? `lottery-tickets/${slug}`}/`)

function spanishPath(slug: string): string {
  if (slug === 'home') return 'es/'
  return SPANISH_SLUGS[slug] ? `es/jugar-loteria/${SPANISH_SLUGS[slug]}/` : englishPath(slug)
}

// theLotter's address with our affiliate ID and tags. Only the /go/ route should call this.
export function theLotterPlayUrl(thelotterSlug: string, { country, page, locale = 'en' }: PlayTags): string {
  const path = locale === 'es' ? spanishPath(thelotterSlug) : englishPath(thelotterSlug)
  const query = new URLSearchParams({ tl_affid: AFFILIATE_ID })

  // "chan" is the affiliate panel's channel: a lowercase country code (gb, in, nz).
  // XX is what the hosts send when they don't know the country.
  const channel = country?.toLowerCase()
  if (channel && /^[a-z]{2}$/.test(channel) && channel !== 'xx') query.set('chan', channel)

  query.set('data1', page)
  return `https://www.thelotter.com/${path}?${query}`
}

// Names the page a click came from: /lotteries/usa-powerball → "lotteries-usa-powerball", / → "home".
// Browsers that hide the referring page still give the link's placement: "unknown-article".
export function pageTag(referer: string | null, placement: string | null): string {
  const url = referer && URL.canParse(referer) ? new URL(referer) : null
  const name = url && isLiveHost(url.host) ? toTag(url.pathname) || 'home' : `unknown-${toTag(placement ?? '') || 'link'}`
  return name.slice(0, 80)
}

const toTag = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

// Written content can hold links straight to theLotter, which would skip the tags.
// Point those carrying our affiliate ID at /go/ instead.
export function routePlayLinks(html: string): string {
  return html.replace(/href=(["'])(https?:\/\/(?:www\.)?thelotter\.com[^"']*)\1/gi, (link, quote: string, address: string) => {
    if (!new RegExp(`[?&;]tl_affid=${AFFILIATE_ID}(?!\\d)`).test(address)) return link
    const slug = address.match(/\/(?:lottery-tickets|online-raffle)\/([a-z0-9-]+)/i)?.[1].toLowerCase() ?? 'home'
    return `href=${quote}${playPath(slug, 'article')}${quote}`
  })
}

// Links in Spanish written content: our own pages in Spanish where they exist, and play links with
// ?lang=es so theLotter opens in Spanish. Links that are already Spanish stay as they are.
export function spanishLinks(html: string): string {
  return html.replace(/href=(["'])(\/[^"']*)\1/gi, (link, quote: string, path: string) => {
    if (!path.startsWith('/go/')) return `href=${quote}${localePath('es', path)}${quote}`
    if (/[?&;]lang=/.test(path)) return link
    return `href=${quote}${path}${path.includes('?') ? '&amp;' : '?'}lang=es${quote}`
  })
}
