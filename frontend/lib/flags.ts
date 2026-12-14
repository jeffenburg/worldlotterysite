// ISO 3166-1 alpha-2 codes (lowercase, for the `flag-icons` package) for countries
// present in our lottery data, with a "world" fallback for anything unmapped.
const COUNTRY_CODES: Record<string, string> = {
  'United States': 'us',
  'United Kingdom': 'gb',
  Australia: 'au',
  Italy: 'it',
  Spain: 'es',
  'South Africa': 'za',
  France: 'fr',
  Canada: 'ca',
  Germany: 'de',
  Ireland: 'ie',
  Austria: 'at',
  Portugal: 'pt',
  Netherlands: 'nl',
  Belgium: 'be',
  Switzerland: 'ch',
  Europe: 'eu',
  Hungary: 'hu',
  Peru: 'pe',
  Japan: 'jp',
  Romania: 'ro',
  Poland: 'pl',
  // Not in the data yet, but common lottery countries:
  Argentina: 'ar',
  Brazil: 'br',
  Chile: 'cl',
  Colombia: 'co',
  Croatia: 'hr',
  'Czech Republic': 'cz',
  Czechia: 'cz',
  Denmark: 'dk',
  Finland: 'fi',
  Greece: 'gr',
  India: 'in',
  Israel: 'il',
  Luxembourg: 'lu',
  Mexico: 'mx',
  'New Zealand': 'nz',
  Norway: 'no',
  Philippines: 'ph',
  Singapore: 'sg',
  Slovakia: 'sk',
  Slovenia: 'si',
  Sweden: 'se',
  Turkey: 'tr',
  Ukraine: 'ua',
}

export function countryCode(country: string | null | undefined): string {
  if (!country) return 'xx'
  return COUNTRY_CODES[country] ?? 'xx'
}

