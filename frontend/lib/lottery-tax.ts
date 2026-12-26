// Tax on lottery prizes, by where the ticket is sold and where the winner lives. Checked on 26 December 2026
// (sources are listed on the page). Only places we could confirm are here: add others only with a source.

export interface Ticket {
  id: string
  // The lottery whose current jackpot fills the prize box
  slug: string
  lottery: string
  // ISO country code of where the ticket is sold
  soldIn: string
  // Share of the prize above `taxFree` that is held back there
  rate: number
  taxFree: number
}

export const TICKETS: Ticket[] = [
  { id: 'powerball', slug: 'usa-powerball', lottery: 'Powerball', soldIn: 'US', rate: 0.3, taxFree: 0 },
  { id: 'mega-millions', slug: 'usa-mega-millions', lottery: 'Mega Millions', soldIn: 'US', rate: 0.3, taxFree: 0 },
  ...['GB', 'IE', 'FR', 'AT', 'BE', 'LU'].map((soldIn) => ({ id: `euromillions-${soldIn.toLowerCase()}`, slug: 'euromillions', lottery: 'EuroMillions', soldIn, rate: 0, taxFree: 0 })),
  { id: 'euromillions-es', slug: 'euromillions', lottery: 'EuroMillions', soldIn: 'ES', rate: 0.2, taxFree: 40_000 },
  { id: 'euromillions-pt', slug: 'euromillions', lottery: 'EuroMillions', soldIn: 'PT', rate: 0.2, taxFree: 5_000 },
  { id: 'eurojackpot-de', slug: 'eurojackpot', lottery: 'EuroJackpot', soldIn: 'DE', rate: 0, taxFree: 0 },
  { id: 'eurojackpot-es', slug: 'eurojackpot', lottery: 'EuroJackpot', soldIn: 'ES', rate: 0.2, taxFree: 40_000 },
  { id: 'eurojackpot-it', slug: 'eurojackpot', lottery: 'EuroJackpot', soldIn: 'IT', rate: 0.2, taxFree: 500 },
  { id: 'superenalotto', slug: 'italy-superenalotto', lottery: 'SuperEnalotto', soldIn: 'IT', rate: 0.2, taxFree: 500 },
  { id: 'la-primitiva', slug: 'spain-la-primitiva', lottery: 'La Primitiva', soldIn: 'ES', rate: 0.2, taxFree: 40_000 },
  { id: 'el-gordo', slug: 'spain-el-gordo', lottery: 'El Gordo', soldIn: 'ES', rate: 0.2, taxFree: 40_000 },
  { id: 'bonoloto', slug: 'spain-bonoloto', lottery: 'BonoLoto', soldIn: 'ES', rate: 0.2, taxFree: 40_000 },
  { id: 'france-loto', slug: 'france-loto', lottery: 'France Loto', soldIn: 'FR', rate: 0, taxFree: 0 },
]

export const ticketById = (id: string) => TICKETS.find((t) => t.id === id)!

// Places that don't tax a private player's lottery prize. `usTreaty`: residents can claim back the US 30%.
export const HOMES = [
  { code: 'GB', usTreaty: true },
  { code: 'IE', usTreaty: true },
  { code: 'AU', usTreaty: false },
  { code: 'CA', usTreaty: false },
  { code: 'NZ', usTreaty: false },
]

// US jackpots are advertised as 30 yearly payments. Taking the cash at once pays much less: Powerball's
// $113 million jackpot of 26 December 2026 had a cash value of $47.5 million.
export const US_CASH_SHARE = 47.5 / 113

export interface TaxInput {
  prize: number
  ticket: Ticket
  // ISO code from HOMES, or anything else for "another country"
  home: string
  // US only: the prize is an advertised jackpot, taken as cash
  usJackpot?: boolean
  // US only: state tax in percent
  stateTax?: number
}

export function afterTax({ prize, ticket, home, usJackpot = false, stateTax = 0 }: TaxInput) {
  const us = ticket.soldIn === 'US'
  const cash = us && usJackpot ? prize * US_CASH_SHARE : prize
  const tax = Math.max(0, cash - ticket.taxFree) * ticket.rate
  const state = us ? (cash * stateTax) / 100 : 0
  const known = HOMES.find((h) => h.code === home)
  return { cash, tax, state, paid: cash - tax - state, reclaim: us && known?.usTreaty ? tax : 0, homeKnown: Boolean(known) }
}

export const TAX_SOURCES = [
  { name: 'Buzzacott (US and UK)', url: 'https://www.buzzacott.co.uk/insights/betting-at-the-2026-fifa-world-cup-what-uk-visitors-need-to-know-about-us-tax-rules' },
  { name: 'Sprintax (US treaty countries)', url: 'https://blog.sprintax.com/do-nonresidents-pay-taxes-on-gambling-winnings-in-the-us/' },
  { name: 'TaxTips.ca (Canada)', url: 'https://www.taxtips.ca/personaltax/us-gambling-taxes.htm' },
  { name: 'Australian Taxation Office', url: 'https://www.ato.gov.au/individuals-and-families/income-deductions-offsets-and-records/income-you-must-declare/government-compensation-and-other-payments/scholarships-prizes-and-awards/prizes-and-awards' },
  { name: 'HMRC forum (UK)', url: 'https://community.hmrc.gov.uk/customerforums/sa/364d82e5-082c-ef11-a81c-002248c7863a' },
  { name: 'Irish Statute Book', url: 'https://www.irishstatutebook.ie/1997/en/act/pub/0039/sec0613.html' },
  { name: 'Euro-Millions.com', url: 'https://www.euro-millions.com/tax' },
  { name: 'Altroconsumo (Italy)', url: 'https://www.altroconsumo.it/soldi/imposte-e-tasse/news/tasse-superenalotto' },
  { name: 'VLH (Germany)', url: 'https://www.vlh.de/kaufen-investieren/geldanlage/keine-steuern-auf-lottogewinne.html' },
]
