import { strToU8, zipSync } from 'fflate'
import { archiveText } from './documents'
import type { Report } from './report'

export function accountantZip(r: Report, summary: Uint8Array, wallet: Uint8Array) {
  const files: Record<string, Uint8Array> = { 'Financial-summary.pdf': summary, 'Wallet-statement.pdf': wallet }
  for (const [name, text] of Object.entries(archiveText(r))) files[name] = strToU8(text)
  return zipSync(files, { level: 1 })
}
