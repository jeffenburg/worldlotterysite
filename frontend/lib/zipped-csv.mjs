import { inflateRawSync } from 'node:zlib'

export const splitCsv = (/** @type {string} */ text) =>
  text
    .replace(/^\uFEFF/, '')
    .trim()
    .split(/\r?\n/)
    .map((line) => line.split(';'))

// The CSV inside a zip that holds one file. The central directory at the end says where it is.
// Shared by scripts/update-draw-history.mjs and lib/fdj.ts, because FDJ publishes its results this way.
export async function zippedCsv(/** @type {Response} */ response) {
  const zip = Buffer.from(await response.arrayBuffer())
  const entry = zip.lastIndexOf(Buffer.from('PK\x01\x02', 'latin1'))
  if (entry < 0) throw new Error('not a zip file')
  const size = zip.readUInt32LE(entry + 20)
  const local = zip.readUInt32LE(entry + 42)
  const start = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28)
  return splitCsv(inflateRawSync(zip.subarray(start, start + size)).toString('latin1'))
}
