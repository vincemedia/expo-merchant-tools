// Get paid (the prototype's app/(wallet)/receive/page.tsx), on the shared
// core: a real QR of this wallet's pay link (peerPayLinkFor: the identity
// key, an optional amount, the message box to deliver to), in BitcoinSV or
// a stablecoin you hold. Payments are credited by the core's inbox task;
// while this screen is open it's asked to look every few seconds, so a
// payment shows up (the core's "payment arrived" toast) within moments.
//
// Two steps, as the existing app's request hub: the amount first (blank is
// "any amount"), with its coin and note, then how — Share payment code or
// link, Nearby, or a legacy address. Only the chosen method’s code is
// shown, so the screen never holds three ways to pay at once. Back returns to
// the amount.
//
// Nearby is the core's NearbyFlow as payee, embedded in the code's slot: a
// pairing code that takes the payment phone to phone over AWDL, BLE or the QR
// fountain, no internet needed (the note stays with the link; a nearby
// session has no field for it). Remote is the pay link: its QR, copy, and
// "Send" to contacts in their own wallet (src/requests). The address is
// today's plain BSV address (src/receive/AddressSheet).
//
// Not here, unlike the prototype: the bitcoinsv.com request link and public
// /@handle page (no server for them yet). The link shared is the pay link
// itself.
import React, { useCallback, useEffect, useMemo, useState, type ComponentType } from 'react'
import { BackHandler, Modal, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native'
import { TextInput } from '../src/ui/TextInput'
import { FieldBox } from '../src/ui/FieldBox'
import { NearbyExplainer } from '../src/pay/NearbyExplainer'
import { RadioHelpSheet } from '../src/pay/RadioHelpSheet'
import { useFocusEffect } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import * as Clipboard from 'expo-clipboard'
import { useTranslation } from 'react-i18next'
import { Check, ChevronRight, Copy, Ellipsis, Info, Link2, Pencil, Radio, Send, Tag } from 'lucide-react-native'
import {
  NO_MESSAGE_BOX,
  TaskCreditInbox,
  peerPayLinkFor,
  useDirectPay,
  useWallet,
  wocConfigFor
} from '@bsv/expo-wallet-toolbox'
import {
  NearbyFlow,
  formatTokenAmountWithUnit,
  parseTokenAmount,
  useMandala,
  useMessageBoxConfig,
  useOnline
} from '@bsv/expo-wallet-toolbox/ui'
import { nearbyAdvisory } from '@bsv/expo-wallet-toolbox/core/localpay/nearbyAdvisory'
import type { RadioKind } from '@bsv/expo-wallet-toolbox'
import { showToast } from '../src/ui/Toast'
import type { TokenAssetInfo } from '@bsv/expo-wallet-toolbox/core/mandala/runtime'
import { DISPLAY_NAME_KV_KEY, HANDLE_KV_KEY } from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/profileKeys'
import { font, useLargeText, usePalette } from '../src/theme'
import { column, useRoomy } from '../src/ui/layout'
import { ColumnEdges } from '../src/ui/ColumnEdges'
import { appT } from '../src/i18n'
import { BottomSheet, afterSheetCloses } from '../src/ui/BottomSheet'
import { CoinMark } from '../src/ui/CoinMark'
import { HeaderButton, PageHeader } from '../src/ui/PageHeader'
import { ViewInfo } from '../src/ui/ViewInfo'
import { PayQr } from '../src/ui/PayQr'
import { useOwnDomains } from '../src/ui/Handle'
import { handleLabel } from '../src/contacts/handles'
import { PressScale } from '../src/ui/PressScale'
import { useFocusRing } from '../src/ui/focusRing'
import { AmountInput } from '../src/pay/AmountInput'
import { CoinButton } from '../src/pay/CoinButton'
import { cleanAmount } from '../src/pay/amount'
import { formatMoney } from '../src/ui/Money'
import { BalancedText } from '../src/ui/BalancedText'
import { CoinName } from '../src/ui/CoinName'
import { NotifyPrompt } from '../src/notify/NotifyPrompt'
import { AddressReceive } from '../src/receive/AddressSheet'
import { LiveStatus } from '../src/receive/LiveStatus'
import { NearbyFailedScreen, NearbyReceivedScreen } from '../src/pay/NearbyPayScreens'
import { StickerSheet } from '../src/print/StickerSheet'
import { toWebLink } from '../src/links/webLinks'
import { LINK_DOMAIN } from '../src/links/linkDomain'
import { ShareRequestSheet } from '../src/requests/ShareRequestSheet'
import { useRequests } from '../src/requests/useRequests'
import { useDisplayCurrency } from '../src/state/displayCurrency'
import { useAmountUnit } from '../src/state/amountUnit'
import { canTypeMoney, convertFigure, satsFromMoney } from '../src/pay/fiatEntry'

const SATS_PER_BSV = 100_000_000
type Method = 'nearby' | 'remote' | 'address'
// keys: read where the title is shown, not when the file loads
const METHOD_TITLES: Record<Method, string> = {
  nearby: 'pay.receive.nearby',
  remote: 'pay.receive.remoteTitle',
  address: 'receive.legacy.label'
}
/** How often to ask the inbox task to look while this screen is open (HandleReceive's poll). */
const LOOK_MS = 5000

export default function Receive() {
  const large = useLargeText()
  const palette = usePalette()
  const insets = useSafeAreaInsets()
  const { t } = useTranslation()
  const { managers, adminOriginator, storage, switchingProfile, selectedNetwork } = useWallet()
  const { messageBoxUrl } = useMessageBoxConfig(t, selectedNetwork)
  const mandala = useMandala()
  const { fromSats: fiatOf, dollarsOf, currency: displayCurrency } = useDisplayCurrency()
  // BSV or money in the amount field, as on Pay (src/state/amountUnit.ts)
  const unitPref = useAmountUnit()

  const [identityKey, setIdentityKey] = useState('')
  const [handle, setHandle] = useState<string | null>(null)
  const [name, setName] = useState<string | null>(null)
  const [asset, setAsset] = useState<TokenAssetInfo | null>(null)
  const [amount, setAmount] = useState('')
  // what it's for: travels in the code and link, and starts the payer's note
  const [note, setNote] = useState('')
  // a BitcoinSV Accepted Here sticker, for a label printer
  const [stickerOpen, setStickerOpen] = useState(false)
  // the overflow menu: the sticker
  const [menu, setMenu] = useState(false)
  const [picking, setPicking] = useState(false)
  const [sharing, setSharing] = useState(false)
  const requests = useRequests()
  const online = useOnline()
  // how, once the amount is set; null is the first step
  const [method, setMethod] = useState<Method | null>(null)
  // bumped to mint a fresh nearby code (the flow mints once per mount)
  const [nearbyEpoch, setNearbyEpoch] = useState(0)
  // a payment in hand: the nearby view holds still, Back included
  const [nearbyBusy, setNearbyBusy] = useState(false)
  // which radio the payee asked about, from the (i) on the core's notice
  const [radioHelp, setRadioHelp] = useState<RadioKind | null>(null)
  // what a legacy address costs, and why it is still here (the (i) under the two ways)
  const [addressHelp, setAddressHelp] = useState(false)
  // the one-time heads-up before the OS's Local Network / Bluetooth prompts;
  // null until read, so a returning user never sees it flash
  const [advisorySeen, setAdvisorySeen] = useState<boolean | null>(null)
  const [advising, setAdvising] = useState(false)
  useEffect(() => {
    let alive = true
    void nearbyAdvisory.get().then(seen => alive && setAdvisorySeen(seen))
    return () => {
      alive = false
    }
  }, [])
  // the note field shows its ring only while you're in it
  const noteRing = useFocusRing(palette, '0 0 0 1px transparent')

  const wallet = managers.permissionsManager
  useEffect(() => {
    let alive = true
    if (switchingProfile) return
    wallet
      ?.getPublicKey({ identityKey: true }, adminOriginator)
      .then(r => alive && setIdentityKey(r.publicKey))
      .catch(() => {})
    storage
      ?.getKeyValue(HANDLE_KV_KEY)
      .then(v => alive && setHandle(v ?? null))
      .catch(() => {})
    storage
      ?.getKeyValue(DISPLAY_NAME_KV_KEY)
      .then(v => alive && setName(v ?? null))
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [wallet, adminOriginator, storage, switchingProfile])

  // while you're here, payments are looked for every few seconds
  useFocusEffect(
    useCallback(() => {
      TaskCreditInbox.requestNow()
      const timer = setInterval(() => TaskCreditInbox.requestNow(), LOOK_MS)
      return () => clearInterval(timer)
    }, [])
  )
  // and live payments are taken only while you're here, in BSV (a stablecoin
  // always comes by message box): the rest of the time this phone answers no
  // one, so nobody learns its address or that the app is open
  const { openReceiveScreen } = useDirectPay()
  const liveReceive = !asset
  useFocusEffect(useCallback(() => (liveReceive ? openReceiveScreen() : undefined), [liveReceive, openReceiveScreen]))

  // One BSV's worth in the display currency: the whole rate, inverted
  // (src/pay/fiatEntry.ts). The amount can be asked for in money instead,
  // which the coin's mark switches -- for BSV only, as on Pay.
  const perBsv = fiatOf(SATS_PER_BSV)
  const moneyOk = !asset && canTypeMoney(perBsv, displayCurrency.code)
  const inFiat = moneyOk && unitPref.fiat
  const typedDecimals = inFiat ? displayCurrency.decimals : asset ? asset.decimals : 8
  const switchUnit = () => {
    if (!moneyOk || perBsv == null) return
    setAmount(convertFigure(amount, { toMoney: !inFiat, perBsv, decimals: displayCurrency.decimals }))
    unitPref.toggle()
  }

  // the amount, in satoshis or the token's base units; none is an open
  // request. Money typed above is converted here: what travels in the code
  // and the link is always satoshis.
  const units = useMemo(() => {
    if (asset) return parseTokenAmount(amount, asset.decimals) ?? undefined
    const n = parseFloat(amount)
    if (inFiat) return satsFromMoney(n, perBsv as number) || undefined
    return Number.isFinite(n) && n > 0 ? Math.round(n * SATS_PER_BSV) : undefined
  }, [amount, asset, inFiat, perBsv])
  const requested = units !== undefined && units > 0 ? units : undefined
  const requestedSats = typeof requested === 'number' ? requested : undefined
  const requestedUnits = typeof requested === 'bigint' ? requested : undefined

  const box = messageBoxUrl && messageBoxUrl !== NO_MESSAGE_BOX ? messageBoxUrl : undefined
  const link = identityKey
    ? asset
      ? peerPayLinkFor(identityKey, undefined, box, { assetId: asset.assetId, units: requestedUnits }, note)
      : peerPayLinkFor(identityKey, requestedSats, box, undefined, note)
    : ''
  const refusal = asset && identityKey && mandala.runtime ? mandala.runtime.recipientRefusal(identityKey) : null

  const coin = asset ? ({ kind: 'token', ticker: asset.ticker } as const) : ({ kind: 'bsv' } as const)
  // kept apart, so the name can be written as a name (src/ui/CoinName.tsx)
  // and the ticker follows it; together they are what it's called out loud
  const coinLabel = asset?.label ?? 'BitcoinSV'
  const coinTicker = asset?.ticker ?? 'BSV'
  const coinName = `${coinLabel} (${coinTicker})`
  const requestedText =
    requestedUnits !== undefined && asset
      ? formatTokenAmountWithUnit(requestedUnits, asset)
      : requestedSats !== undefined
        ? `${(requestedSats / SATS_PER_BSV).toFixed(8).replace(/\.?0+$/, '')} BSV`
        : null
  // what it's worth in money you know: the display currency, or US dollars
  // when that's BitcoinSV itself (never the BSV figure again; none on testnet)
  const worth =
    requestedSats === undefined
      ? null
      : displayCurrency.code === 'BSV'
        ? dollarsOf(requestedSats)
        : fiatOf(requestedSats)
  const fiat = worth == null ? null : formatMoney(worth, displayCurrency.code === 'BSV' ? 'dollars' : 'usd')

  // written as handles are: "@rosa", without this wallet's own domain (what's
  // copied is the handle in full, which any wallet can pay)
  const own = useOwnDomains()
  const handleShown = handle ? handleLabel(handle, own) : null
  const copyHandle = async () => {
    const text = handle ?? link
    if (!text) return
    await Clipboard.setStringAsync(text)
    showToast(handle ? appT('pay.receive.handleCopied', { handle: handleShown }) : appT('pay.receive.payLinkCopied'), {
      type: 'success'
    })
  }
  // once BSVA hosts the domain: the website link, which opens the app or the site
  const shared = toWebLink(link, LINK_DOMAIN)
  // what the pill shows: the key, shortened, without the message box host and
  // the rest of the query (copying and sharing still give the whole link)
  const shownLink =
    identityKey && shared.startsWith('peerpay:')
      ? `peerpay:${identityKey.slice(0, 8)}…${identityKey.slice(-6)}`
      : shared
  const copyLink = async () => {
    if (!link) return
    await Clipboard.setStringAsync(shared)
    // the link itself, so it's plain what was copied
    showToast(appT('pay.receive.linkCopied'), { type: 'success', description: shared })
  }
  const share = () => {
    if (!link) return
    // dismissing the share sheet rejects on some platforms
    void Share.share({ message: shared }).catch(() => {})
  }
  // the amount, changed without leaving the code: the link and its QR are both
  // derived from `amount`, so they follow as it is typed
  const [editingAmount, setEditingAmount] = useState(false)
  // only where an amount can be carried, and never mid-session on nearby
  const amountEditable = method === 'remote'
  useEffect(() => setEditingAmount(false), [method])

  const pick = (next: Method) => {
    if (next === 'nearby' && !advisorySeen) {
      // the heads-up first; null (not read yet) waits for it too
      if (advisorySeen === false) setAdvising(true)
      return
    }
    setMethod(next)
  }
  // back to the amount, unless a nearby payment is being taken
  const leave = useCallback(() => {
    if (nearbyBusy) return
    setMethod(null)
  }, [nearbyBusy])
  useFocusEffect(
    useCallback(() => {
      if (!method) return
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        leave()
        return true
      })
      return () => sub.remove()
    }, [method, leave])
  )
  // the amount can't change once a method is open, so this holds for its mount
  const nearbyInitial = useMemo(
    () => ({
      ...(asset
        ? {
            units: requestedUnits,
            asset: {
              id: asset.assetId,
              label: asset.label,
              ticker: asset.ticker,
              decimals: asset.decimals
            }
          }
        : { sats: requestedSats })
    }),
    [requestedSats, requestedUnits, asset]
  )
  // a network with no WhatsOnChain (scaletest) has no address rail
  const hasAddressRail = !!wocConfigFor(selectedNetwork)
  // the icon is Lucide's or one of the app's own (src/ui/icons.tsx): both take a size and a colour
  const methods: {
    key: Method
    label: string
    hint: string
    icon: ComponentType<{ size: number; color: string }>
    disabled: boolean
  }[] = [
    {
      key: 'remote',
      label: appT('pay.receive.remote'),
      // the title already says a code and a link, so the line says the thing
      // it doesn't: this one stands. Nearby is a session for one payment
      // between two phones; this is yours, and keeps working.
      hint: online ? appT('pay.receive.remoteHint') : appT('pay.receive.remoteOffline'),
      icon: Link2,
      disabled: !online || !identityKey
    },
    // the shape of it in one line; which radio, and what they do, is said in
    // full once this one is chosen
    {
      key: 'nearby',
      label: appT('pay.receive.nearby'),
      hint: appT('pay.receive.nearbyHint'),
      icon: Radio,
      disabled: !identityKey || !!refusal
    }
  ]
  /**
   * Why a legacy address can't be used right now, or null when it can.
   *
   * Being offline is not one of the reasons: the address is derived from this
   * wallet's own key (the core's getFixedPaymentAddress is getPublicKey then
   * toAddress — no request), so it can be shown, read out and copied
   * with no signal at all. What needs the internet is seeing what landed on
   * it, and that is the sweep, which catches up by itself.
   */
  const addressOff = asset
    ? appT('receive.legacy.offToken', { ticker: asset.ticker })
    : !hasAddressRail
      ? appT('receive.legacy.offNetwork')
      : null
  const ticker = asset?.ticker
  /**
   * How big the code is drawn.
   *
   * On a phone this is a code held up to another phone a foot away. On a
   * tablet it is very often a code on a counter being scanned from the other
   * side of it — propped up, at arm's length, by someone holding their own
   * phone. 204pt there is a stamp. The glass has the room, so the code takes
   * it: this is the one place where a bigger screen is not a layout problem
   * to solve but the thing that makes the screen useful.
   *
   * Only the code grows. The column does not: 320pt of code sits in a 352pt
   * card, which the 560pt reading column holds with room to spare, and a
   * wider column here bought nothing but detail rows stretched further
   * apart than on any other screen — Receive reading as the odd one out
   * rather than as the considered exception.
   */
  const roomy = useRoomy()
  const codeSize = roomy ? 320 : 204
  // the pairing code in the link's and address's style: the white card, the coin's mark in the middle
  // (Q, not H: a session, a stablecoin's most of all, is long text, and H would pack it tighter)
  const nearbyEmbed = useMemo(
    () => ({
      qrSize: codeSize,
      onBusy: setNearbyBusy,
      renderQr: (value: string) => (
        <PayQr
          value={value}
          size={codeSize}
          level="Q"
          center={<CoinMark coin={ticker ? { kind: 'token', ticker } : { kind: 'bsv' }} size={40} />}
        />
      )
    }),
    [ticker, codeSize]
  )

  // an address can't carry an amount, so there it's said rather than asked
  const summary = requestedText
    ? method === 'address'
      ? appT('pay.receive.tellAmount', { amount: requestedText })
      : appT('pay.receive.requesting', { amount: requestedText })
    : appT('pay.receive.anyAmount')

  return (
    <View style={[styles.root, { backgroundColor: palette.background, paddingTop: insets.top }]}>
      <ColumnEdges />
      <View style={styles.pad}>
        <PageHeader
          title={method ? appT(METHOD_TITLES[method]) : appT('pay.receive.title')}
          onBack={method ? leave : undefined}
          action={
            <View style={styles.headerActions}>
              <ViewInfo about={appT('pay.receive.title')} text={appT('pay.receive.about')} />
              {/* more ways to get paid, as the payment detail's menu */}
              {!method && !asset && (
                <HeaderButton onPress={() => setMenu(true)} accessibilityLabel={appT('pay.receive.more')}>
                  <Ellipsis size={18} color={palette.foreground} />
                </HeaderButton>
              )}
            </View>
          }
        />
      </View>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}
      >
        {method === null ? (
          <>
            {/* the amount: the number, then the coin's own mark, which opens the currency chooser */}
            <View style={styles.amountBlock}>
              <View style={styles.amountRow}>
                {/* the amount is what this screen is for, so the keypad is up
                    and waiting; leaving it at 0 still works, the rows below
                    take taps straight through (keyboardShouldPersistTaps) */}
                <AmountInput
                  value={amount}
                  onChange={v => setAmount(cleanAmount(v, typedDecimals))}
                  size={48}
                  accessibilityLabel={appT('pay.receive.amountOptional', {
                    unit: inFiat ? displayCurrency.code : (asset?.ticker ?? 'BSV')
                  })}
                  autoFocus
                />
                {/* the unit the figure is written in: tap it to switch */}
                <CoinButton
                  coin={inFiat ? { kind: 'money', symbol: displayCurrency.symbol, code: displayCurrency.code } : coin}
                  size={40}
                  badge={moneyOk}
                  badgeIcon="swap"
                  onPress={switchUnit}
                  accessibilityLabel={
                    moneyOk
                      ? appT('pay.amount.switchTo', { unit: inFiat ? 'BSV' : displayCurrency.code })
                      : appT('pay.amount.currency', { unit: asset?.ticker ?? 'BSV' })
                  }
                  testID="receive-unit"
                />
              </View>
              {/* the same amount the other way round: money under bitcoin, bitcoin under money */}
              {inFiat
                ? requestedText && (
                    <Text
                      style={[
                        font(400),
                        styles.small,
                        { color: palette.mutedForeground, fontVariant: ['tabular-nums'] }
                      ]}
                    >
                      ≈ {requestedText}
                    </Text>
                  )
                : fiat && (
                    <Text
                      style={[
                        font(400),
                        styles.small,
                        { color: palette.mutedForeground, fontVariant: ['tabular-nums'] }
                      ]}
                    >
                      ≈ {fiat}
                    </Text>
                  )}
              {/* the mark switches the unit now, so the coin is chosen here */}
              {mandala.assets.length > 0 && (
                <Pressable onPress={() => setPicking(true)} accessibilityRole="button" hitSlop={8}>
                  <Text style={[font(600), styles.small, { color: palette.goldDeep }]}>
                    {appT('pay.receive.chooseCurrency')}
                  </Text>
                </Pressable>
              )}
              {/* what it's for: in the link, and on their side */}
              <FieldBox style={[styles.noteWrap, noteRing.style]}>
                <TextInput
                  value={note}
                  onChangeText={setNote}
                  {...noteRing.handlers}
                  placeholder={appT('pay.receive.notePlaceholder')}
                  placeholderTextColor={palette.mutedForeground + 'b3'}
                  accessibilityLabel={appT('pay.receive.note')}
                  maxLength={120}
                  returnKeyType="done"
                  style={[font(400), styles.note, { color: palette.foreground }]}
                />
              </FieldBox>
              {/* only while there's nothing to ask for: once an amount is in,
                  it can be changed here or from the code itself */}
              {!requested && (
                <Text style={[font(400), styles.xs, { color: palette.mutedForeground }]}>
                  {appT('pay.receive.atZero')}
                </Text>
              )}
            </View>

            {/* how: only the chosen one's code is shown next. No heading over
                them -- three labelled rows say what they are. */}
            <View>
              <View style={styles.methods}>
                {methods.map(m => (
                  <Pressable
                    key={m.key}
                    onPress={() => pick(m.key)}
                    disabled={m.disabled}
                    accessibilityRole="button"
                    accessibilityLabel={m.label}
                    accessibilityHint={m.hint}
                    accessibilityState={{ disabled: m.disabled }}
                    style={({ pressed }) => [
                      styles.methodRow,
                      { backgroundColor: pressed ? palette.accent : palette.secondary, opacity: m.disabled ? 0.45 : 1 }
                    ]}
                  >
                    <View style={[styles.methodIcon, { backgroundColor: palette.background }]}>
                      <m.icon size={18} color={palette.foreground} />
                    </View>
                    <View style={styles.flex}>
                      <Text style={[font(600), styles.body15, { color: palette.foreground }]}>{m.label}</Text>
                      <Text style={[font(400), styles.xs, { color: palette.mutedForeground }]}>{m.hint}</Text>
                    </View>
                    <ChevronRight size={18} color={palette.mutedForeground} />
                  </Pressable>
                ))}
              </View>
              {/* The third way, set below the two rather than beside them. An
                  address still works and for an old wallet or an exchange it
                  is the only thing that does, but it is the one with costs —
                  so it is a line of text, not a row, and the (i) is where
                  the costs are said. Dimmed rather than hidden when it can't
                  be used: the sheet is then the only place the reason lives,
                  and a link that vanishes explains nothing. */}
              <View style={styles.legacy}>
                <Pressable
                  onPress={() => pick('address')}
                  disabled={!!addressOff}
                  accessibilityRole="button"
                  accessibilityLabel={appT('receive.legacy.label')}
                  accessibilityState={{ disabled: !!addressOff }}
                  style={({ pressed }) => [
                    styles.legacyLink,
                    addressOff ? styles.legacyOff : pressed && styles.pressedValue
                  ]}
                >
                  {/* the underline is on the text, not the row: the (i) is a
                      sibling Pressable, so nothing is drawn under it */}
                  <Text style={[font(600), styles.small, styles.legacyUnderline, { color: palette.mutedForeground }]}>
                    {appT('receive.legacy.label')}
                  </Text>
                </Pressable>
                {/* stays lit when the link is dim: it is what says why */}
                <Pressable
                  onPress={() => setAddressHelp(true)}
                  accessibilityRole="button"
                  accessibilityLabel={appT('receive.legacy.helpLabel')}
                  style={({ pressed }) => [styles.legacyInfo, pressed && styles.pressedValue]}
                >
                  <Info size={15} color={palette.mutedForeground} />
                </Pressable>
              </View>
              {refusal && (
                <BalancedText
                  style={[
                    font(400),
                    styles.xs,
                    styles.center,
                    styles.wide,
                    { color: palette.mutedForeground, marginTop: 10 }
                  ]}
                >
                  {appT('pay.receive.cantReceive', { ticker: asset?.ticker, why: refusal })}
                </BalancedText>
              )}
            </View>

            {/* your details */}
            <View>
              <Text style={[font(600), styles.eyebrow, { color: palette.mutedForeground }]}>
                {appT('pay.receive.details')}
              </Text>
              <View style={styles.details}>
                {(
                  [
                    { l: appT('pay.receive.detailName'), v: name ?? '—' },
                    // the handle is the thing worth taking away from here, so it
                    // carries the copy; nothing to copy before one is claimed
                    {
                      l: appT('pay.receive.detailHandle'),
                      v: handleShown ?? appT('pay.receive.notClaimed'),
                      copy: handle ? copyHandle : undefined
                    },
                    {
                      l: appT('pay.receive.detailCurrency'),
                      v: coinName,
                      node: (
                        <View accessible accessibilityLabel={coinName} style={styles.detailCoin}>
                          <CoinName name={coinLabel} style={[font(500), styles.small, { color: palette.foreground }]} />
                          <Text style={[font(500), styles.small, { color: palette.foreground }]}>({coinTicker})</Text>
                        </View>
                      )
                    }
                  ] as { l: string; v: string; copy?: () => void; node?: React.ReactNode }[]
                ).map(r => (
                  <View key={r.l} style={[styles.detail, large && styles.detailLarge]}>
                    <Text style={[font(400), styles.small, styles.detailLabel, { color: palette.mutedForeground }]}>{r.l}</Text>
                    {r.copy ? (
                      <Pressable
                        onPress={r.copy}
                        hitSlop={8}
                        accessibilityRole="button"
                        accessibilityLabel={appT('pay.receive.copyHandle', { handle: r.v })}
                        style={({ pressed }) => [styles.detailCopy, pressed && styles.pressedValue]}
                      >
                        <Text
                          numberOfLines={1}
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
                        <Copy size={13} color={palette.mutedForeground} />
                      </Pressable>
                    ) : (
                      (r.node ?? (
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
                      ))
                    )}
                  </View>
                ))}
              </View>
            </View>
          </>
        ) : (
          <View style={styles.top}>
            {/* what this code asks for. Where the amount can still change it is
                a button, not a statement: a pill, as the link and the address
                are, rather than the green that read as a result */}
            {amountEditable && editingAmount ? (
              <View style={styles.amountEdit}>
                <AmountInput
                  value={amount}
                  onChange={v => setAmount(cleanAmount(v, typedDecimals))}
                  size={30}
                  autoFocus
                  accessibilityLabel={appT('pay.receive.amountIn', {
                    unit: inFiat ? displayCurrency.code : (asset?.ticker ?? 'BSV')
                  })}
                />
                <Text style={[font(600), styles.small, { color: palette.mutedForeground }]}>
                  {inFiat ? displayCurrency.code : (asset?.ticker ?? 'BSV')}
                </Text>
                <Pressable
                  onPress={() => setEditingAmount(false)}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel={appT('pay.receive.doneAmount')}
                  style={({ pressed }) => [
                    styles.amountDone,
                    { backgroundColor: pressed ? palette.accent : palette.secondary }
                  ]}
                >
                  <Check size={13} color={palette.foreground} />
                  <Text style={[font(600), styles.xs, { color: palette.foreground }]}>{appT('common.done')}</Text>
                </Pressable>
              </View>
            ) : amountEditable ? (
              <Pressable
                onPress={() => setEditingAmount(true)}
                hitSlop={6}
                accessibilityRole="button"
                accessibilityLabel={appT('pay.receive.changeAmount', { summary })}
                style={({ pressed }) => [
                  styles.summaryPill,
                  { backgroundColor: pressed ? palette.accent : palette.secondary }
                ]}
              >
                <Text style={[font(600), styles.small, styles.shrink, { color: palette.foreground }]}>{summary}</Text>
                <Pencil size={13} color={palette.mutedForeground} />
              </Pressable>
            ) : (
              <BalancedText
                style={[font(600), styles.small, styles.center, styles.wide, { color: palette.mutedForeground }]}
              >
                {summary}
              </BalancedText>
            )}
            {/* the note rides below, so the amount's button stays the amount's */}
            {method !== 'nearby' && !!note.trim() && (
              <BalancedText
                style={[font(400), styles.xs, styles.center, styles.wide, { color: palette.mutedForeground }]}
              >
                {note.trim()}
              </BalancedText>
            )}

            {method === 'nearby' && (
              <>
                {/* what the code below is for, above it: the flow ends in
                    "Scan the payer's code", which is the only thing on this
                    step there is to do, so nothing is allowed to sit under it */}
                <BalancedText
                  style={[
                    font(400),
                    styles.shareOtherText,
                    styles.center,
                    styles.wide,
                    { color: palette.mutedForeground }
                  ]}
                >
                  {appT('receive.nearbyHint')}
                </BalancedText>
                <NearbyFlow
                  key={nearbyEpoch}
                  role="payee"
                  embedded={nearbyEmbed}
                  renderReceived={r => <NearbyReceivedScreen r={r} />}
                  // embedded, so a dead end is this screen's to present: full
                  // screen over the code, as the paid moment is
                  renderFailed={f => (
                    <Modal visible animationType="fade" statusBarTranslucent onRequestClose={f.cancel}>
                      <NearbyFailedScreen f={f} />
                    </Modal>
                  )}
                  initialRequest={nearbyInitial}
                  onExit={() => setNearbyEpoch(n => n + 1)}
                  dismissTo="/"
                  // the notice when a radio gives up has to stay one line
                  // under the code; the reason why is a sheet of ours
                  explainRadio={{ label: appT('radio.helpLabel'), onPress: setRadioHelp }}
                />
              </>
            )}

            {method === 'remote' && (
              <>
                {/* tapping the code copies the handle too */}
                <PressScale
                  scale={0.98}
                  onPress={copyHandle}
                  accessibilityRole="button"
                  accessibilityLabel={
                    handle ? appT('pay.receive.qrCopyHandle', { handle: handleShown }) : appT('pay.receive.qrCopyLink')
                  }
                >
                  {link ? (
                    <PayQr value={link} size={codeSize - 8} center={<CoinMark coin={coin} size={40} />} />
                  ) : (
                    <View style={{ width: codeSize + 32, height: codeSize + 32 }} />
                  )}
                </PressScale>
                <View style={styles.linkBlock}>
                  {/* a link for this request: who, which currency, how much, what for */}
                  <Text style={[font(600), styles.xs, styles.linkLabel, { color: palette.mutedForeground }]}>
                    {requested ? appT('pay.receive.linkOne') : appT('pay.receive.linkAny')}
                  </Text>
                  <View style={styles.linkRow}>
                    {/* tap copies; a long press hands it to the share sheet */}
                    <Pressable
                      onPress={copyLink}
                      onLongPress={share}
                      accessibilityRole="button"
                      accessibilityLabel={appT('pay.receive.copyLink')}
                      accessibilityHint={appT('pay.receive.copyLinkHint')}
                      style={({ pressed }) => [
                        styles.linkPill,
                        { backgroundColor: pressed ? palette.accent : palette.secondary }
                      ]}
                    >
                      <Text
                        numberOfLines={1}
                        ellipsizeMode="middle"
                        style={[font(400), styles.linkText, { color: palette.mutedForeground }]}
                      >
                        {shownLink || '…'}
                      </Text>
                      <Copy size={14} color={palette.mutedForeground} />
                    </Pressable>
                    {/* or straight to people in the app */}
                    <PressScale
                      scale={0.95}
                      onPress={() => (requests.ready && link && !refusal ? setSharing(true) : share())}
                      accessibilityRole="button"
                      accessibilityLabel={requested ? appT('pay.receive.sendRequest') : appT('pay.receive.sendLink')}
                      style={[styles.send, { backgroundColor: palette.ink }]}
                    >
                      <Send size={14} color={palette.inkForeground} />
                      <Text style={[font(600), styles.small, styles.shrink, { color: palette.inkForeground }]}>
                        {appT('pay.receive.send')}
                      </Text>
                    </PressScale>
                  </View>
                  {/* any other app: the phone's share sheet */}
                  <Pressable onPress={share} accessibilityRole="button" hitSlop={8} style={styles.shareOther}>
                    <Text style={[font(400), styles.shareOtherText, { color: palette.mutedForeground }]}>
                      {appT('pay.receive.shareOther')}
                    </Text>
                  </Pressable>
                </View>
                {/* paid live, straight to this phone, while this screen is open (BSV only) */}
                {!asset && <LiveStatus />}
                {/* who can pay it is on the row that led here ("Anyone can pay
                    it, any time"); this is left to say what that costs them */}
                <Text style={[font(400), styles.xs, styles.center, styles.foot, { color: palette.mutedForeground }]}>
                  {appT('pay.receive.foot')}
                </Text>
              </>
            )}

            {method === 'address' && <AddressReceive active />}
          </View>
        )}
      </ScrollView>

      <BottomSheet open={picking} onOpenChange={setPicking} title={appT('pay.receive.chooseCurrency')}>
        {[null, ...mandala.assets].map(a => {
          const on = (a?.assetId ?? null) === (asset?.assetId ?? null)
          return (
            <Pressable
              key={a?.assetId ?? 'bsv'}
              onPress={() => {
                setAsset(a)
                setAmount('')
                setPicking(false)
              }}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              style={({ pressed }) => [styles.choice, pressed && { backgroundColor: palette.secondary }]}
            >
              <CoinMark coin={a ? { kind: 'token', ticker: a.ticker } : { kind: 'bsv' }} size={40} />
              <View style={styles.flex}>
                <CoinName
                  name={a ? a.label : 'BitcoinSV'}
                  style={[font(600), styles.body15, { color: palette.foreground }]}
                />
                <Text style={[font(400), styles.xs, { color: palette.mutedForeground }]}>{a ? a.ticker : 'BSV'}</Text>
              </View>
              {on && <Check size={18} color={palette.foreground} />}
            </Pressable>
          )
        })}
      </BottomSheet>
      <BottomSheet
        open={addressHelp}
        onOpenChange={setAddressHelp}
        title={appT('receive.legacy.label')}
        description={appT('receive.legacy.lead')}
      >
        {/* when it can't be used, that comes before anything general */}
        {addressOff && (
          <View style={[styles.legacyNote, { backgroundColor: palette.secondary }]}>
            <BalancedText style={[font(400), styles.small, { color: palette.foreground }]}>
              {appT('receive.legacy.offLabel', { why: addressOff })}
            </BalancedText>
          </View>
        )}
        <Text style={[font(600), styles.eyebrow, { color: palette.mutedForeground }]}>
          {appT('receive.legacy.reasonsLabel')}
        </Text>
        <View style={styles.legacyReasons}>
          {(['chain', 'amount', 'sweep'] as const).map(r => (
            <View key={r} style={styles.legacyReason}>
              <View style={[styles.legacyDot, { backgroundColor: palette.mutedForeground }]} />
              <Text style={[font(400), styles.small, styles.flex, { color: palette.foreground }]}>
                {appT(`receive.legacy.reasons.${r}`)}
              </Text>
            </View>
          ))}
        </View>
        {/* and why it is still on the screen at all */}
        <View style={[styles.legacyNote, { backgroundColor: palette.secondary }]}>
          <BalancedText style={[font(400), styles.small, { color: palette.foreground }]}>
            {appT('receive.legacy.kept')}
          </BalancedText>
        </View>
      </BottomSheet>
      <StickerSheet open={stickerOpen} onOpenChange={setStickerOpen} />
      <BottomSheet open={menu} onOpenChange={setMenu} title={appT('pay.receive.menuTitle')}>
        {[
          {
            label: appT('pay.receive.sticker'),
            hint: appT('pay.receive.stickerHint'),
            icon: Tag,
            run: () => setStickerOpen(true)
          }
        ].map(a => (
          <Pressable
            key={a.label}
            onPress={() => {
              setMenu(false)
              // the next sheet once this one has gone
              afterSheetCloses(a.run)
            }}
            accessibilityRole="button"
            style={({ pressed }) => [styles.menuRow, pressed && { backgroundColor: palette.secondary }]}
          >
            <a.icon size={18} color={palette.foreground} />
            <View style={styles.flex}>
              <Text style={[font(500), styles.body15, { color: palette.foreground }]}>{a.label}</Text>
              <Text style={[font(400), styles.xs, { color: palette.mutedForeground }]}>{a.hint}</Text>
            </View>
          </Pressable>
        ))}
      </BottomSheet>
      <ShareRequestSheet
        open={sharing}
        onOpenChange={setSharing}
        units={requested}
        note={note}
        asset={asset ? { assetId: asset.assetId, ticker: asset.ticker, decimals: asset.decimals } : undefined}
        link={link}
      />
      {/* the same heads-up Scan & pay gives, in place of the core's thinner
          modal: the radios are the same both ways, so the screen is too */}
      <Modal visible={advising} transparent={false} animationType="slide" onRequestClose={() => setAdvising(false)}>
        <View
          style={[
            styles.root,
            { backgroundColor: palette.background, paddingTop: insets.top, paddingBottom: insets.bottom }
          ]}
        >
          <View style={styles.pad}>
            <PageHeader title={appT('pay.receive.nearby')} onBack={() => setAdvising(false)} />
          </View>
          <NearbyExplainer
            where="receive"
            onCancel={() => setAdvising(false)}
            onContinue={() => {
              void nearbyAdvisory.set()
              setAdvisorySeen(true)
              setAdvising(false)
              setMethod('nearby')
            }}
          />
        </View>
      </Modal>
      <RadioHelpSheet kind={radioHelp} onClose={() => setRadioHelp(null)} />
      <NotifyPrompt />
    </View>
  )
}

