// Rebuilds the draw histories behind the hot and cold numbers pages, one row per draw:
// [date, main numbers, extra ball if there is one]. Run from frontend/: node scripts/update-draw-history.mjs
//
// It doesn't need running after every draw: the pages add newer draws from our own API.
// Behind a proxy, run it with NODE_USE_ENV_PROXY=1.
import { writeFile } from 'node:fs/promises'
import { inflateRawSync } from 'node:zlib'

const json = (response) => response.json()
const splitCsv = (text) => text.replace(/^\uFEFF/, '').trim().split(/\r?\n/).map((line) => line.split(';'))

// The CSV inside a zip that holds one file. The central directory at the end says where it is.
async function zippedCsv(response) {
  const zip = Buffer.from(await response.arrayBuffer())
  const entry = zip.lastIndexOf(Buffer.from('PK\x01\x02', 'latin1'))
  if (entry < 0) throw new Error('not a zip file')
  const size = zip.readUInt32LE(entry + 20)
  const local = zip.readUInt32LE(entry + 42)
  const start = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28)
  return splitCsv(inflateRawSync(zip.subarray(start, start + size)).toString('latin1'))
}

// Otoslotto's file lists draws newest first and has no dates before November 2004. There has been one draw a
// week from the start, so those are counted back from the first dated one. That can be a day or two out, and
// lands on 9 March 1957 for the first draw, which was held on the 7th. The pages only show that one.
async function otoslottoCsv(response) {
  const rows = splitCsv(await response.text())
  const undated = rows.findIndex(([, , date]) => !date)
  const dateOf = ([, , date]) => date.replace(/\.$/, '').replaceAll('.', '-')
  const firstDated = Date.parse(dateOf(rows[undated - 1]))
  const weeksBefore = (weeks) => new Date(firstDated - weeks * 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
  return rows.map((row, i) => ({
    date: i < undated ? dateOf(row) : i === rows.length - 1 ? '1957-03-07' : weeksBefore(i - undated + 1),
    numbers: row.slice(-5).map(Number),
  }))
}

// `start` is the first draw of today's main-number range. Older draws used other ranges.
// `parse` turns a row into [date, main numbers, extra balls].
const GAMES = [
  {
    file: 'powerball-draws.json',
    source: 'https://data.ny.gov/resource/d6yy-54nr.json?$limit=10000&$order=draw_date',
    start: '2015-10-07',
    mainMax: 69,
    extraMax: () => 26,
    read: json,
    parse: (row) => {
      const numbers = row.winning_numbers.trim().split(/\s+/).map(Number)
      return [row.draw_date.slice(0, 10), numbers.slice(0, 5), numbers.slice(5)]
    },
  },
  {
    file: 'mega-millions-draws.json',
    source: 'https://data.ny.gov/resource/5xaw-6ayf.json?$limit=10000&$order=draw_date',
    start: '2017-10-31',
    mainMax: 70,
    // The Mega Ball went from 1–25 to 1–24 on 8 April 2025.
    extraMax: (date) => (date < '2025-04-08' ? 25 : 24),
    read: json,
    parse: (row) => [row.draw_date.slice(0, 10), row.winning_numbers.trim().split(/\s+/).map(Number), [Number(row.mega_ball)]],
  },
  {
    file: 'france-loto-draws.json',
    // "Depuis novembre 2019" on https://www.fdj.fr/jeux-de-tirage/loto/historique
    source: 'https://www.sto.api.fdj.fr/anonymous/service-draw-info/v3/documentations/1a2b3c4d-9876-4562-b3fc-2c963f66afp6',
    start: '2019-11-06',
    mainMax: 49,
    extraMax: () => 10,
    read: async (response) => {
      const [header, ...rows] = await zippedCsv(response)
      return rows.map((row) => Object.fromEntries(header.map((name, i) => [name, row[i]])))
    },
    parse: (row) => [
      row.date_de_tirage.split('/').reverse().join('-'),
      [1, 2, 3, 4, 5].map((i) => Number(row[`boule_${i}`])),
      [Number(row.numero_chance)],
    ],
  },
  {
    file: 'otoslotto-draws.json',
    source: 'https://bet.szerencsejatek.hu/cmsfiles/otos.csv',
    start: '1957-03-07',
    mainMax: 90,
    read: otoslottoCsv,
    parse: ({ date, numbers }) => [date, numbers, []],
  },
]

const inRange = (n, max) => Number.isInteger(n) && n >= 1 && n <= max

for (const game of GAMES) {
  const response = await fetch(game.source)
  if (!response.ok) throw new Error(`${game.source} returned ${response.status}`)

  const draws = (await game.read(response))
    .map((row) => game.parse(row))
    .filter(([date]) => date >= game.start)
    .map(([date, main, extra]) => [date, main.sort((a, b) => a - b), extra])
    .sort(([a], [b]) => a.localeCompare(b))

  const seen = new Set()
  for (const [date, main, extra] of draws) {
    const extraOk = game.extraMax ? extra.length === 1 && inRange(extra[0], game.extraMax(date)) : extra.length === 0
    const ok = /^\d{4}-\d{2}-\d{2}$/.test(date) && main.length === 5 && new Set(main).size === 5 && main.every((n) => inRange(n, game.mainMax)) && extraOk
    if (!ok || seen.has(date)) throw new Error(`${game.file}: bad or repeated draw on ${date}: ${main} + ${extra}`)
    seen.add(date)
  }
  if (draws[0]?.[0] !== game.start) throw new Error(`${game.file}: expected the first draw on ${game.start}, got ${draws[0]?.[0]}`)

  const rows = draws.map(([date, main, extra]) => `  ${JSON.stringify([date, main, ...extra])}`)
  await writeFile(new URL(`../data/${game.file}`, import.meta.url), `[\n${rows.join(',\n')}\n]\n`)
  console.log(`${game.file}: ${draws.length} draws, ${draws[0][0]} to ${draws.at(-1)[0]}`)
}
