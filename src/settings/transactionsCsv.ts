// This wallet's payments as a spreadsheet (src/settings/ExportSheet.tsx's
// "Opens in Excel, Numbers or Google Sheets"), from the same rows the
// statement is drawn from (src/settings/statementRows.ts).
//
// Not the shared core's own CSV, which this replaced. That one carries txid,
// satoshis, description, status, blockHeight, tags, labels and output
// descriptions — and no date, which makes it unusable for the thing this
// sheet exists for: a period of payments handed to an accountant. It also
// spills the rails' internal labels, including the counterparty's public key
// as a bare label, into a column someone will read. What is here instead is
// what a ledger needs: when, which way, who, how much, in bitcoin and in
// money, what the network charged, and the transaction behind it.
//
// Two things a spreadsheet forces:
//
// A cell that begins =, +, - or @ is a formula to Excel and Sheets, so any
// text that came from outside this wallet is prefixed with an apostrophe
// first. Figures this file writes itself are not: they have to stay numbers.
//
// And a byte order mark, without which Excel reads the file as the local
// code page and turns every name with an accent in it to mojibake.
import type { StatementRow } from './statement'
import { appT } from '../i18n'

const SATS_PER_BSV = 100_000_000
/** Excel and Sheets read a leading one of these as the start of a formula. */
const FORMULA = /^[=+\-@\t\r]/

/** The BSV column, as a number a spreadsheet will take: no thousands, no unit, signed. */
export const csvBsv = (sats: number): string => (sats / SATS_PER_BSV).toFixed(8)

/** A field this file wrote: quoted, never defused. */
const cell = (v: string | number): string => `"${String(v).replace(/"/g, '""')}"`

/** A field from outside the wallet: a name, a note, an address someone chose. */
const untrusted = (v: string | undefined): string => {
  const s = (v ?? '').replace(/\r?\n/g, ' ').trim()
  return cell(FORMULA.test(s) ? `'${s}` : s)
}

/** Columns, in the order a ledger reads: when, what, who, how much. */
export function csvHeader(currency?: string): string[] {
  return [
    appT('prefs.statement.csv.date'),
    appT('prefs.statement.csv.direction'),
    appT('prefs.statement.csv.description'),
    appT('prefs.statement.csv.counterparty'),
    appT('prefs.statement.csv.counterpartyId'),
    'BSV',
    'Satoshis',
    ...(currency ? [currency] : []),
    appT('prefs.statement.csv.feeSatoshis'),
    appT('prefs.statement.csv.status'),
    appT('prefs.statement.csv.transactionId')
  ]
}

/**
 * The whole file. `currency` adds the money column, and is left out entirely
 * where there is no rate to write one with — a blank column invites someone to
 * fill it in.
 */
export function transactionsCsv(rows: StatementRow[], { currency }: { currency?: string } = {}): string {
  const lines = [csvHeader(currency).map(cell).join(',')]
  for (const r of rows) {
    lines.push(
      [
        cell(r.at ?? ''),
        cell(r.incoming ? appT('prefs.statement.csv.received') : appT('prefs.statement.csv.sent')),
        untrusted(r.description),
        untrusted(r.who),
        untrusted(r.whoId),
        cell(csvBsv(r.sats)),
        cell(r.sats),
        ...(currency ? [cell(typeof r.worth === 'number' ? r.worth.toFixed(2) : '')] : []),
        cell(r.fee ?? ''),
        untrusted(r.statusText),
        cell(r.txid ?? '')
      ].join(',')
    )
  }
  // a byte order mark, or Excel reads the accents as the local code page
  return `\ufeff${lines.join('\r\n')}\r\n`
}
