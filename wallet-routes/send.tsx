// Pay someone (the prototype's app/(wallet)/send/page.tsx): who, how much,
// review, done. One recipient per payment (decision 8): a contact, an @handle
// from the handle registry (a bare @name is on this build's domain), a pay
// link, an identity key or a BSV address. The money moves on the shared
// core's rails (src/pay/useSendPayment.ts); the done screen says what the
// core says happened, never a scripted timeline (decision 15).
// With more than one wallet on this phone, the amount step's "From" row
// switches which pays, without leaving.
//
// ?to=<identityKey> starts at the amount for that person (a contact's Send),
// ?link=<pay link> for a scanned or pasted code, which can carry the amount.
// Scan & pay (app/pay.tsx) comes back to this screen with ?link= or ?handle=
// and ?scan=, a mark that tells one scan from the next and says which it is.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ActivityIndicator,
  AppState,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View
} from 'react-native'
import { TextInput } from '../src/ui/TextInput'
import { FieldBox } from '../src/ui/FieldBox'
import Animated from 'react-native-reanimated'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { goHome } from '../src/nav/home'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import * as Clipboard from 'expo-clipboard'
import { ArrowRight, Check, ClipboardPaste, Clock, Download, ScanQrCode, Search, Share2 } from 'lucide-react-native'
import { classifyRecipientInput, getHandleRegistryConfig, sounds, useWallet } from '@bsv/expo-wallet-toolbox'
import { makeIdentityClient, searchIdentities, useMandala, useSpendableBalance } from '@bsv/expo-wallet-toolbox/ui'
import type { DisplayableIdentity } from '@bsv/sdk'
import { showToast } from '../src/ui/Toast'
import { haptics } from '../src/ui/haptics'
import { Handle, useOwnDomains } from '../src/ui/Handle'
import { detailLabel, isHandle, matchesSearch } from '../src/contacts/handles'
import { cleanAmount, plainTokenFigure } from '../src/pay/amount'
import { askForFeedbackSoon, countFeedbackEvent } from '../src/feedback/feedback'
import { DISPLAY_NAME_KV_KEY } from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/profileKeys'
import { createHandleRegistryClient } from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/client'
import type { RegistryProfile } from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/profileCert'
import type { TokenAssetInfo } from '@bsv/expo-wallet-toolbox/core/mandala/runtime'
import { parseTokenAmount } from '@bsv/expo-wallet-toolbox/ui/tokenFormat'
import { font, useLargeText, usePalette } from '../src/theme'
import { column } from '../src/ui/layout'
import { ColumnEdges } from '../src/ui/ColumnEdges'
import { BottomSheet } from '../src/ui/BottomSheet'
import { CoinMark } from '../src/ui/CoinMark'
import { BsvMark } from '../src/ui/BsvMark'
import { Coin } from '../src/ui/Coin'
import { Face } from '../src/ui/Face'
import { GlassButton } from '../src/ui/GlassButton'
import { PageHeader } from '../src/ui/PageHeader'
import { ViewInfo } from '../src/ui/ViewInfo'
import { enter, useReducedMotion } from '../src/ui/motion'
import { RaisedAmount } from '../src/ui/RollingAmount'
import { useFocusRing } from '../src/ui/focusRing'
import { radii } from '../src/theme/tokens'
import { AmountInput } from '../src/pay/AmountInput'
import { CoinButton } from '../src/pay/CoinButton'
import { FlipCard } from '../src/pay/FlipCard'
import { tokenNotHeld } from '../src/pay/tokenAsk'
import { appT, useAppRich, useAppT } from '../src/i18n'
import { usePaymailCheck } from '../src/pay/usePaymailCheck'
import { classificationCopy } from '../src/pay/paymailRecipient'
import { useSendPayment, type SendOutcome, type SendTarget } from '../src/pay/useSendPayment'
import { useRequests } from '../src/requests/useRequests'
import { requestUnits } from '../src/requests/requests'
import { notifyMoney } from '../src/notify/MoneyToast'
import { getPrefs } from '../src/state/prefs'
import { useReceiptShare } from '../src/activity/useReceiptShare'
import { useShareCard } from '../src/activity/shareCard'
import type { ActivityItem } from '../src/activity/useActivity'
import { useWalletList } from '../src/home/useWalletList'
import { Avatar, type AvatarBg, type Portrait } from '../src/ui/Avatar'
import { BalancedText } from '../src/ui/BalancedText'
import { CoinName } from '../src/ui/CoinName'
import { useContacts } from '../src/contacts/useContacts'
import { useKeyGate, useRegistryClient } from '../src/contacts/useKeyGate'
import { KeyChangedSheet } from '../src/contacts/KeyChangedSheet'
import type { KeyCheck } from '../src/contacts/keyCheck'
import { contactForHandle } from '../src/contacts/keyRecord'
import { registryQuery } from '../src/contacts/registryQuery'
import { bsvFigure } from '../src/activity/format'
import { PayArt } from '../src/art/PayArt'
import { formatAmount, satsOf } from '../src/ui/moneyFormat'
import { useDisplayCurrency } from '../src/state/displayCurrency'
import { useAmountUnit } from '../src/state/amountUnit'
import { canTypeMoney, convertFigure, moneyFigure, moneyFromSats, satsFromMoney } from '../src/pay/fiatEntry'
import { SEND_ALL_SATS } from '../src/pay/sendAll'
import { E2E_MOCK_SPENDABLE_SATS, e2eMockBroadcast } from '../src/e2e/flags'

const SATS_PER_BSV = 100_000_000

interface Recipient {
  target: SendTarget
  /** what to call them */
  name: string
  /** the line under the name: their handle, or a shortened key or address */
  detail: string
  /** an amount the pay link asked for */
  sats?: number
  assetId?: string
  amount?: bigint
  /** what the payee's link says it's for */
  note?: string
  /** an address for the other network: said on its row, as the existing app's Pay does */
  otherNetwork?: string
  /** the key this phone recorded for this handle, when the registry search flagged that the key changed */
  changedFrom?: string
}

const short = (s: string) => (s.length > 17 ? `${s.slice(0, 8)}…${s.slice(-8)}` : s)

/**
 * A name for a receipt's To row: the contact this wallet has for them, or
 * their handle. Never `name`'s fallback, which is a key or an address cut
 * short to fit a row — a receipt writes the whole thing out on a row of its
 * own instead (src/activity/receipt.ts).
 */
const receiptWho = (r: Recipient): string | undefined =>
  (r.target.kind === 'person' ? r.target.name : undefined) ?? (isHandle(r.detail) ? r.detail : undefined)

