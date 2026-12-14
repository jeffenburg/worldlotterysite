const AFFILIATE_ID = '8436'

// theLotter products that aren't in our lotteries table, with their path on theLotter.
// Raffles (like Spain's Christmas lottery) live under /online-raffle/ rather than /lottery-tickets/.
export const EXTRA_PLAY_PATHS: Record<string, string> = {
  'spanish-loteria-de-navidad': 'online-raffle/spanish-loteria-de-navidad',
}

export function theLotterPlayUrl(thelotterSlug: string | null | undefined): string | null {
  if (!thelotterSlug) return null

  if (thelotterSlug === 'home') {
    return `https://www.thelotter.com/?tl_affid=${AFFILIATE_ID}`
  }

  const path = EXTRA_PLAY_PATHS[thelotterSlug] ?? `lottery-tickets/${thelotterSlug}`
  return `https://www.thelotter.com/${path}/?tl_affid=${AFFILIATE_ID}`
}
