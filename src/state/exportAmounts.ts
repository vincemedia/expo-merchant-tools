// Which currency a receipt or a statement leads with: the money this wallet is
// shown in (Settings → Display currency), or bitcoin itself.
//
// Money by default, unlike every screen in the app. A document that leaves the
// phone is read away from it — by whoever was paid, by an accountant, by
// someone filing it against an invoice — and "0.00010023 BSV" means nothing to
// any of them without a conversion they have to do themselves. Bitcoin is
// still on the page either way; this only decides which of the two is the
// figure and which is the line under it.
//
// It cannot be honoured without a rate: on testnet, before the first rate
// arrives, or where the display currency is BitcoinSV itself, the documents
// fall back to bitcoin and say nothing about money at all
// (src/activity/receipt.ts, src/settings/statement.ts).
import { getPrefs, setPref, usePrefs } from './prefs'

export type ExportAmounts = 'fiat' | 'coin'

/** Outside React: what the next document should lead with. */
export const currentExportAmounts = (): ExportAmounts => getPrefs().exportAmounts

/**
 * Whether to ask which money the figures should be in before making the
 * document, rather than printing dollars at someone who never asked for
 * dollars. Once: choosing one settles it for good, and declining it by asking
 * for bitcoin instead settles it too (src/settings/CurrencySheet.tsx).
 */
export const needsCurrencyFirst = (o: { amounts: ExportAmounts; picked: boolean; code: string }): boolean =>
  o.amounts === 'fiat' && !o.picked && o.code !== 'BSV'

export function useExportAmounts(): { amounts: ExportAmounts; fiat: boolean; set: (a: ExportAmounts) => void } {
  const { exportAmounts } = usePrefs()
  return { amounts: exportAmounts, fiat: exportAmounts === 'fiat', set: a => setPref('exportAmounts', a) }
}