export default function Send() {
  const large = useLargeText()
  const t = useAppT()
  const rich = useAppRich()
  const palette = usePalette()
  const insets = useSafeAreaInsets()
  const router = useRouter()
  // `request`: paying someone's payment request (src/requests), marked paid once
  // sent; `note`: what it was for, the payment's note to start with
  // `handle`: a website's /@handle link, the search filled in
  const params = useLocalSearchParams<{
    to?: string
    link?: string
    request?: string
    note?: string
    handle?: string
    scan?: string
  }>()
  const contacts = useContacts()
  // handles written as handles are ("@rosa"): this wallet's own domains
  const own = useOwnDomains()
  const mandala = useMandala()
  const chainSpendable = useSpendableBalance()
  // Empty testnet wallets cannot reach Review. The E2E build shows a balance
  // the rails will never spend; useSendPayment records the payment instead.
  const mockBalance = e2eMockBroadcast && (chainSpendable === null || chainSpendable === 0)
  const spendable = mockBalance ? E2E_MOCK_SPENDABLE_SATS : chainSpendable
  const payment = useSendPayment()
  const shareReceipt = useReceiptShare()
  const requests = useRequests()

  const [step, setStep] = useState<'who' | 'amount' | 'confirm' | 'done'>(params.to || params.link ? 'amount' : 'who')
  const [recipient, setRecipient] = useState<Recipient | null>(null)
  const [asset, setAsset] = useState<TokenAssetInfo | null>(null)
  const [raw, setRaw] = useState('')
  // "Available" tapped: everything, less the network fee (BSV), or the whole token balance
  const [sendAll, setSendAll] = useState(false)
  const [note, setNote] = useState(params.note ?? '')
  const [picking, setPicking] = useState(false)
  // which of this phone's wallets pays (the prototype's "From" row)
  const wallets = useWalletList()
  const payingFrom = wallets.find(w => w.active)
  const [fromOpen, setFromOpen] = useState(false)
  const { switchProfile, storage, selectedNetwork, walletBuilt } = useWallet()
  const display = useDisplayCurrency()
  // BSV or money in the amount field, remembered between payments
  const unitPref = useAmountUnit()
  // your display name, for the review's "from" side
  const [myName, setMyName] = useState<string | null>(null)
  useEffect(() => {
    let alive = true
    storage
      ?.getKeyValue(DISPLAY_NAME_KV_KEY)
      .then(v => alive && setMyName(v || null))
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [storage])
  const still = useReducedMotion()
  // the picture of what was just paid, to send someone
  const card = useShareCard()
  const descRing = useFocusRing(palette, `0 0 0 1px ${palette.border}`)
  const [busy, setBusy] = useState(false)
  const [outcomeNow, setOutcome] = useState<SendOutcome | null>(null)
  // A paymail payment that may already be with them stays blocked for that
  // paymail, even after Back and picking it again: a second payment would be
  // paid from other coins while the first still holds its own. The money is
  // settled from Activity (Retry or Cancel), not by sending again here.
  const [maybeSentTo, setMaybeSentTo] = useState<Record<string, SendOutcome>>({})
  const heldKey = recipient?.target.kind === 'paymail' ? recipient.target.paymail.toLowerCase() : null
  const outcome = outcomeNow ?? (heldKey ? (maybeSentTo[heldKey] ?? null) : null)

  // the key behind their handle against the saved contact: it starts when they
  // are chosen, Review waits for it (at most 3 seconds) and warns on a new key
  const registryClient = useRegistryClient()
  const person = recipient?.target.kind === 'person' ? recipient.target : null
  const keyGate = useKeyGate(
    registryClient,
    person && recipient && isHandle(recipient.detail) ? recipient.detail : null,
    person?.identityKey ?? null,
    recipient?.changedFrom
  )
  const [keyWarning, setKeyWarning] = useState<Extract<KeyCheck, { kind: 'changed' }> | null>(null)
  const [keyBusy, setKeyBusy] = useState(false)
  const [checking, setChecking] = useState(false)
  const review = async () => {
    if (checking) return
    setOutcome(null)
    setChecking(true)
    try {
      const result = await keyGate.review()
      if (result.kind === 'unverified') showToast(t('pay.send.keyUnverified'), { type: 'error' })
      else if (result.kind === 'changed') setKeyWarning(result)
      else setStep('confirm')
    } finally {
      setChecking(false)
    }
  }
  const warnedContact = person
    ? (contacts.byKey.get(person.identityKey.toLowerCase()) ??
      (keyWarning && recipient && isHandle(recipient.detail)
        ? contactForHandle(contacts.list, recipient.detail, person.identityKey)
        : undefined))
    : undefined
  const cancelKeyWarning = () => {
    // nothing changed: the next attempt asks and warns again
    keyGate.forget()
    setKeyWarning(null)
    setStep('who')
  }
  const payOwnerAtNewHandle = async () => {
    if (!keyWarning?.ownersHandle || !warnedContact || !registryClient || !recipient) return
    setKeyBusy(true)
    try {
      await contacts.payAtNewHandle(registryClient, warnedContact, keyWarning.ownersHandle)
      setRecipient({ ...recipient, detail: keyWarning.ownersHandle })
      setKeyWarning(null)
      setStep('confirm')
    } catch {
      showToast(t('pay.send.notSaved'), { type: 'error' })
    } finally {
      setKeyBusy(false)
    }
  }
  const useNewKey = async () => {
    if (!keyWarning || !registryClient || !recipient || recipient.target.kind !== 'person') return
    setKeyBusy(true)
    try {
      await contacts.adoptNewKey(registryClient, {
        paymail: recipient.detail,
        newKey: keyWarning.newKey,
        contact: warnedContact
      })
      setRecipient({ ...recipient, target: { ...recipient.target, identityKey: keyWarning.newKey } })
      setKeyWarning(null)
      setStep('confirm')
    } catch {
      showToast(t('pay.send.notSaved'), { type: 'error' })
    } finally {
      setKeyBusy(false)
    }
  }

  // who to pay, chosen: from the list, a link or a scanned code. A fresh
  // payment to them: the amount their link asks for, or none yet.
  const pick = useCallback((r: Recipient) => {
    setRecipient(r)
    setAsset(null)
    setRaw(r.sats ? bsvFigure(r.sats) : '')
    setSendAll(false)
    setOutcome(null)
    setStep('amount')
  }, [])

  // a person or a link handed in: straight to the amount
  // a contact handed in before the contacts had loaded: their name once they have
  useEffect(() => {
    if (!params.to || !recipient || recipient.target.kind !== 'person') return
    const c = contacts.byKey.get(params.to.toLowerCase())
    if (c && recipient.name !== c.name)
      setRecipient({
        ...recipient,
        target: { ...recipient.target, name: c.name },
        name: c.name,
        detail: c.cachedHandle ?? recipient.detail
      })
  }, [params.to, contacts.byKey, recipient])
  useEffect(() => {
    if (params.to && !recipient) {
      const c = contacts.byKey.get(params.to.toLowerCase())
      setRecipient({
        target: { kind: 'person', identityKey: params.to, name: c?.name },
        name: c?.name ?? short(params.to),
        detail: c?.cachedHandle ?? t('pay.send.identityKey', { key: short(params.to) })
      })
    }
  }, [params.to, contacts.byKey, recipient])
  // a link handed in, or a code scanned from here (app/pay.tsx comes back to
  // this same screen): them, and what the link asks for, each time one arrives.
  // Taken once: "pay someone else" doesn't bring the last link back.
  const taken = useRef<string | null>(null)
  useEffect(() => {
    // a scanned handle is for the search: a link an earlier scan left is not this one
    if (!params.link || params.scan?.startsWith('handle:')) return
    const arrival = `${params.scan ?? ''}|${params.link}`
    if (taken.current === arrival) return
    taken.current = arrival
    // never under a payment that is on its way
    if (busy) return
    const r = fromInput(params.link, contacts.byKey, selectedNetwork)
    if (!r) {
      // a link that doesn't read (opened from outside, say): why, and who instead
      const bad = classifyRecipientInput(params.link)
      showToast(
        bad.kind === 'invalid_link'
          ? bad.message
          : bad.kind === 'invalid_address'
            ? t('pay.send.badAddress')
            : t('pay.send.badLink'),
        { type: 'error' }
      )
      setStep('who')
      return
    }
    pick(r)
    // what the payee's link says it's for starts the payment's note (and the
    // last payee's doesn't stay)
    if (!params.note) setNote(r.note ?? '')
  }, [params.link, params.scan, params.note, contacts.byKey, selectedNetwork, busy, pick])
  // a link that asks for a stablecoin picks it, if you hold it
  useEffect(() => {
    if (!recipient?.assetId) return
    const a = mandala.assets.find(x => x.assetId.toLowerCase() === recipient.assetId?.toLowerCase())
    if (a) {
      setAsset(a)
      if (recipient.amount) setRaw(plainTokenFigure(recipient.amount, a.decimals))
    }
  }, [recipient, mandala.assets])
  // …and one you don't hold is said: this payment would be in BSV, not what they asked for
  const askedNotHeld = tokenNotHeld(recipient?.assetId, {
    balances: mandala.balances,
    available: mandala.available,
    walletBuilt
  })

  // Everything on the amount step was written in BSV, which is no help to
  // someone who thinks in money. One BSV's worth in the display currency is
  // all it takes to read both ways: fromSats is linear, so this inverts it
  // without reaching past useDisplayCurrency for the rate itself.
  const perBsv = display.fromSats(SATS_PER_BSV)
  const inMoney = (bsv: number) => (perBsv == null ? null : bsv * perBsv)
  // The figure can be typed in money instead, which the coin's mark switches
  // (src/state/amountUnit.ts). Only for BSV: a stablecoin is already a figure
  // in money, with its own units.
  const moneyOk = !asset && canTypeMoney(perBsv, display.currency.code)
  const inFiat = moneyOk && unitPref.fiat
  /** places the field takes: a currency's minor units, or BSV's eight */
  const typedDecimals = inFiat ? display.currency.decimals : asset ? asset.decimals : 8
  /**
   * The mark beside the figure, tapped: the field changes unit, and what's
   * already typed is rewritten in the new one rather than cleared. "Send it
   * all" survives the switch -- it is still everything, however it's written.
   */
  const switchUnit = () => {
    if (!moneyOk || perBsv == null) return
    setRaw(convertFigure(raw, { toMoney: !inFiat, perBsv, decimals: display.currency.decimals }))
    unitPref.toggle()
  }

  // what will be sent, always satoshis (or a token's base units): money typed
  // above is converted here, at the rate the screen is holding
  const units = useMemo(() => {
    if (asset) return parseTokenAmount(raw, asset.decimals) ?? 0n
    const n = parseFloat(raw)
    if (inFiat) return satsFromMoney(n, perBsv as number)
    return Number.isFinite(n) && n > 0 ? Math.round(n * SATS_PER_BSV) : 0
  }, [raw, asset, inFiat, perBsv])
  const heldToken = asset ? (mandala.balances ?? []).find(b => b.asset.assetId === asset.assetId) : undefined
  const available = asset ? (heldToken?.units ?? null) : spendable
  const isPaymail = recipient?.target.kind === 'paymail'
  const allBsv = sendAll && !asset && !isPaymail
  const overdrawn = !allBsv && available !== null && units > available
  const amountOk = (allBsv ? (available ?? 0) > 0 : units > 0) && !overdrawn
  const amountText = asset ? `${raw || '0'} ${asset.ticker}` : `${bsvFigure(Number(units))} BSV`
  /** a figure in the display currency; whole sums lose the cents nobody reads */
  const money = (v: number) => {
    const n = formatAmount(v, v % 1 === 0 ? 0 : display.currency.decimals)
    return display.currency.after ? `${n}${display.currency.symbol}` : `${display.currency.symbol}${n}`
  }
  // Only where a tap can mean something: BSV (a token has its own units), a
  // live rate, and a currency whose everyday amounts are these ones -- 1 of a
  // currency without minor units (a yen, a rupiah) is not a sum anyone sends.
  const quickAmounts =
    !asset && perBsv != null && perBsv > 0 && display.currency.code !== 'BSV' && display.currency.decimals === 2
      ? [1, 5, 10, 20]
      : null
  const availableFigure = (held: number | bigint) =>
    typeof held === 'bigint' ? plainTokenFigure(held, asset?.decimals ?? 0) : bsvFigure(held)
  const availableMoney = typeof available === 'number' && perBsv != null ? moneyFromSats(available, perBsv) : null
  const availableText =
    available === null
      ? '…'
      : inFiat && availableMoney != null
        ? money(availableMoney)
        : `${availableFigure(available)} ${asset ? asset.ticker : 'BSV'}`
  const first = recipient?.name.split(' ')[0] ?? ''

  const submit = async () => {
    if (!recipient || !amountOk || busy) return
    if (outcome?.kind === 'failed' && outcome.maybeSent) return
    setBusy(true)
    const r = await payment.send({
      target: recipient.target,
      units: allBsv ? SEND_ALL_SATS : units,
      asset,
      note
    })
    setBusy(false)
    if (!r) return
    setOutcome(r)
    if (r.kind === 'failed' && r.maybeSent && recipient.target.kind === 'paymail') {
      const key = recipient.target.paymail.toLowerCase()
      setMaybeSentTo(held => ({ ...held, [key]: r }))
    }
    if (r.kind === 'sent') {
      setStep('done')
      // toward "Enjoying BSV Wallet?" (asked once this screen is left)
      countFeedbackEvent('payment')
      // theirs, paid: only when it went to them, for at least what they asked
      const asked = params.request ? requests.requests.find(q => q.id === params.request) : undefined
      if (
        asked &&
        recipient.target.kind === 'person' &&
        recipient.target.identityKey.toLowerCase() === asked.counterparty &&
        (asset ? asset.assetId.toLowerCase() === asked.asset?.assetId : !asked.asset) &&
        (allBsv || BigInt(units) >= requestUnits(asked))
      )
        void requests.paid(asked.id)
      // the prototype's send-off: its tone (the Sounds switch), and the money
      // toast going out (Payment alerts: "when money arrives or leaves")
      sounds.paymentSend()
      // the money card taps as it appears; with alerts off there is no card,
      // and a payment you just made should still land in the hand
      if (!getPrefs().paymentAlerts) haptics.success()
      if (getPrefs().paymentAlerts)
        notifyMoney({
          title: t('pay.send.sentTo', {
            name: recipient.name.startsWith('@') ? recipient.name : recipient.name.split(' ')[0]
          }),
          description: note.trim() ? `“${note.trim()}”` : r.statusNote || undefined,
          amount: `−${r.amountText}`,
          counterparty:
            recipient.target.kind === 'person' ? { kind: 'identityKey', value: recipient.target.identityKey } : null
        })
    }
  }

  // what was just paid, as an activity row: who, how much, what for, when.
  // A payment handed to the network says "Sent" either way (the core's own
  // word); whether it has settled is its tone, which the picture's pill reads,
  // so a payment still on its way doesn't look finished (decision 15).
  const doneRow = (): ActivityItem | null => {
    if (!recipient || outcome?.kind !== 'sent') return null
    const at = new Date().toISOString()
    const row = {
      id: at,
      incoming: false,
      ...(asset
        ? { token: { figure: raw || '0', unit: asset.ticker, assetId: asset.assetId } }
        : { sats: -(allBsv ? 0 : Number(units)) }),
      title: recipient.name,
      note: note.trim() || undefined,
      // where it went, so the receipt can write it out and the card draw their face
      counterparty:
        recipient.target.kind === 'person'
          ? { kind: 'identityKey', value: recipient.target.identityKey }
          : recipient.target.kind === 'address'
            ? { kind: 'address', value: recipient.target.address }
            : // a legacy paymail address is nobody this wallet knows: the row
              // carries the address as its title and takes the plain glyph
              null,
      status: { tone: outcome.settled ? 'settled' : 'inflight' },
      statusText: 'Sent',
      pending: !outcome.settled,
      createdAt: at,
      rawStatus: 'sending',
      labels: []
    } as unknown as ActivityItem
    // the amount sent, as the core reported it, when it's "everything"
    return allBsv
      ? {
          ...row,
          sats: undefined,
          token: { figure: outcome.amountText.replace(/ BSV$/, ''), unit: 'BSV', assetId: '' }
        }
      : row
  }

  // what was just paid, as a receipt to file
  const receiptNow = async () => {
    const row = doneRow()
    if (!row || !recipient) return
    try {
      // just paid: today's rate is this payment's own rate
      await shareReceipt(row, { who: receiptWho(recipient), justNow: true })
    } catch {
      showToast(t('pay.send.receiptFailed'), { type: 'error' })
    }
  }

  // and as a picture to send someone
  const shareCardNow = () => {
    const row = doneRow()
    if (!row || !recipient) return
    card.share({
      tx: row,
      who: recipient.detail && isHandle(recipient.detail) ? recipient.detail : recipient.name,
      mine: payingFrom?.handle ?? undefined
    })
  }

  const reset = () => {
    setStep('who')
    setRecipient(null)
    setRaw('')
    setSendAll(false)
    setNote('')
    setOutcome(null)
    setAsset(null)
  }

  // ── done: what the core says happened ──
  if (step === 'done' && recipient && outcome?.kind === 'sent') {
    // the core's amount text, "0.0001 BSV" or "12.50 USDC": figure and unit
    const at = outcome.amountText.lastIndexOf(' ')
    const sentFigure = at > 0 ? outcome.amountText.slice(0, at) : outcome.amountText
    const sentUnit = at > 0 ? outcome.amountText.slice(at + 1) : undefined
    const sentCoin = asset ? ({ kind: 'token', ticker: asset.ticker } as const) : ({ kind: 'bsv' } as const)
    // what the core says: theirs (a tick, and the card turns to the coin), or
    // still on its way (a clock: this screen doesn't follow it; Activity does)
    const settled = outcome.settled
    return (
      <View style={[styles.root, { backgroundColor: palette.background, paddingTop: insets.top }]}>
        <ColumnEdges />
        <View style={styles.pad}>
          <PageHeader title={t('pay.send.payment')} onBack={() => goHome(router)} />
        </View>
        <ScrollView contentContainerStyle={[styles.doneBody, { paddingBottom: insets.bottom + 16 }]}>
          <View style={styles.done}>
            {/* a green check once it's theirs; a clock while it's still settling */}
            <View>
              <RecipientFace recipient={recipient} size={64} />
              <Animated.View
                style={[
                  styles.doneBadge,
                  {
                    backgroundColor: settled ? palette.positive : palette.ink,
                    boxShadow: `0 0 0 2px ${palette.background}`,
                    transitionProperty: 'backgroundColor',
                    transitionDuration: still ? 0 : 300
                  }
                ]}
              >
                {settled ? (
                  <Animated.View style={still ? null : enter({ scale: 0.5, opacity: 1, duration: 300 })}>
                    <Check size={14} color="#ffffff" strokeWidth={3.2} />
                  </Animated.View>
                ) : (
                  <Clock size={14} color="#ffffff" strokeWidth={2.8} />
                )}
              </Animated.View>
            </View>
            <View style={styles.doneAmount}>
              <RaisedAmount
                figure={sentFigure}
                unit={asset ? sentUnit : undefined}
                mark={asset ? undefined : m => <BsvMark size={m} />}
                size={36}
                color={palette.foreground}
              />
            </View>
            <Text style={[font(400), styles.small, styles.center, { color: palette.mutedForeground }]}>
              to {recipient.name}
            </Text>
          </View>
          {/* turns over to the coin of what was sent, two seconds after */}
          <FlipCard
            done={settled}
            back={
              <>
                <Coin size={84} icon={asset ? <CoinMark coin={sentCoin} size={64} /> : undefined} />
                <View style={styles.backText}>
                  <RaisedAmount
                    figure={sentFigure}
                    unit={asset ? sentUnit : undefined}
                    mark={asset ? undefined : m => <BsvMark size={m} ink />}
                    sign="−"
                    size={24}
                    color={palette.foreground}
                  />
                  <Text
                    style={[font(400), styles.small, styles.center, { color: palette.mutedForeground, paddingTop: 2 }]}
                  >
                    {t('pay.send.sentTo', { name: recipient.name })}
                  </Text>
                </View>
              </>
            }
          >
            {/* what the core says happened */}
            <View style={styles.doneNote}>
              <BalancedText style={[font(500), styles.small, styles.center, { color: palette.foreground }]}>
                {outcome.statusNote || t('pay.send.sentToLine', { name: recipient.name })}
              </BalancedText>
              {!!note.trim() && (
                <Text style={[font(400), styles.small, styles.center, { color: palette.mutedForeground }]}>
                  “{note.trim()}”
                </Text>
              )}
            </View>
          </FlipCard>
          <View style={styles.doneButtons}>
            {/* the feedback card, if it's time, a moment after this screen goes */}
            <GlassButton
              size="lg"
              label={t('common.done')}
              onPress={() => {
                goHome(router)
                askForFeedbackSoon('payment')
              }}
            />
            <GlassButton
              size="lg"
              variant="outline"
              label={t('pay.send.payAgain')}
              onPress={() => {
                reset()
                askForFeedbackSoon('payment')
              }}
            />
            {/* a picture of it to send someone */}
            <GlassButton
              size="lg"
              variant="outline"
              label={t('common.share')}
              icon={<Share2 size={16} color={palette.foreground} />}
              loading={card.sharing}
              onPress={shareCardNow}
            />
            {/* a receipt now (its transaction id is on the payment's own page, once it's in Activity) */}
            <GlassButton
              size="lg"
              variant="outline"
              label={t('pay.send.downloadReceipt')}
              icon={<Download size={16} color={palette.foreground} />}
              onPress={() => void receiptNow()}
            />
          </View>
        </ScrollView>
        {card.offstage}
      </View>
    )
  }

  // ── review ──
  if (step === 'confirm' && recipient) {
    const coin = asset ? ({ kind: 'token', ticker: asset.ticker } as const) : ({ kind: 'bsv' } as const)
    const figure = asset ? raw || '0' : bsvFigure(Number(units))
    // BSV to a person goes live when it can (a token always takes its own rail)
    const payLive = recipient.target.kind === 'person' && !asset && payment.canPayLive
    const linkHost = recipient.target.kind === 'person' ? recipient.target.messageBoxUrl : undefined
    return (
      <KeyboardAvoidingView
        behavior="padding"
        style={[styles.root, { backgroundColor: palette.background, paddingTop: insets.top }]}
      >
        <ColumnEdges />
        <View style={styles.pad}>
          <PageHeader title={t('pay.send.confirmTitle')} onBack={() => setStep('amount')} />
        </View>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.confirm}>
          {/* from → to */}
          <View style={styles.fromTo}>
            <View style={styles.party}>
              {payingFrom ? (
                <Avatar
                  bg={(payingFrom.look?.avatarBg as AvatarBg) ?? 'mint'}
                  portrait={(payingFrom.look?.avatarPortrait as Portrait) ?? 'dragon'}
                  uri={payingFrom.look?.avatarUri ?? undefined}
                  size={72}
                />
              ) : (
                <View style={styles.face72} />
              )}
              <Text numberOfLines={1} style={[font(600), styles.small, { color: palette.foreground }]}>
                {myName ?? payingFrom?.name ?? t('pay.send.you')}
              </Text>
              {!!payingFrom?.handle && (
                <Text numberOfLines={1} style={[font(400), styles.xs, { color: palette.mutedForeground }]}>
                  {payingFrom.name}
                </Text>
              )}
            </View>
            <ArrowRight size={28} color={palette.mutedForeground} strokeWidth={1.8} style={styles.arrow} />
            <View style={styles.party}>
              <RecipientFace recipient={recipient} size={72} />
              <Text numberOfLines={1} style={[font(600), styles.small, { color: palette.foreground }]}>
                {recipient.name}
              </Text>
              <Text numberOfLines={1} style={[font(400), styles.xs, { color: palette.mutedForeground }]}>
                {detailLabel(recipient.detail, own)}
              </Text>
              {/* what lands with them */}
              <View style={styles.lands}>
                <SmallRaised
                  figure={allBsv ? `~${figure}` : figure}
                  unit={asset?.ticker}
                  color={palette.mutedForeground}
                />
                {!asset && <BsvMark size={14} ink />}
              </View>
            </View>
          </View>

          {/* amount */}
          <View style={styles.confirmAmount}>
            {allBsv ? (
              <Text style={[font(800), styles.everything, { color: palette.foreground }]}>
                {t('pay.send.everything')}
              </Text>
            ) : (
              <RaisedAmount
                figure={figure}
                unit={asset?.ticker}
                mark={asset ? undefined : m => <CoinMark coin={coin} size={m} />}
                size={48}
                color={palette.foreground}
              />
            )}
            {allBsv && (
              <BalancedText style={[font(400), styles.small, styles.center, { color: palette.mutedForeground }]}>
                {t('pay.send.aboutLessFee', { amount: amountText })}
              </BalancedText>
            )}
            <Text style={[font(400), styles.small, styles.center, styles.paidFrom, { color: palette.mutedForeground }]}>
              {t('pay.send.paidFrom', { ticker: asset?.ticker ?? 'BSV' })}
            </Text>
          </View>

          {/* description */}
          <FieldBox style={[styles.description, { backgroundColor: palette.card }, descRing.style]}>
            <TextInput
              value={note}
              onChangeText={setNote}
              {...descRing.handlers}
              placeholder={t('pay.send.descriptionPlaceholder')}
              placeholderTextColor={palette.mutedForeground}
              accessibilityLabel={t('pay.send.description')}
              maxLength={120}
              style={[font(400), styles.descriptionInput, { color: palette.foreground }]}
            />
          </FieldBox>

          {/* what it costs and when it lands */}
          <View style={styles.details}>
            {[
              { l: t('pay.send.fee'), v: t('pay.send.feeValue') },
              { l: t('pay.send.total'), v: allBsv ? t('pay.send.wholeBalance') : amountText },
              {
                l: t('pay.send.arrives'),
                v: payLive
                  ? t('pay.send.arrivesLive')
                  : recipient.target.kind === 'person'
                    ? t('pay.send.arrivesSeconds')
                    : recipient.target.kind === 'paymail'
                      ? t('pay.send.arrivesAccepted')
                      : t('pay.send.arrivesNetwork')
              },
              // XR-053: a pay link's own message box, named when it's the only way there
              ...(linkHost && !payLive ? [{ l: t('pay.send.deliveredTo'), v: linkHost }] : [])
            ].map(r => (
              <View key={r.l} style={[styles.detailRow, large && styles.detailRowLarge]}>
                <Text style={[font(400), styles.small, styles.detailLabel, { color: palette.mutedForeground }]}>{r.l}</Text>
                <Text
                  style={[
                    font(500),
                    styles.small,
                    styles.detailValue,
                    large && styles.detailValueLarge,
                    { color: palette.foreground }
                  ]}
                >
                  {r.v}
                </Text>
              </View>
            ))}
          </View>
          {recipient.otherNetwork && (
            <View style={[styles.failure, { backgroundColor: palette.destructive + '14' }]}>
              <Text style={[font(600), styles.small, { color: palette.destructive }]}>
                {t('pay.send.differentNetwork')}
              </Text>
              <Text style={[font(400), styles.small, { color: palette.foreground }]}>{recipient.otherNetwork}</Text>
            </View>
          )}
          {outcome?.kind === 'failed' && (
            <View style={[styles.failure, { backgroundColor: palette.destructive + '14' }]}>
              {/* the cause, where the rails named one; otherwise how far it got */}
              <Text style={[font(600), styles.small, { color: palette.destructive }]}>
                {outcome.title ??
                  (outcome.maybeSent
                    ? t('pay.send.mayBeSent')
                    : outcome.refused
                      ? t('pay.send.notSent')
                      : t('pay.send.notSentYet'))}
              </Text>
              <Text style={[font(400), styles.small, { color: palette.foreground }]}>{outcome.message}</Text>
            </View>
          )}
        </ScrollView>
        <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
          <GlassButton
            size="lg"
            label={t('pay.send.send')}
            loading={busy}
            // it may already be theirs: never a second payment from here
            disabled={!amountOk || (outcome?.kind === 'failed' && outcome.maybeSent)}
            onPress={() => void submit()}
          />
        </View>
      </KeyboardAvoidingView>
    )
  }

  // ── how much ──
  if (step === 'amount' && recipient) {
    const coin = asset ? ({ kind: 'token', ticker: asset.ticker } as const) : ({ kind: 'bsv' } as const)
    return (
      // the button stays above the keyboard (Android's edge-to-edge screens aren't resized for it)
      <KeyboardAvoidingView
        behavior="padding"
        style={[styles.root, { backgroundColor: palette.background, paddingTop: insets.top }]}
      >
        <ColumnEdges />
        <View style={styles.pad}>
          <PageHeader
            title={t('pay.send.payName', { name: first })}
            onBack={params.to ? undefined : () => setStep('who')}
          />
        </View>
        <View style={styles.amountArea}>
          <View style={styles.amountRow}>
            {/* number first, then the unit it's written in: tap it to switch */}
            <AmountInput
              value={raw}
              onChange={v => {
                setSendAll(false)
                setRaw(cleanAmount(v, typedDecimals))
              }}
              accessibilityLabel={t('pay.send.amountIn', {
                unit: inFiat ? display.currency.code : (asset?.ticker ?? 'BSV')
              })}
              invalid={overdrawn}
              autoFocus
            />
            <CoinButton
              coin={inFiat ? { kind: 'money', symbol: display.currency.symbol, code: display.currency.code } : coin}
              size={56}
              badge={moneyOk}
              badgeIcon="swap"
              onPress={switchUnit}
              // what the button does, not what the field holds: the field
              // announces that itself, and "Amount in BSV" on both of them
              // would be two things answering to one name
              accessibilityLabel={
                moneyOk
                  ? t('pay.amount.switchTo', { unit: inFiat ? 'BSV' : display.currency.code })
                  : t('pay.amount.currency', { unit: asset?.ticker ?? 'BSV' })
              }
              testID="pay-unit"
            />
          </View>
          {/* the same amount the other way round: money under bitcoin, bitcoin under money */}
          {/* BitcoinSV as the display currency has no other way round to show */}
          {!asset &&
            display.currency.code !== 'BSV' &&
            (inFiat ? (
              <Text style={[font(400), styles.worth, { color: palette.mutedForeground }]}>
                ≈ {bsvFigure(Number(units))} BSV
              </Text>
            ) : (
              inMoney(Number(raw) || 0) != null && (
                <Text style={[font(400), styles.worth, { color: palette.mutedForeground }]}>
                  ≈ {money(inMoney(Number(raw) || 0) as number)}
                </Text>
              )
            ))}
          {/* the sums people actually send, in the money they think in */}
          {quickAmounts && (
            <View style={styles.quick}>
              {quickAmounts.map(v => (
                <Pressable
                  key={v}
                  onPress={() => {
                    haptics.tap()
                    setSendAll(false)
                    setRaw(
                      inFiat ? moneyFigure(v, display.currency.decimals) : bsvFigure(satsOf(v / (perBsv as number)))
                    )
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={t('pay.send.payAmount', { amount: money(v) })}
                  style={({ pressed }) => [
                    styles.quickChip,
                    { backgroundColor: pressed ? palette.secondary : palette.secondary + '99' }
                  ]}
                >
                  <Text style={[font(600), styles.quickText, { color: palette.foreground }]}>{money(v)}</Text>
                </Pressable>
              ))}
            </View>
          )}
          {/* underlined: tap it to send it all, less the network's fee */}
          <Pressable
            onPress={() => {
              if (!available) return
              if (typeof available === 'bigint') setRaw(availableFigure(available))
              else {
                setRaw(
                  inFiat && availableMoney != null
                    ? moneyFigure(availableMoney, display.currency.decimals)
                    : bsvFigure(available)
                )
                setSendAll(true)
              }
            }}
            disabled={!available || isPaymail}
            accessibilityRole="button"
            accessibilityLabel={t('pay.send.sendAllLabel', { available: availableText })}
            hitSlop={8}
          >
            <Text
              testID={mockBalance ? 'e2e-mock-balance' : undefined}
              style={[
                font(overdrawn ? 500 : 400),
                styles.available,
                { color: overdrawn ? palette.destructive : palette.mutedForeground }
              ]}
            >
              {t('pay.send.available', { available: availableText })}
            </Text>
          </Pressable>
          {mandala.assets.length > 0 && !isPaymail && (
            <Pressable
              onPress={() => setPicking(true)}
              accessibilityRole="button"
              hitSlop={8}
              style={styles.chooseCurrency}
            >
              <Text style={[font(600), styles.chooseText, { color: palette.goldDeep }]}>
                {t('pay.send.chooseCurrency')}
              </Text>
            </Pressable>
          )}
          {/* their link asked for a coin this wallet doesn't hold */}
          {askedNotHeld && (
            <View accessibilityRole="alert" style={[styles.failure, { backgroundColor: palette.destructive + '14' }]}>
              <Text style={[font(600), styles.small, { color: palette.destructive }]}>{t('pay.send.wrongCoin')}</Text>
              <Text style={[font(400), styles.small, { color: palette.foreground }]}>{t('pay.send.tokenNotHeld')}</Text>
            </View>
          )}
        </View>
        <View style={[styles.footer, styles.amountFooter, { paddingBottom: insets.bottom + 16 }]}>
          {/* which wallet pays, with more than one on this phone */}
          {/* not while paying a request: it was asked of this wallet */}
          {wallets.length > 1 && payingFrom && !params.request && (
            <Pressable
              onPress={() => setFromOpen(true)}
              accessibilityRole="button"
              accessibilityLabel={t('pay.send.fromLabel', { name: payingFrom.name })}
              style={({ pressed }) => [
                styles.from,
                { backgroundColor: palette.card, boxShadow: `0 0 0 1px ${palette.border}` },
                pressed && { backgroundColor: palette.secondary + '99' }
              ]}
            >
              <Text numberOfLines={1} style={[font(400), styles.fromText, { color: palette.mutedForeground }]}>
                {rich(
                  'pay.send.from',
                  { b: c => <Text style={[font(500), { color: palette.foreground }]}>{c}</Text> },
                  { name: myName ?? payingFrom.name }
                )}
              </Text>
              <Text style={[font(400), styles.small, { color: palette.mutedForeground }]}>{availableText}</Text>
              <Avatar
                bg={(payingFrom.look?.avatarBg as AvatarBg) ?? 'mint'}
                portrait={(payingFrom.look?.avatarPortrait as Portrait) ?? 'dragon'}
                uri={payingFrom.look?.avatarUri ?? undefined}
                size={40}
              />
            </Pressable>
          )}
          <GlassButton
            size="lg"
            label={!units ? t('pay.send.enterAmount') : overdrawn ? t('pay.send.notEnough') : t('pay.send.review')}
            disabled={!amountOk || checking}
            onPress={() => void review()}
          />
        </View>
        <KeyChangedSheet
          open={!!keyWarning}
          name={recipient.name}
          handle={recipient.detail}
          ownersHandle={keyWarning?.ownersHandle ?? null}
          hasContact={keyWarning?.hasContact ?? false}
          busy={keyBusy}
          onCancel={cancelKeyWarning}
          onPayOwner={() => void payOwnerAtNewHandle()}
          onUseNewKey={() => void useNewKey()}
        />
        <BottomSheet
          open={fromOpen}
          onOpenChange={setFromOpen}
          title={t('pay.send.payFrom')}
          description={t('pay.send.payFromLead')}
        >
          {wallets.map(w => (
            <Pressable
              key={w.index}
              onPress={async () => {
                setFromOpen(false)
                if (w.active) return
                setSendAll(false)
                await switchProfile(w.index)
                showToast(t('pay.send.payingFrom', { name: w.name }), { type: 'success' })
              }}
              accessibilityRole="radio"
              accessibilityState={{ selected: w.active }}
              style={({ pressed }) => [styles.choice, pressed && { backgroundColor: palette.secondary }]}
            >
              <Avatar
                bg={(w.look?.avatarBg as AvatarBg) ?? 'mint'}
                portrait={(w.look?.avatarPortrait as Portrait) ?? 'dragon'}
                uri={w.look?.avatarUri ?? undefined}
                size={40}
              />
              <Text style={[font(600), styles.body15, styles.flex, { color: palette.foreground }]}>{w.name}</Text>
              {w.active && <Check size={18} color={palette.foreground} />}
            </Pressable>
          ))}
        </BottomSheet>
        <BottomSheet open={picking} onOpenChange={setPicking} title={t('pay.send.chooseCurrency')}>
          {[null, ...mandala.assets].map(a => {
            const on = (a?.assetId ?? null) === (asset?.assetId ?? null)
            return (
              <Pressable
                key={a?.assetId ?? 'bsv'}
                onPress={() => {
                  setAsset(a)
                  setRaw('')
                  setSendAll(false)
                  setPicking(false)
                }}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                style={({ pressed }) => [styles.choice, pressed && { backgroundColor: palette.secondary }]}
              >
                <CoinMark coin={a ? { kind: 'token', ticker: a.ticker } : { kind: 'bsv' }} size={40} />
                <CoinName
                  name={a ? a.label : 'BitcoinSV'}
                  style={[font(600), styles.body15, styles.flex, { color: palette.foreground }]}
                />
                {on && <Check size={18} color={palette.foreground} />}
              </Pressable>
            )
          })}
        </BottomSheet>
      </KeyboardAvoidingView>
    )
  }

  // ── who ──
  // a handle an earlier scan left is not for a scanned link's "who"
  const scannedHandle = params.scan?.startsWith('link:') ? '' : (params.handle ?? '')
  return (
    <WhoStep
      // a handle scanned from here starts the search again, on it
      key={`${params.scan ?? ''}|${scannedHandle}`}
      initialQuery={scannedHandle}
      onPick={pick}
    />
  )
}

/** A recipient from something typed, pasted or scanned: a pay link, an address or a key. */
const NETWORK_NAME = { main: 'mainnet', test: 'testnet' } as const

function fromInput(
  text: string,
  byKey: Map<string, { name: string; cachedHandle?: string }>,
  network: string
): Recipient | null {
  const r = classifyRecipientInput(text)
  if (r.kind === 'address') {
    const ours = network === 'main' ? 'main' : 'test'
    const otherNetwork =
      r.network && r.network !== ours
        ? appT('pay.send.otherNetwork', { theirs: NETWORK_NAME[r.network], ours: NETWORK_NAME[ours] })
        : undefined
    return {
      target: { kind: 'address', address: r.address },
      name: short(r.address),
      detail: appT('pay.send.addressDetail', { address: short(r.address) }),
      otherNetwork
    }
  }
  if (r.kind === 'handle') {
    const c = byKey.get(r.identityKey.toLowerCase())
    return {
      target: { kind: 'person', identityKey: r.identityKey, messageBoxUrl: r.messageBoxUrl, name: c?.name },
      name: c?.name ?? short(r.identityKey),
      detail: c?.cachedHandle ?? appT('pay.send.identityKey', { key: short(r.identityKey) }),
      sats: r.sats,
      assetId: r.asset,
      amount: r.amount,
      note: r.note
    }
  }
  return null
}

function RecipientFace({ recipient, size }: { recipient: Recipient; size: number }) {
  const t = recipient.target
  return (
    <Face
      counterparty={
        t.kind === 'person'
          ? { kind: 'identityKey', value: t.identityKey }
          : t.kind === 'paymail'
            ? { kind: 'txid', value: t.paymail }
            : { kind: 'address', value: t.address }
      }
      size={size}
    />
  )
}

/** An amount at text size, raised as the prototype's Money (the decimals small and top-aligned). */
function SmallRaised({
  figure,
  unit,
  color,
  size = 14
}: {
  figure: string
  unit?: string
  color: string
  size?: number
}) {
  const m = figure.match(/^(.*?)(\.\d+)$/)
  return (
    <View style={styles.raisedRow}>
      <Text style={[font(400), { color, fontSize: size, lineHeight: size * 1.4, fontVariant: ['tabular-nums'] }]}>
        {m ? m[1] : figure}
      </Text>
      {!!m && (
        <Text
          style={[
            font(400),
            {
              color,
              fontSize: size * 0.55,
              lineHeight: size * 0.7,
              marginTop: size * 0.27,
              fontVariant: ['tabular-nums']
            }
          ]}
        >
          {m[2]}
        </Text>
      )}
      {!!unit && <Text style={[font(400), { color, fontSize: size, lineHeight: size * 1.4 }]}> {unit}</Text>}
    </View>
  )
}

/**
 * Who to pay: your favourites, then what you type. A key, address or pay link
 * reads straight away; anything else is matched against your contacts, then
 * the handle registry, then the identity overlay (people with a public
 * identity, by name or any attribute), as the existing app's Pay did.
 */
function WhoStep({ onPick, initialQuery = '' }: { onPick: (r: Recipient) => void; initialQuery?: string }) {
  const t = useAppT()
  const palette = usePalette()
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const contacts = useContacts()
  const { selectedNetwork, managers, adminOriginator } = useWallet()
  const registry = getHandleRegistryConfig(selectedNetwork)
  // the open network's overlay (makeIdentityClient reads the network): a new one when it changes
  const wallet = managers.permissionsManager
  const identities = useMemo(
    () => makeIdentityClient(wallet as never, adminOriginator),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the network is read inside
    [wallet, adminOriginator, selectedNetwork]
  )
  const client = useMemo(
    () =>
      registry?.domain && registry?.url
        ? createHandleRegistryClient({ pinned: { domain: registry.domain, url: registry.url } })
        : null,
    [registry?.domain, registry?.url]
  )
  const [query, setQuery] = useState(initialQuery)
  // a typed name@domain: which kind of wallet is on that domain
  const { check, retry } = usePaymailCheck(query)
  const registryOpen = check.state === 'idle' || check.state === 'peerpay'
  // An address, a pay link or a handle almost always arrives by copy and
  // paste, from a message or a page. `hasStringAsync` only asks whether there
  // is text -- it does not read it, so it costs nothing and raises no paste
  // prompt on iOS. The read happens on the tap, where the user has asked for it.
  const [canPaste, setCanPaste] = useState(false)
  useEffect(() => {
    let alive = true
    const look = () => {
      Clipboard.hasStringAsync()
        .then(has => alive && setCanPaste(has))
        .catch(() => {})
    }
    look()
    // they may have gone to copy it after opening this
    const sub = AppState.addEventListener('change', state => state === 'active' && look())
    return () => {
      alive = false
      sub.remove()
    }
  }, [])
  const [found, setFound] = useState<Array<RegistryProfile & { changedFrom?: string }>>([])
  const [searching, setSearching] = useState(false)
  const [onOverlay, setOnOverlay] = useState<DisplayableIdentity[]>([])
  const [overlaySearching, setOverlaySearching] = useState(false)
  const ring = useFocusRing(palette)

  const direct = useMemo(
    () => (query.trim() ? fromInput(query.trim(), contacts.byKey, selectedNetwork) : null),
    [query, contacts.byKey, selectedNetwork]
  )
  // an address or pay link that doesn't read: say so, rather than "no one by that name"
  const unreadableInput = useMemo(() => {
    const r = classifyRecipientInput(query.trim())
    return r.kind === 'invalid_address'
      ? ({ kind: 'address' } as const)
      : r.kind === 'invalid_link'
        ? ({ kind: 'link', message: r.message } as const)
        : null
  }, [query])
  const unreadable = unreadableInput?.kind === 'address' ? t('pay.send.badAddress') : (unreadableInput?.message ?? null)
  const q = query.trim().toLowerCase()
  const own = useOwnDomains()
  // by name, or handle in any form, with or without its @ (src/contacts/handles.ts)
  const mine = (contacts.list ?? []).filter(c => !q || matchesSearch({ name: c.name, handle: c.cachedHandle }, q))
  const shownContacts = q
    ? mine
    : mine
        .filter(c => c.favourite)
        .concat(mine.filter(c => !c.favourite))
        .slice(0, 8)

  useEffect(() => {
    const rq = direct || !registryOpen ? null : registryQuery(query, registry?.domain)
    if (!rq || !client) {
      setFound([])
      return
    }
    let live = true
    setSearching(true)
    const timer = setTimeout(() => {
      client
        .search(rq)
        .then(r => live && setFound(r.filter(p => !contacts.byKey.has(p.identityKey.toLowerCase()))))
        .catch(() => live && setFound([]))
        .finally(() => live && setSearching(false))
    }, 300)
    return () => {
      live = false
      clearTimeout(timer)
    }
  }, [query, client, registry?.domain, direct, registryOpen, contacts.byKey])

  // last, the identity overlay: free text only (two letters or more), never a key, address or link
  useEffect(() => {
    const r = classifyRecipientInput(query)
    if (r.kind !== 'search' || r.query.trim().length < 2 || !identities) {
      setOnOverlay([])
      setOverlaySearching(false)
      return
    }
    let live = true
    setOverlaySearching(true)
    const timer = setTimeout(() => {
      searchIdentities(identities, r.query)
        .then(rows => live && setOnOverlay(rows))
        // an outage is no one found: the other tiers still show
        .catch(() => live && setOnOverlay([]))
        .finally(() => live && setOverlaySearching(false))
    }, 400)
    return () => {
      live = false
      clearTimeout(timer)
    }
  }, [query, identities])
  // each person once: as your contact, else as the registry has them, else from the overlay
  const shownKeys = new Set([
    ...mine.map(c => c.identityKey.toLowerCase()),
    ...found.map(p => p.identityKey.toLowerCase())
  ])
  const overlayRows = onOverlay.filter(i => !shownKeys.has(i.identityKey.toLowerCase()))
  const looking = searching || overlaySearching

  const row = (key: string, face: React.ReactNode, title: string, sub: string, onPress: () => void) => (
    <Pressable
      key={key}
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: palette.secondary + '99' }]}
    >
      {face}
      <View style={styles.flex}>
        <Text numberOfLines={1} style={[font(500), styles.small, { color: palette.foreground }]}>
          {title}
        </Text>
        {/* a handle as handles are written ("@rosa", or with its wallet's mark) */}
        {isHandle(sub) ? (
          <Handle handle={sub} style={[font(400), styles.xs, { color: palette.mutedForeground }]} />
        ) : (
          <Text numberOfLines={1} style={[font(400), styles.xs, { color: palette.mutedForeground }]}>
            {sub}
          </Text>
        )}
      </View>
    </Pressable>
  )

  return (
    <View style={[styles.root, { backgroundColor: palette.background, paddingTop: insets.top }]}>
      <ColumnEdges />
      <View style={[styles.pad, styles.whoHead]}>
        <PageHeader
          title={t('pay.send.title')}
          action={<ViewInfo about={t('pay.send.title')} text={t('pay.send.about')} />}
        />
        {/* paying someone in front of you: their code, straight into the camera.
            Set in ink, the prototype's second call to action: dark on paper,
            pale on the night canvas, and the reverse for what's written on it.
            Pressing lets the page through, which reads the same way in both. */}
        <Pressable
          onPress={() => router.push('/pay')}
          accessibilityRole="button"
          accessibilityHint={t('pay.send.scanHint')}
          style={({ pressed }) => [styles.scanPay, { backgroundColor: pressed ? palette.ink + 'd9' : palette.ink }]}
        >
          <ScanQrCode size={16} color={palette.inkForeground} />
          <Text style={[font(600), styles.scanPayText, { color: palette.inkForeground }]}>{t('pay.scan.title')}</Text>
        </Pressable>
        <FieldBox style={[styles.search, { backgroundColor: palette.card }, ring.style]}>
          <Search size={16} color={palette.mutedForeground} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            {...ring.handlers}
            placeholder={t('pay.send.searchPlaceholder')}
            placeholderTextColor={palette.mutedForeground}
            autoCapitalize="none"
            autoCorrect={false}
            // typing a name is what this step is for, and the keyboard hides
            // none of it: Scan & pay, the art and the hint all sit above it.
            // The list below takes taps through the keyboard already
            // (keyboardShouldPersistTaps), so a contact is still one tap.
            autoFocus
            accessibilityLabel={t('pay.send.whoToPay')}
            style={[font(400), styles.searchInput, { color: palette.foreground }]}
          />
          {looking && <ActivityIndicator size="small" color={palette.mutedForeground} />}
          {!looking && canPaste && !query.trim() && (
            <Pressable
              onPress={async () => {
                const text = (await Clipboard.getStringAsync().catch(() => '')).trim()
                if (!text) return setCanPaste(false)
                haptics.tap()
                setQuery(text)
              }}
              accessibilityRole="button"
              accessibilityLabel={t('pay.send.pasteLabel')}
              hitSlop={8}
              style={({ pressed }) => [
                styles.paste,
                { backgroundColor: pressed ? palette.secondary : palette.secondary + '99' }
              ]}
            >
              <ClipboardPaste size={13} color={palette.mutedForeground} />
              <Text style={[font(600), styles.pasteText, { color: palette.mutedForeground }]}>
                {t('pay.send.paste')}
              </Text>
            </Pressable>
          )}
        </FieldBox>
      </View>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 24 }]}
      >
        {direct &&
          row(
            'direct',
            <RecipientFace recipient={direct} size={40} />,
            direct.name,
            direct.target.kind === 'address' ? (direct.otherNetwork ?? t('pay.send.payThisAddress')) : direct.detail,
            () => onPick(direct)
          )}
        {check.state === 'legacy' &&
          row(
            'paymail',
            <RecipientFace
              recipient={{
                target: { kind: 'paymail', paymail: check.paymail },
                name: check.paymail,
                detail: check.paymail
              }}
              size={40}
            />,
            check.paymail,
            'paymail',
            () =>
              onPick({
                target: { kind: 'paymail', paymail: check.paymail },
                name: check.paymail,
                detail: check.paymail
              })
          )}
        {shownContacts.length > 0 && (
          <Text style={[font(600), styles.eyebrow, { color: palette.mutedForeground }]}>
            {q ? t('pay.send.contacts') : t('pay.send.yourPeople')}
          </Text>
        )}
        {shownContacts.map(c =>
          row(
            c.identityKey,
            <Face
              counterparty={{ kind: 'identityKey', value: c.identityKey }}
              avatarUrl={c.cachedAvatarUrl}
              size={40}
            />,
            c.name,
            c.cachedHandle ?? t('pay.send.identityKey', { key: short(c.identityKey) }),
            () =>
              onPick({
                target: { kind: 'person', identityKey: c.identityKey, name: c.name },
                name: c.name,
                detail: c.cachedHandle ?? short(c.identityKey)
              })
          )
        )}
        {found.length > 0 && (
          <Text style={[font(600), styles.eyebrow, { color: palette.mutedForeground }]}>{t('pay.send.onWallet')}</Text>
        )}
        {found.map(p =>
          row(
            p.identityKey + p.paymail,
            <Face counterparty={{ kind: 'identityKey', value: p.identityKey }} size={40} />,
            p.displayName ?? p.handle,
            p.paymail,
            () =>
              onPick({
                target: { kind: 'person', identityKey: p.identityKey, name: p.displayName ?? p.handle },
                name: p.displayName ?? p.handle,
                detail: p.paymail,
                changedFrom: p.changedFrom
              })
          )
        )}
        {overlayRows.length > 0 && (
          <Text style={[font(600), styles.eyebrow, { color: palette.mutedForeground }]}>{t('pay.send.onNetwork')}</Text>
        )}
        {overlayRows.map(i => {
          const name = i.name || i.abbreviatedKey || short(i.identityKey)
          return row(
            'overlay' + i.identityKey,
            <Face
              counterparty={{ kind: 'identityKey', value: i.identityKey }}
              avatarUrl={i.avatarURL || undefined}
              size={40}
            />,
            name,
            i.badgeLabel
              ? t('pay.send.badgeKey', { badge: i.badgeLabel, key: short(i.identityKey) })
              : t('pay.send.identityKey', { key: short(i.identityKey) }),
            () =>
              onPick({
                target: { kind: 'person', identityKey: i.identityKey, name },
                name,
                detail: t('pay.send.identityKey', { key: short(i.identityKey) })
              })
          )
        })}
        {check.state === 'checking' && (
          <Text style={[font(400), styles.small, styles.center, styles.none, { color: palette.mutedForeground }]}>
            {t('pay.send.checking')}
          </Text>
        )}
        {(check.state === 'unsupported' || check.state === 'failed') && (
          <View>
            <Text style={[font(400), styles.small, styles.center, styles.none, { color: palette.mutedForeground }]}>
              {classificationCopy(
                check.state === 'failed' ? { kind: 'failed' } : { kind: 'unsupported', reason: check.reason }
              )}
            </Text>
            {check.state === 'failed' && (
              <Pressable onPress={retry} accessibilityRole="button" hitSlop={8} style={styles.chooseCurrency}>
                <Text style={[font(600), styles.chooseText, { color: palette.goldDeep }]}>{t('common.tryAgain')}</Text>
              </Pressable>
            )}
          </View>
        )}
        {registryOpen &&
          !direct &&
          !found.length &&
          !overlayRows.length &&
          !looking &&
          q.length > 0 &&
          !mine.length && (
            <Text style={[font(400), styles.small, styles.center, styles.none, { color: palette.mutedForeground }]}>
              {unreadable ?? t('pay.send.noOne')}
            </Text>
          )}
        {!q && !(contacts.list ?? []).length && (
          <Animated.View style={[styles.hint, enter({ opacity: 0, duration: 300 })]}>
            <PayArt />
            <BalancedText style={[font(400), styles.small, styles.center, { color: palette.mutedForeground }]}>
              {t('pay.send.hint')}
            </BalancedText>
          </Animated.View>
        )}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  pad: { ...column, paddingHorizontal: 16 },
  flex: { flex: 1, minWidth: 0 },
  whoHead: { gap: 16, paddingBottom: 8 },
  small: { fontSize: 14, lineHeight: 20 },
  xs: { fontSize: 12, lineHeight: 16 },
  body15: { fontSize: 15, lineHeight: 20 },
  center: { textAlign: 'center', alignSelf: 'stretch' },
  // the prototype's Input at h-12 rounded-2xl, text-base
  scanPay: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 999,
    paddingVertical: 12
  },
  scanPayText: { flexShrink: 1, textAlign: 'center', fontSize: 14, lineHeight: 20 },
  search: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: radii['2xl'],
    paddingHorizontal: 14
  },
  paste: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5
  },
  worth: { fontSize: 15, lineHeight: 22, marginTop: 2 },
  quick: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 14 },
  quickChip: { minWidth: 58, alignItems: 'center', borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  quickText: { fontSize: 14, lineHeight: 20 },
  pasteText: { flexShrink: 1, fontSize: 12, lineHeight: 16 },
  searchInput: { flex: 1, fontSize: 16, padding: 0 },
  list: { ...column, paddingHorizontal: 8 },
  eyebrow: { paddingTop: 12, paddingBottom: 6, paddingLeft: 12, fontSize: 11, lineHeight: 16, letterSpacing: 1.6 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10
  },
  none: { paddingVertical: 24 },
  hint: { alignItems: 'center', gap: 20, paddingHorizontal: 24, paddingVertical: 32 },
  amountArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 24
  },
  amountRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  // underlined: it fills the field with everything, less the network's fee
  available: {
    fontSize: 16,
    lineHeight: 24,
    alignSelf: 'stretch',
    textAlign: 'center',
    textDecorationLine: 'underline'
  },
  chooseCurrency: { paddingTop: 12 },
  chooseText: { fontSize: 16, lineHeight: 24, paddingVertical: 4 },
  // "From: name — balance — avatar" (h-14 rounded-full bg-card pl-5 pr-2 ring-1)
  from: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 999,
    paddingLeft: 20,
    paddingRight: 8
  },
  fromText: { flex: 1, minWidth: 0, fontSize: 15, lineHeight: 20 },
  choice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 16,
    paddingHorizontal: 8,
    paddingVertical: 10
  },
  footer: { ...column, gap: 8, paddingHorizontal: 16, paddingTop: 12 },
  amountFooter: { gap: 12 },
  confirm: { ...column, gap: 20, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 16 },
  fromTo: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  party: { flex: 1, minWidth: 0, alignItems: 'center', gap: 6 },
  face72: { width: 72, height: 72 },
  arrow: { marginTop: 24 },
  lands: { flexDirection: 'row', alignItems: 'center', gap: 4, marginVertical: 4 },
  raisedRow: { flexDirection: 'row', alignItems: 'flex-start' },
  confirmAmount: { alignItems: 'center', gap: 4 },
  everything: { fontSize: 48, lineHeight: 56, letterSpacing: -1.2, alignSelf: 'stretch', textAlign: 'center' },
  paidFrom: { paddingTop: 4 },
  // h-14 rounded-full bg-card pl-5 pr-2 ring-1 ring-border
  description: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 999,
    paddingLeft: 20,
    paddingRight: 8
  },
  descriptionInput: { flex: 1, fontSize: 15, padding: 0 },
  details: { gap: 12, paddingHorizontal: 4 },
  detailRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 16 },
  detailLabel: { flexShrink: 1 },
  detailValue: { flexShrink: 1, textAlign: 'right' },
  // at large text a label and its value stack: side by side they would each get half a line
  detailRowLarge: { flexDirection: 'column', alignItems: 'flex-start', gap: 2 },
  detailValueLarge: { textAlign: 'left' },
  failure: { alignSelf: 'stretch', gap: 2, borderRadius: 16, padding: 14 },
  doneBody: { ...column, gap: 16, paddingHorizontal: 16 },
  done: { alignItems: 'center', gap: 8, paddingVertical: 16 },
  doneBadge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center'
  },
  doneAmount: { paddingTop: 8 },
  doneNote: { gap: 4 },
  backText: { alignItems: 'center' },
  doneButtons: { gap: 8, paddingTop: 8, ...column }
})
