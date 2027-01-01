// The numbers you choose for the jackpot, for lotteries whose rules we have checked. The odds follow from them.
// [how many numbers, from how many, size of the extra pool that must also match (1 = none)]
const RULES: Record<string, [pick: number, pool: number, extra: number]> = {
  'usa-powerball': [5, 69, 26],
  'usa-mega-millions': [5, 70, 24],
  euromillions: [5, 50, 66], // 2 Lucky Stars from 12
  eurojackpot: [5, 50, 66], // 2 Euro numbers from 12
  'italy-superenalotto': [6, 90, 1],
  'spain-el-gordo': [5, 54, 10],
  'spain-la-primitiva': [6, 49, 10], // the jackpot also needs the reintegro
  'spain-bonoloto': [6, 49, 1],
  'france-loto': [5, 49, 10],
  'hungary-otoslotto': [5, 90, 1],
  'hungary-hatoslotto': [6, 45, 1],
  'australian-powerball': [7, 35, 20],
  'australia-oz-lotto': [7, 47, 1],
  'australia-saturday-lotto': [6, 45, 1],
  'austria-lotto': [6, 45, 1],
  'canada-lotto-649': [6, 49, 1],
  eurodreams: [6, 40, 5],
  'japan-loto-6': [6, 43, 1],
  'japan-loto-7': [7, 37, 1],
  'mexico-melate': [6, 56, 1],
  'mexico-melate-retro': [6, 39, 1],
  'peru-kabala': [6, 40, 1],
  'poland-lotto': [6, 49, 1],
  'romania-loto-649': [6, 49, 1],
  'romania-joker': [5, 45, 20],
  'south-africa-lotto': [6, 52, 1], // 58 numbers until 30 May 2026
  'south-africa-powerball': [5, 50, 16], // 20 PowerBalls before 2 June 2026
}

const combinations = (n: number, k: number) => Array.from({ length: k }, (_, i) => i).reduce((total, i) => (total * (n - i)) / (i + 1), 1)

// 292201338 for Powerball ("1 in 292,201,338"), or null when we don't hold the rules.
export function jackpotOdds(slug: string): number | null {
  const rule = RULES[slug]
  return rule ? Math.round(combinations(rule[1], rule[0]) * rule[2]) : null
}
