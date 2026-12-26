const AFFILIATE_ID = '8436'

// The only hosts whose clicks count. Everything else (localhost, Vercel previews, other test
// hosts) never reaches theLotter. This is checked by host rather than by an environment
// variable, so a missing variable can't switch off the live site's links.
const LIVE_HOSTS = new Set(['www.worldlotterysite.com', 'worldlotterysite.com'])

// theLotter products that aren't in our lotteries table, with their path on theLotter.
// Raffles (like Spain's Christmas lottery) live under /online-raffle/ rather than /lottery-tickets/.
// Tris Clásico has a page but no thelotter_slug: its results are five ordered digits, which the
// results checker and number counts can't handle.
export const EXTRA_PLAY_PATHS: Record<string, string> = {
  'spanish-loteria-de-navidad': 'online-raffle/spanish-loteria-de-navidad',
  'mexico-tris-clasico': 'lottery-tickets/mexico-tris-clasico',
}

export interface PlayTags {
  // Two-letter country code of the visitor.
  country: string | null
  // Name of the page the link was on, from pageTag().
  page: string
}

export function isLiveHost(host: string | null): boolean {
  return host !== null && LIVE_HOSTS.has(host.toLowerCase())
}

// Our own redirect for a play link. Every link to theLotter goes through it, because the
// visitor's country is only known when they click (pages are cached for everyone).
export function playPath(thelotterSlug: string | null | undefined, placement: string): string | null {
  return thelotterSlug ? `/go/${thelotterSlug}/${placement}` : null
}

// theLotter's address with our affiliate ID and tags. Only the /go/ route should call this.
export function theLotterPlayUrl(thelotterSlug: string, { country, page }: PlayTags): string {
  const path = thelotterSlug === 'home' ? '' : `${EXTRA_PLAY_PATHS[thelotterSlug] ?? `lottery-tickets/${thelotterSlug}`}/`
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
