// What this app hands to the phone's share sheet, named for what it is: a page
// of HTML as a PDF made here (expo-print) — a payment's receipt
// (src/activity/receipt.ts) and an accounting statement
// (src/settings/statement.ts) — and a file of text, which is the same
// payments as a spreadsheet (src/settings/transactionsCsv.ts).
// The native modules load on first use, so tests that import the callers
// don't need them.

/** Escapes text for the page; everything shown that came from outside goes through this. */
export const escapeHtml = (s: unknown) =>
  String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

/** A page size in points (72 to the inch), for a PDF that isn't A4 or Letter. */
export interface PdfPage {
  width: number
  height: number
  margins?: { left: number; top: number; right: number; bottom: number }
}

export interface PdfOptions {
  page?: PdfPage
  /** a secret: the file is deleted once the share sheet closes, not left in the cache */
  secret?: boolean
}

/** A file of text (a CSV), named and shared the same way. */
export async function shareText(contents: string, fileName: string, mimeType: string, uti: string): Promise<void> {
  /* eslint-disable @typescript-eslint/no-require-imports */
  const { File, Paths } = require('expo-file-system') as typeof import('expo-file-system')
  const { shareAsync } = require('expo-sharing') as typeof import('expo-sharing')
  /* eslint-enable @typescript-eslint/no-require-imports */
  const named = new File(Paths.cache, fileName)
  if (named.exists) named.delete()
  named.create()
  named.write(contents)
  await shareAsync(named.uri, { mimeType, UTI: uti, dialogTitle: named.name })
}

export async function sharePdf(html: string, fileName: string, { page, secret = false }: PdfOptions = {}): Promise<void> {
  /* eslint-disable @typescript-eslint/no-require-imports */
  const Print = require('expo-print') as typeof import('expo-print')
  const { File, Paths } = require('expo-file-system') as typeof import('expo-file-system')
  const { shareAsync } = require('expo-sharing') as typeof import('expo-sharing')
  /* eslint-enable @typescript-eslint/no-require-imports */
  const { uri } = await Print.printToFileAsync(page ? { html, ...page } : { html })
  // the printed file has a random name: give it one that says what it is
  const named = new File(Paths.cache, fileName)
  if (named.exists) named.delete()
  // `move` is async: the share sheet must not be handed the path before the file is there
  new File(uri).moveSync(named)
  try {
    await shareAsync(named.uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: named.name })
  } finally {
    if (secret && named.exists) named.delete()
  }
}
