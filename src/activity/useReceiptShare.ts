// Making a payment's receipt where the app is standing. The page itself is
// pure (src/activity/receipt.ts); this is everything that has to be gathered
// before it can be written, and it is gathered in one place because both ways
// to a receipt need all of it: the Done screen of a payment just sent
// (app/send.tsx) and a payment opened from Activity (app/activity/[id].tsx).
//
// What it gathers: which wallet this is (its handle and identity key), what
// bitcoin is written in, which chain, the link that proves the payment and
// that link as a QR code, and a rate to say what the payment was worth —
// the one this phone recorded at the time if it has it, today's if it must,
// which the receipt then says in as many words (src/state/rateSnapshot.ts).
import { useCallback } from 'react'
import { useWallet } from '@bsv/expo-wallet-toolbox'
import { currentDenomination } from '../state/denomination'
import { currentExportAmounts } from '../state/exportAmounts'
import { useDisplayCurrency } from '../state/displayCurrency'
import { rateFor, rateKey, type RateSnapshot } from '../state/rateSnapshot'
import { useWalletList } from '../home/useWalletList'
import { A4 } from '../print/pdfDoc'
import { qrSvg } from '../print/qr'
import { nunitoFontFaces } from '../ui/printFonts'
import { sharePdf } from '../ui/sharePdf'
import { receiptFileName, receiptHtml } from './receipt'
import type { ActivityItem } from './items'

const SATS_PER_BSV = 100_000_000

export interface ReceiptAsk {
  /** the other side's name or handle, where this wallet has one */
  who?: string
  /** the explorer link for the payment, where it has a transaction to point at */
  explorer?: string
  /** the payment was made moments ago: today's rate is its own rate */
  justNow?: boolean
}

export function useReceiptShare() {
  const { managers, adminOriginator, selectedNetwork } = useWallet()
  const handle = useWalletList().find(w => w.active)?.handle ?? undefined
  const { currency, fromSats, dollarsOf } = useDisplayCurrency()

  return useCallback(
    async (tx: ActivityItem, ask: ReceiptAsk = {}) => {
      const pm = managers.permissionsManager
      // the wallet's own key, asked for here rather than held in state: it is
      // wanted once, when someone asks for a receipt
      const identityKey = await pm
        ?.getPublicKey({ identityKey: true }, adminOriginator)
        .then(r => r.publicKey)
        .catch(() => undefined)
      const remembered = rateFor(rateKey(tx))
      const usdPerBsv = dollarsOf(SATS_PER_BSV)
      const inDisplay = currency.code === 'BSV' ? null : fromSats(SATS_PER_BSV)
      const today: RateSnapshot | undefined = usdPerBsv
        ? { at: new Date().toISOString(), usdPerBsv, currency: inDisplay ? currency.code : 'USD', perBsv: inDisplay ?? usdPerBsv }
        : undefined
      const rate = remembered ?? today
      const explorerQr = ask.explorer ? await qrSvg(ask.explorer).catch(() => undefined) : undefined
      // the app's own typeface, which a page printed by the phone can only
      // have if it travels inside it (src/ui/printFonts.ts)
      const fonts = await nunitoFontFaces()
      await sharePdf(
        receiptHtml(tx, {
          who: ask.who,
          mine: { name: handle ?? undefined, identityKey },
          explorer: ask.explorer,
          explorerQr,
          denomination: currentDenomination(),
          amounts: currentExportAmounts(),
          fonts,
          fee: tx.fee,
          rate,
          rateIsToday: !remembered && !ask.justNow && !!today,
          network: selectedNetwork === 'test' ? 'test' : 'main'
        }),
        receiptFileName(tx),
        { page: A4 }
      )
    },
    [managers.permissionsManager, adminOriginator, handle, currency.code, fromSats, dollarsOf, selectedNetwork]
  )
}
