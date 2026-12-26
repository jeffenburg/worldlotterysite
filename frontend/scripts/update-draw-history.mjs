// Rebuilds the draw histories behind the hot and cold numbers pages, one row per draw:
// [date, main numbers, extra ball]. Run from frontend/: node scripts/update-draw-history.mjs
//
// It doesn't need running after every draw: the pages add newer draws from our own API.
// Behind a proxy, run it with NODE_USE_ENV_PROXY=1.
import { writeFile } from 'node:fs/promises'

// `start` is the first draw of today's main-number range. Older draws used other ranges.
const GAMES = [
  {
    file: 'powerball-draws.json',
    source: 'https://data.ny.gov/resource/d6yy-54nr.json?$limit=10000&$order=draw_date',
    start: '2015-10-07',
    mainMax: 69,
    extraMax: () => 26,
    parse: (row) => {
      const numbers = row.winning_numbers.trim().split(/\s+/).map(Number)
      return [numbers.slice(0, 5), numbers.slice(5)]
    },
  },
  {
    file: 'mega-millions-draws.json',
    source: 'https://data.ny.gov/resource/5xaw-6ayf.json?$limit=10000&$order=draw_date',
    start: '2017-10-31',
    mainMax: 70,
    // The Mega Ball went from 1–25 to 1–24 on 8 April 2025.
    extraMax: (date) => (date < '2025-04-08' ? 25 : 24),
    parse: (row) => [row.winning_numbers.trim().split(/\s+/).map(Number), [Number(row.mega_ball)]],
  },
]

const inRange = (n, max) => Number.isInteger(n) && n >= 1 && n <= max

for (const game of GAMES) {
  const response = await fetch(game.source)
  if (!response.ok) throw new Error(`${game.source} returned ${response.status}`)

  const draws = (await response.json())
    .map((row) => ({ date: row.draw_date.slice(0, 10), row }))
    .filter(({ date }) => date >= game.start)
    .map(({ date, row }) => {
      const [main, extra] = game.parse(row)
      return [date, main.sort((a, b) => a - b), extra]
    })

  const seen = new Set()
  for (const [date, main, extra] of draws) {
    const ok = main.length === 5 && new Set(main).size === 5 && main.every((n) => inRange(n, game.mainMax)) && extra.length === 1 && inRange(extra[0], game.extraMax(date))
    if (!ok || seen.has(date)) throw new Error(`${game.file}: bad or repeated draw on ${date}: ${main} + ${extra}`)
    seen.add(date)
  }
  if (draws[0]?.[0] !== game.start) throw new Error(`${game.file}: expected the first draw on ${game.start}, got ${draws[0]?.[0]}`)

  const rows = draws.map(([date, main, [extra]]) => `  ${JSON.stringify([date, main, extra])}`)
  await writeFile(new URL(`../data/${game.file}`, import.meta.url), `[\n${rows.join(',\n')}\n]\n`)
  console.log(`${game.file}: ${draws.length} draws, ${draws[0][0]} to ${draws.at(-1)[0]}`)
}