const styles = StyleSheet.create({
  // mt-2 w-64 rounded-full bg-transparent px-4 py-1.5 text-center text-sm
  noteWrap: { width: 256, marginTop: 8, borderRadius: 999 },
  note: { paddingHorizontal: 16, paddingVertical: 6, fontSize: 14, lineHeight: 20, textAlign: 'center' },
  // the amount is the first thing on the screen, so it is given room to breathe
  // under the header rather than sitting straight beneath it
  amountBlock: { alignItems: 'center', gap: 4, paddingTop: 32, alignSelf: 'stretch' },
  linkLabel: { paddingBottom: 8 },
  shareOther: { marginTop: 10 },
  shareOtherText: { fontSize: 13, lineHeight: 18 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  methods: { gap: 8, paddingTop: 4 },
  methodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 12
  },
  methodIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  // no gap: the (i)'s own 44pt box supplies the space between the two, and
  // a gap on top of it would be the one thing that overlaps their frames
  legacy: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingTop: 14, paddingHorizontal: 8 },
  // The glyph is 15pt; the button must not be. A 44pt box around it, with the
  // padding taken back out as negative margin so the row still looks like a
  // word and a mark side by side rather than a word and a gap.
  legacyInfo: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', marginVertical: -12 },
  // and the same for the word: a line of 20pt text is not a 20pt button
  legacyLink: { flexShrink: 1, paddingVertical: 12, marginVertical: -12 },
  legacyUnderline: { textDecorationLine: 'underline', textAlign: 'center' },
  legacyOff: { opacity: 0.4 },
  legacyNote: { borderRadius: 16, padding: 14 },
  legacyReasons: { gap: 10, paddingBottom: 4 },
  legacyReason: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingLeft: 2 },
  legacyDot: { width: 4, height: 4, borderRadius: 2, marginTop: 8 },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 12
  },
  root: { flex: 1 },
  pad: { ...column, paddingHorizontal: 16 },
  flex: { flex: 1, minWidth: 0 },
  shrink: { flexShrink: 1 },
  content: { ...column, paddingHorizontal: 16, gap: 20 },
  top: { alignItems: 'center', gap: 16, paddingVertical: 8 },
  qrSpace: { width: 236, height: 236 },
  refusal: {
    width: 236,
    minHeight: 236,
    borderRadius: 24,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6
  },
  amountRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  // the amount as a button, and the field it becomes
  summaryPill: {
    maxWidth: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8
  },
  amountEdit: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 10 },
  amountDone: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7
  },
  linkBlock: { alignItems: 'center', alignSelf: 'stretch' },
  linkRow: { flexDirection: 'row', alignItems: 'center', gap: 8, maxWidth: '100%' },
  linkPill: {
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 999,
    paddingVertical: 8,
    paddingLeft: 16,
    paddingRight: 14
  },
  linkText: { flexShrink: 1, fontSize: 12, lineHeight: 16 },
  send: {
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 8
  },
  eyebrow: { paddingBottom: 6, paddingLeft: 4, fontSize: 11, lineHeight: 16, letterSpacing: 1.6 },
  details: { gap: 16, paddingHorizontal: 4, paddingTop: 8 },
  detail: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 16 },
  detailLabel: { flexShrink: 1 },
  detailValue: { flexShrink: 1, textAlign: 'right' },
  // at large text a label and its value stack: side by side they would each get half a line
  detailLarge: { flexDirection: 'column', alignItems: 'flex-start', gap: 2 },
  detailValueLarge: { textAlign: 'left' },
  // the value and its copy, together: the whole thing is the button
  detailCopy: { flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1, minWidth: 0 },
  detailCoin: { flexDirection: 'row', alignItems: 'baseline', gap: 5, flexShrink: 1, minWidth: 0 },
  pressedValue: { opacity: 0.55 },
  foot: { lineHeight: 19 },
  small: { fontSize: 14, lineHeight: 20 },
  xs: { fontSize: 12, lineHeight: 16 },
  body15: { fontSize: 15, lineHeight: 20 },
  center: { textAlign: 'center' },
  // full width: Android clips the last word of shrink-wrapped centred text in a custom font
  wide: { alignSelf: 'stretch' },
  choice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 16,
    paddingHorizontal: 8,
    paddingVertical: 10
  }
})
