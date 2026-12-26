// Sending money, on the shared core's rails, glued the way the existing app's
// UniversalSend glues them (packages/expo-wallet-toolbox/ui/components/pay/
// UniversalSend.tsx, sendHandle / sendAddress / sendToken / handleSend):
//   - to a person (identity key, from a contact, an @handle or a pay link),
//     in BSV: live first when this wallet can pay live (useDirectPay's
//     sendDirect, @bsv/webrtpay), straight into their wallet. When they
//     aren't online, or the link couldn't come up and nothing was spent, it
//     goes to their message box at once (payIdentity's ask_fallback). The
//     payer is not asked: the answer was always yes.
//   - otherwise to a person: sendViaHandle — minted, written to the outbox,
//     delivered to their message box, broadcast. A failure leaves it in the
//     outbox to retry.
//   - to a BSV address: sendToAddress.
//   - to a legacy paymail (name@domain on a non-PeerPay wallet such as
//     HandCash): sendViaPaymail, the toolbox's paymail rail. No live attempt
//     and no message-box fallback. A failure after the outbox row exists is
//     'maybe sent' and blocks a second payment.
//   - a stablecoin: the Mandala runtime's sendToHandle; a refusal is the only
//     outcome allowed to say nothing was sent.
// One payment at a time: a second tap while one is in flight is ignored.
import { useCallback, useMemo, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { payIdentity, useDirectPay, useWallet } from '@bsv/expo-wallet-toolbox'
import {
  isMessageBoxNetworkError,
  makePeerPayClient,
  NO_MESSAGE_BOX,
  sendViaHandle
} from '@bsv/expo-wallet-toolbox/core/pay/rails/handle'
import { sendToAddress } from '@bsv/expo-wallet-toolbox/core/pay/rails/address'
import {
  formatTokenAmountWithUnit,
  tokenSendCopy,
  tokenThrowCopy,
  useMandala,
  useMessageBoxConfig
} from '@bsv/expo-wallet-toolbox/ui'
import type { TokenAssetInfo } from '@bsv/expo-wallet-toolbox/core/mandala/runtime'
import { paymailFailureOutcome } from './paymailRecipient'
import { appT } from '../i18n'
import { usePaymailTools } from './usePaymailTools'
import { sendViaPaymail } from '@bsv/expo-wallet-toolbox/core/pay/rails/paymail'
import { statusFnFromStorage } from '@bsv/expo-wallet-toolbox/core/pay/paymail/networkCheck'
import { getOutboxEntries, isPaymailEntry } from '@bsv/expo-wallet-toolbox/core/peerpay/outbox'
import { e2eLiveTestnet, e2eMockBroadcast, e2eRailsAllowed, e2eRecordedSend, isE2E } from '../e2e/flags'
import { failureCause, failureCopy, firstSentence } from './failureCopy'

export type SendTarget =
  | { kind: 'person'; identityKey: string; messageBoxUrl?: string; name?: string }
  | { kind: 'address'; address: string }
  | { kind: 'paymail'; paymail: string; name?: string }

export type SendOutcome =
  /**
   * Gone. `settled`: it's theirs now (BSV, once delivered and broadcast); a
   * stablecoin can be sent and still settling with its issuer, or not yet
   * announced to them, which the screen must say rather than tick.
   */
  | { kind: 'sent'; amountText: string; statusNote: string; settled: boolean; live?: boolean }
  /**
   * `maybeSent`: it may have reached them (a live payment made and then
   * unconfirmed), so the screen must not offer to pay again.
   *
   * `title` is the headline where the cause is known well enough to name it
   * ("Not enough BSV"); without one the screen falls back to saying how far
   * the payment got, which is all it can tell from `maybeSent` and `refused`.
   */
  | { kind: 'failed'; title?: string; message: string; refused?: boolean; maybeSent?: boolean }

/** How a person is paid: live first (the default), or straight to their message box. */
export type SendRoute = 'auto' | 'messagebox'

export function useSendPayment() {
  const { t } = useTranslation()
  const { managers, adminOriginator, storage, selectedNetwork } = useWallet()
  const { messageBoxUrl } = useMessageBoxConfig(t, selectedNetwork)
  const mandala = useMandala()
  const directPay = useDirectPay()
  const wallet = managers.permissionsManager || null
  const box = messageBoxUrl && messageBoxUrl !== NO_MESSAGE_BOX ? messageBoxUrl : undefined
  const client = useMemo(
    () =>
      wallet && box
        ? makePeerPayClient({
            wallet: wallet as never,
            messageBoxUrl: box,
            network: selectedNetwork,
            originator: adminOriginator
          })
        : null,
    [wallet, box, selectedNetwork, adminOriginator]
  )
  const tools = usePaymailTools()
  const sending = useRef(false)

  const send = useCallback(
    async (args: {
      target: SendTarget
      /** satoshis, or a token's exact base units (a bigint: they run past 2^53) */
      units: number | bigint
      asset?: TokenAssetInfo | null
      note?: string
      route?: SendRoute
    }): Promise<SendOutcome | null> => {
      // a double tap must never reach a rail twice (UniversalSend's XR-061)
      if (sending.current) return null
      sending.current = true
      const note = args.note?.trim() || undefined
      try {
        const valid =
          typeof args.units === 'bigint' ? args.units > 0n : Number.isFinite(args.units) && Math.round(args.units) > 0
        if (!valid) return { kind: 'failed', message: t('enter_valid_amount') }

        // E2E builds never reach a rail, except the live suite on a network
        // without value. The note on the done screen is how the suite tells
        // a recorded payment from a broadcast one.
        if (isE2E && !e2eRailsAllowed({ live: e2eLiveTestnet, network: selectedNetwork })) {
          if (args.asset)
            return { kind: 'failed', message: 'This test build records BSV payments only. Nothing was sent.' }
          return e2eRecordedSend({ mock: e2eMockBroadcast, network: selectedNetwork, units: args.units })
        }

        if (args.asset) {
          if (typeof args.units !== 'bigint') return { kind: 'failed', message: t('enter_valid_amount') }
          const tokenUnits = args.units
          if (args.target.kind === 'paymail') return { kind: 'failed', message: appT('pay.send.noTokensToAddress') }
          const runtime = mandala.runtime
          if (!runtime) return { kind: 'failed', message: t('wallet_not_ready') }
          // a token has no address rail
          if (args.target.kind !== 'person') return { kind: 'failed', message: t('wallet_not_ready') }
          const asset = args.asset
          const issuer = asset.issuerName ?? t('token_issuer_fallback')
          try {
            const result = await runtime.sendToHandle({
              assetId: asset.assetId,
              recipientIdentityKey: args.target.identityKey,
              units: tokenUnits,
              ...(note ? { note } : {})
            })
            if (result.kind !== 'sent') {
              const copy = tokenSendCopy(result, {
                ticker: asset.ticker,
                issuer: asset.issuerName,
                issuerFallback: t('token_issuer_fallback'),
                reasonFallback: t('token_err_reason_unknown')
              })
              return { kind: 'failed', message: copyText(copy, t), refused: result.kind === 'refused' }
            }
            mandala.refresh()
            const name = args.target.name
            return {
              kind: 'sent',
              amountText: formatTokenAmountWithUnit(tokenUnits, asset) ?? t('token_row_amount_pending'),
              settled: result.notified && result.settled,
              statusNote: !result.notified
                ? t('pay_sent_not_notified')
                : result.settled
                  ? t('token_sent_settled', { issuer })
                  : name
                    ? t('token_sent_settling', { issuer, payee: name })
                    : t('token_sent_settling_unnamed', { issuer })
            }
          } catch (error) {
            // not a refusal: the overlay may have taken it and lost the answer
            const copy = tokenThrowCopy(error, {
              ticker: asset.ticker,
              issuer: asset.issuerName,
              issuerFallback: t('token_issuer_fallback')
            })
            return { kind: 'failed', message: copyText(copy, t) }
          }
        }

        const units = Math.round(Number(args.units))
        if (!wallet || !storage) return { kind: 'failed', message: t('wallet_not_ready') }
        if (args.target.kind === 'paymail') {
          // A row that is not yet sent may already be with the receiver. The
          // Send screen forgets a maybe-sent answer when the person leaves
          // it, but the outbox row stays, so check it before a second payment.
          const want = args.target.paymail.toLowerCase()
          try {
            const entries = await getOutboxEntries(storage as never)
            if (entries.some(e => isPaymailEntry(e) && e.status !== 'sent' && e.paymail.toLowerCase() === want)) {
              return { kind: 'failed', maybeSent: true, message: appT('pay.send.pendingRow') }
            }
          } catch {
            return { kind: 'failed', message: appT('pay.send.earlierPaymentsCheck') }
          }
          try {
            const result = await sendViaPaymail({
              wallet: wallet as never,
              adminOriginator,
              storage: storage as never,
              client: tools.client,
              getStatusForTxids: statusFnFromStorage(storage as never),
              paymail: args.target.paymail,
              satoshis: units,
              note
            })
            return {
              kind: 'sent',
              amountText: bsv(result.satoshis),
              statusNote: appT(result.broadcastPending ? 'pay.paymail.broadcastPendingNote' : 'pay.paymail.sentNote'),
              settled: true
            }
          } catch (error) {
            return paymailFailureOutcome(error)
          }
        }
        try {
          if (args.target.kind === 'person') {
            const to = args.target
            // set when the live attempt found them offline: the note then says it waits
            let waits = false
            if (args.route !== 'messagebox' && directPay.canSendDirect) {
              let paid = units
              const name = to.name || short(to.identityKey)
              const outcome = await payIdentity({
                direct: async () => {
                  const result = await directPay.sendDirect({
                    recipient: to.identityKey,
                    satoshis: units,
                    note,
                    recipientName: to.name,
                    recipientHost: to.messageBoxUrl
                  })
                  paid = result.satoshis
                  return result
                },
                // only read as "a fallback exists": the message box send below runs it
                messageBox: client ? async () => {} : undefined,
                name
              })
              if (outcome.kind === 'paid_live') {
                return {
                  kind: 'sent',
                  amountText: bsv(paid),
                  statusNote: t('direct_pay_sent_live'),
                  settled: true,
                  live: true
                }
              }
              // ask_fallback: they aren't online, or the link didn't come up, and
              // nothing was spent. It goes to their message box below, unasked.
              if (outcome.kind === 'ask_fallback') waits = outcome.reason === 'offline'
              if (outcome.kind === 'failed') {
                if (outcome.detail) console.warn('[pay] live payment failed:', outcome.key, outcome.detail)
                // The core's key is written for the route it took — "the
                // payment could not be sent" — and why the wallet refused is
                // in `detail`, which until now only reached the log. A short
                // balance is the one that matters: the payer was told the
                // payment failed, not that they were 30 satoshis short. Only
                // read when nothing was spent: the words for a cause say what
                // became of the money, and that claim is only safe here.
                const copy = outcome.spent === 'no' ? namedCause(outcome.detail) : null
                return {
                  kind: 'failed',
                  ...(copy && { title: copy.title }),
                  message: copy ? copy.body : t(outcome.key, outcome.params),
                  maybeSent: outcome.spent === 'maybe'
                }
              }
            }
            if (!client) return { kind: 'failed', message: t('message_box_off_hint') }
            const { satoshis } = await sendViaHandle({
              wallet: wallet as never,
              adminOriginator,
              client,
              storage,
              recipient: args.target.identityKey,
              recipientHost: args.target.messageBoxUrl,
              satoshis: units,
              messageBoxUrl: box as string,
              note,
              recipientName: args.target.name
            })
            const statusNote = waits
              ? to.name
                ? appT('pay.send.sentWaitsNamed', { name: to.name })
                : appT('pay.send.sentWaits')
              : appT('pay.send.sentToWallet')
            return { kind: 'sent', amountText: bsv(satoshis), statusNote, settled: true }
          }
          const { paidSatoshis } = await sendToAddress({
            wallet: wallet as never,
            adminOriginator,
            address: args.target.address,
            satoshis: units,
            note
          })
          return { kind: 'sent', amountText: bsv(paidSatoshis), statusNote: '', settled: true }
        } catch (error: unknown) {
          if (error instanceof RangeError) return { kind: 'failed', message: t('enter_valid_amount') }
          if (isMessageBoxNetworkError(error)) return { kind: 'failed', message: t('message_box_unreachable') }
          // Everything else is whatever threw, written for a log: @bsv/sdk
          // refuses a short balance with seventy words about the fee to unlock
          // the outputs used to provide the additional satoshis. The words a
          // payer gets instead are src/pay/failureCopy.ts, the same ones a
          // nearby payment's dead end uses.
          const raw = (error as { message?: string })?.message?.trim()
          if (!raw) return { kind: 'failed', message: t('unknown_error') }
          // Only the causes that are refused before anything is built get
          // their own words here. Nothing in this branch says whether the
          // payment was spent, and the other causes' words make a claim about
          // the money ("Nothing left your wallet") that a throw from a
          // broadcast cannot back. Those keep the screen's own heading, which
          // says how far the payment got, and the first sentence of the cause.
          const cause = failureCause(raw)
          const named = cause === 'funds' || cause === 'wrong-network' ? failureCopy(raw) : null
          return named
            ? { kind: 'failed', title: named.title, message: named.body }
            : { kind: 'failed', message: firstSentence(raw) }
        }
      } finally {
        sending.current = false
      }
    },
    [t, mandala, wallet, storage, client, tools, adminOriginator, box, directPay, selectedNetwork]
  )

  return {
    send,
    ready: !!wallet && !!storage,
    canReachPeople: !!client || directPay.canSendDirect,
    // a BSV payment to a person goes live first
    canPayLive: directPay.canSendDirect
  }
}

/**
 * The app's own words for a failure, where the sentence the rails threw names
 * a cause they exist for; null when it doesn't, so the caller keeps whatever
 * it would have said.
 */
function namedCause(detail: string | undefined): { title: string; body: string } | null {
  if (!detail || failureCause(detail) === 'unknown') return null
  return failureCopy(detail)
}

const short = (key: string) => `${key.slice(0, 6)}…${key.slice(-4)}`

const bsv = (sats: number) => `${(sats / 100_000_000).toFixed(8).replace(/\.?0+$/, '')} BSV`

/** A token send's copy: an i18n key and its values. */
function copyText(
  copy: { key: string; values: Record<string, string> } | null | undefined,
  t: (k: string, o?: Record<string, unknown>) => string
): string {
  return copy ? t(copy.key, copy.values) : t('unknown_error')
}
