// Rebuilds data/powerball-draws.json from the New York Lottery's open data, one row per draw:
// [date, five white balls, Powerball]. Run from frontend/: node scripts/update-powerball-history.mjs
//
// It doesn't need running after every draw: the hot and cold numbers page adds newer draws from
// our own API. Behind a proxy, run it with NODE_USE_ENV_PROXY=1.
import { writeFile } from 'node:fs/promises'

const SOURCE = 'https://data.ny.gov/resource/d6yy-54nr.json?$limit=10000&$order=draw_date'
// First draw of today's format (5 from 69 plus 1 from 26). Older draws used other pools.
const FORMAT_START = '2015-10-07'

const response = await fetch(SOURCE)
if (!response.ok) throw new Error(`${SOURCE} returned ${response.status}`)

const draws = (await response.json())
  .map((row) => {
    const numbers = row.winning_numbers.trim().split(/\s+/).map(Number)
    return [row.draw_date.slice(0, 10), numbers.slice(0, 5).sort((a, b) => a - b), numbers[5], numbers.length]
  })
  .filter(([date]) => date >= FORMAT_START)

const inRange = (n, max) => Number.isInteger(n) && n >= 1 && n <= max
const seen = new Set()
for (const [date, main, powerball, length] of draws) {
  const ok = length === 6 && new Set(main).size === 5 && main.every((n) => inRange(n, 69)) && inRange(powerball, 26)
  if (!ok || seen.has(date)) throw new Error(`Bad or repeated draw on ${date}: ${main} + ${powerball}`)
  seen.add(date)
}
if (draws[0]?.[0] !== FORMAT_START) throw new Error(`Expected the first draw on ${FORMAT_START}, got ${draws[0]?.[0]}`)

const rows = draws.map(([date, main, powerball]) => `  ${JSON.stringify([date, main, powerball])}`)
await writeFile(new URL('../data/powerball-draws.json', import.meta.url), `[\n${rows.join(',\n')}\n]\n`)
console.log(`Saved ${draws.length} draws, ${draws[0][0]} to ${draws.at(-1)[0]}`)
