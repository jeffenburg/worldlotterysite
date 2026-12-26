import type { Lottery } from './types'

// The time zone each lottery is drawn in, so draw days and times are shown the way players there know them.
const COUNTRY_ZONES: Record<string, string> = {
  'United States': 'America/New_York',
  Australia: 'Australia/Sydney',
  Austria: 'Europe/Vienna',
  Canada: 'America/Toronto',
  Europe: 'Europe/Paris',
  France: 'Europe/Paris',
  Hungary: 'Europe/Budapest',
  Italy: 'Europe/Rome',
  Japan: 'Asia/Tokyo',
  Mexico: 'America/Mexico_City',
  Peru: 'America/Lima',
  Poland: 'Europe/Warsaw',
  Portugal: 'Europe/Lisbon',
  Romania: 'Europe/Bucharest',
  'South Africa': 'Africa/Johannesburg',
  Spain: 'Europe/Madrid',
  'United Kingdom': 'Europe/London',
}

// Lotteries drawn somewhere other than the country they're listed under.
const LOTTERY_ZONES: Record<string, string> = {
  euromillions: 'Europe/Paris', // listed under the United Kingdom, drawn in Paris
}

// UTC for a country not listed: still right, because the zone's name is always shown with the time.
export const drawZone = (l: Pick<Lottery, 'slug' | 'country'>) => LOTTERY_ZONES[l.slug] ?? COUNTRY_ZONES[l.country ?? ''] ?? 'UTC'
