import { writeFile } from 'node:fs/promises'
import { encodeCSV, journalRows, lineRows, taxRows } from '../src/pos/exports'
import { validDay } from '../src/pos/reports'

async function main() {
  const [from, to, format, path, ...extra] = process.argv.slice(2)
  if (
    !validDay(from) ||
    !validDay(to) ||
    from > to ||
    !['journal', 'tax', 'lines', 'archive'].includes(format) ||
    !path ||
    extra.length
  ) {
    throw Error('Usage: npm run books:export -- YYYY-MM-DD YYYY-MM-DD journal|tax|lines|archive destination')
  }
  if (!process.env.DATABASE_URL || !process.env.MERCHANT_ID)
    throw Error('Set DATABASE_URL and MERCHANT_ID for this store.')
  const { client } = await import('./db')
  try {
    const { readBooks } = await import('./books')
    const data = await readBooks(from, to)
    const text =
      format === 'archive'
        ? JSON.stringify(data)
        : encodeCSV(format === 'tax' ? taxRows(data) : format === 'lines' ? lineRows(data) : journalRows(data))
    await writeFile(path, text, { flag: 'wx', mode: 0o600 })
    console.log('Saved', format, from, 'through', to, data.currency, '·', data.entries.length, 'journal lines')
  } finally {
    await client.end()
  }
}
main().catch(e => {
  // Do not leak connection strings or customer details into scheduled task logs.
  const message = e instanceof Error ? e.message : ''
  console.error(
    e?.code === 'EEXIST'
      ? 'Destination already exists. Choose a new file.'
      : /^(Usage:|Set DATABASE_URL|Check the reporting dates|Set up the merchant|Save the shop time zone|Check BSV_NETWORK)/.test(
            message
          )
        ? message
        : 'Export failed. Check the merchant, database connection, migrations and output path.'
  )
  process.exitCode = 1
})
