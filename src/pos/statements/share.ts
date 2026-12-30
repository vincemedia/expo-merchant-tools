import { Directory, File, Paths } from 'expo-file-system'
import { shareAsync, isAvailableAsync } from 'expo-sharing'
import { printToFileAsync } from 'expo-print'
import { encodeCSV } from '../exports'
import { accountantZip } from './archive'
import { summaryHTML, transactionHTML, walletHTML, walletRows } from './documents'
import { select, totals, type Report, type Filter, type Movement } from './report'

async function pdf(html: string) {
  const { uri } = await printToFileAsync({ html, width: 595, height: 842 })
  const file = new File(uri)
  try {
    return await file.bytes()
  } finally {
    file.delete()
  }
}
const formats = { pdf: 'application/pdf', csv: 'text/csv', json: 'application/json', zip: 'application/zip' }
export async function shareReport(
  r: Report,
  filter: Filter,
  format: keyof typeof formats,
  logo?: string,
  transaction?: Movement
) {
  if (!(await isAvailableAsync())) throw Error('File sharing is unavailable on this device.')
  const directory = new Directory(Paths.cache, 'statements')
  directory.create({ idempotent: true })
  // Android readers may only open the content URI after the sheet returns.
  for (const item of directory.list())
    if (item instanceof File && item.modificationTime && item.modificationTime < Date.now() - 86400000) item.delete()
  const rows = transaction ? [transaction] : select(r, filter)
  let content: string | Uint8Array
  switch (format) {
    case 'zip':
      content = accountantZip(r, await pdf(summaryHTML(r, logo)), await pdf(walletHTML(r, 'All activity', logo)))
      break
    case 'pdf':
      content = await pdf(transaction ? await transactionHTML(r, transaction, logo) : walletHTML(r, filter, logo))
      break
    case 'csv':
      content = encodeCSV(walletRows(r, rows))
      break
    case 'json':
      content = JSON.stringify(
        { version: 1, base: r.base, filter, balances: r.balances, totals: totals(rows), rows },
        null,
        2
      )
      break
  }
  const name =
    (r.base.demo ? 'Practice-' : '') +
    (format === 'zip' ? 'Accounts' : transaction ? 'Transaction-' + transaction.txid.slice(-10) : 'Wallet') +
    '-' +
    r.base.end +
    '-' +
    Date.now() +
    '.' +
    format
  const file = new File(directory, name)
  file.create()
  file.write(content)
  await shareAsync(file.uri, { mimeType: formats[format] })
}
