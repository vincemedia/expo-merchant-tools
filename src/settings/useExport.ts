// This wallet's payments out, for accounting (src/settings/ExportSheet.tsx):
// as a spreadsheet (src/settings/transactionsCsv.ts) or as a statement made on
// the phone (src/settings/statement.ts, expo-print), either through the
// phone's share sheet. What's taken is a period and a direction
// (src/settings/exportSelect.ts).
//
// Both are written from one set of rows (src/settings/statementRows.ts), so
// the spreadsheet and the statement cannot disagree about a payment. That is
// also why the shared core's own exportTransactionsAsCsv is no longer called:
// its columns are a different account of the same payments, and it has no date
// in it.
//
// The statement is written from more than the list shows: who was on the other
// side of each payment and what identifies them (the core's counterpartyOf,
// this wallet's contacts), what the network charged (src/activity/fee.ts,
// which needs the actions listed with their inputs), and what each payment was
// worth at the time (src/state/rateSnapshot.ts). Anything the wallet cannot
// know is left blank rather than guessed at, and the foot of the page says so.
import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { ListActionsArgs, WalletAction, WalletInterface } from '@bsv/sdk'
import { useWallet } from '@bsv/expo-wallet-toolbox'
import { useSpendableBalance } from '@bsv/expo-wallet-toolbox/ui'
import { txStatusView } from '@bsv/expo-wallet-toolbox/ui/txStatus'
import { showToast } from '../ui/Toast'
import { useContacts } from '../contacts/useContacts'
import { useWalletList } from '../home/useWalletList'
import { A4 } from '../print/pdfDoc'
import { currentDenomination } from '../state/denomination'
import { currentExportAmounts } from '../state/exportAmounts'
import { useDisplayCurrency } from '../state/displayCurrency'
import { rateFor } from '../state/rateSnapshot'
import { nunitoFontFaces } from '../ui/printFonts'
import { sharePdf, shareText } from '../ui/sharePdf'
import { statementHtml } from './statement'
import { transactionsCsv } from './transactionsCsv'
import { actionAt, toStatementRows } from './statementRows'
import { exportFileName, selector, type ExportChoice } from './exportSelect'
import { useAppT } from '../i18n'

export type ExportFormat = 'csv' | 'pdf'

const SATS_PER_BSV = 100_000_000
const PAGE = 200

/**
 * Every payment, with its inputs and outputs so a sent one can say what the
 * network charged. A storage that will not list them is asked again without:
 * a statement without fees still beats no statement.
 */
async function allActions(wallet: WalletInterface, adminOriginator: string): Promise<WalletAction[]> {
  const actions: WalletAction[] = []
  let offset = 0
  let total = Infinity
  while (offset < total) {
    const args: ListActionsArgs = { labels: [], includeLabels: true, limit: PAGE, offset }
    const r = await wallet
      .listActions({ ...args, includeInputs: true, includeOutputs: true }, adminOriginator)
      .catch(() => wallet.listActions(args, adminOriginator))
    total = r.totalActions
    if (r.actions.length === 0) break
    actions.push(...r.actions)
    offset += r.actions.length
  }
  return actions
}

export function useExport() {
  const { managers, adminOriginator, selectedNetwork } = useWallet()
  const { t: coreT } = useTranslation()
  const t = useAppT()
  const contacts = useContacts()
  const me = useWalletList().find(w => w.active)
  const balance = useSpendableBalance()
  const { currency, fromSats, dollarsOf } = useDisplayCurrency()
  const [actions, setActions] = useState<WalletAction[] | null>(null)
  const [exporting, setExporting] = useState(false)

  /** Every payment, read once when the sheet opens. */
  const load = useCallback(async () => {
    const wallet = managers.permissionsManager
    if (!wallet) return
    setActions(null)
    try {
      setActions(await allActions(wallet, adminOriginator))
    } catch {
      setActions([])
    }
  }, [managers.permissionsManager, adminOriginator])

  const count = (c: ExportChoice) => (actions ? actions.filter(selector(c)).length : null)

  const exportFile = async (c: ExportChoice, format: ExportFormat): Promise<boolean> => {
    const wallet = managers.permissionsManager
    if (!wallet || exporting) return false
    setExporting(true)
    try {
      const picked = (actions ?? (await allActions(wallet, adminOriginator))).filter(selector(c))
      if (picked.length === 0) {
        showToast(t('prefs.export.none'), { type: 'info' })
        return false
      }
      // a statement reads forwards, oldest first, as a bank's does
      picked.sort((x, y) => (actionAt(x) ?? '').localeCompare(actionAt(y) ?? ''))
      // the rate to convert a payment this phone kept no rate for: today's,
      // which the foot of the page then says in as many words
      const usdPerBsv = dollarsOf(SATS_PER_BSV)
      const inDisplay = currency.code === 'BSV' ? null : fromSats(SATS_PER_BSV)
      const perBsv = inDisplay ?? usdPerBsv
      const today = perBsv ? { currency: inDisplay ? currency.code : 'USD', perBsv } : undefined
      const { rows, anyToday } = toStatementRows(picked, {
        name: key => {
          const saved = contacts.byKey.get(key.toLowerCase())
          return saved?.name ?? saved?.cachedHandle
        },
        status: a => {
          const view = txStatusView(a.status, undefined, !a.isOutgoing, a.labels)
          return { text: coreT(view.key), pending: view.tone === 'inflight' || view.tone === 'attention' }
        },
        rateOf: txid => rateFor(txid),
        today
      })
      if (format === 'csv') {
        await shareText(
          transactionsCsv(rows, { currency: today?.currency }),
          exportFileName(c, 'csv'),
          'text/csv',
          'public.comma-separated-values-text'
        )
        return true
      }
      const identityKey = await wallet
        .getPublicKey({ identityKey: true }, adminOriginator)
        .then(r => r.publicKey)
        .catch(() => undefined)
      const html = statementHtml(rows, {
        fonts: await nunitoFontFaces(),
        choice: c,
        mine: { name: me?.handle ?? me?.name, identityKey },
        currency: today?.currency,
        amounts: currentExportAmounts(),
        worthIsToday: anyToday,
        balance: typeof balance === 'number' ? balance : null,
        balanceWorth: typeof balance === 'number' && today ? (balance / SATS_PER_BSV) * today.perBsv : null,
        network: selectedNetwork === 'test' ? 'test' : 'main',
        denomination: currentDenomination()
      })
      await sharePdf(html, exportFileName(c, 'pdf'), { page: A4 })
      return true
    } catch {
      showToast(t('prefs.export.failed'), { type: 'error' })
      return false
    } finally {
      setExporting(false)
    }
  }

  return { load, count, loaded: actions !== null, exportFile, exporting }
}
