// A payment, receipt-style (the prototype's app/(wallet)/activity/[id]/page.tsx),
// as its own route (decision 11): who and when, the amount large, its state in
// the core's words, then the facts under a dashed rule, with the transaction
// on WhatsOnChain. The menu makes a PDF receipt on the phone, copies the id,
// opens the explorer, adds or takes the other side out of contacts, and
// cancels a payment parked offline through the core's own chain-checked
// cancel (cancelParkedPayment). For a payment you sent it also checks its
// status with the network, shows a nearby payment's code again, and sends it
// to them again over their message box (src/activity/paymentHelp.ts).
//
// Not here, unlike the prototype: hosted receipts (decision 11; the PDF is
// made on the phone instead), the support agent (Later), per-payment export
// exclusion, and network fee / block facts the core doesn't keep per action.
import React, { useEffect, useRef, useState } from 'react'
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { TextInput } from '../../src/ui/TextInput'
import { useSheetFocus } from '../../src/ui/useSheetFocus'
import Animated from 'react-native-reanimated'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import * as Clipboard from 'expo-clipboard'
import {
  ArrowDownLeft,
  ArrowUpRight,
  Ban,
  Copy,
  Ellipsis,
  ExternalLink,
  FileDown,
  QrCode,
  RefreshCw,
  Send,
  Share2,
  Star,
  UserMinus,
  UserPlus,
  type LucideIcon
} from 'lucide-react-native'
import { useWallet } from '@bsv/expo-wallet-toolbox'
import { PaymentQrDisplay, useMandala, useMessageBoxConfig } from '@bsv/expo-wallet-toolbox/ui'
import { useTranslation } from 'react-i18next'
import { useAppT } from '../../src/i18n'
import { BalancedText } from '../../src/ui/BalancedText'
import { canResend, resendFailedText, resendPayment, storedPaymentCode } from '../../src/activity/paymentHelp'
import { showToast } from '../../src/ui/Toast'
import { Handle, useOwnDomains } from '../../src/ui/Handle'
import { cancelParkedPayment, runCancelParkedFlow } from '@bsv/expo-wallet-toolbox/core/offline/cancelParked'
import { font, radii, useLargeText, usePalette } from '../../src/theme'
import { column } from '../../src/ui/layout'
import { BottomSheet, afterSheetCloses } from '../../src/ui/BottomSheet'
import { GlassButton } from '../../src/ui/GlassButton'
import { Coin } from '../../src/ui/Coin'
import { CoinMark } from '../../src/ui/CoinMark'
import { BsvMark } from '../../src/ui/BsvMark'
import { RollingAmount } from '../../src/ui/RollingAmount'
import { Face } from '../../src/ui/Face'
import { PageHeader } from '../../src/ui/PageHeader'
import { enter, useReducedMotion } from '../../src/ui/motion'
import { bsvFigure, whenLabel } from '../../src/activity/format'
import { activityItem, useActivity } from '../../src/activity/useActivity'
import { TxRowSkeleton } from '../../src/activity/TxRow'
import { useContacts } from '../../src/contacts/useContacts'
import { useKeyHandle } from '../../src/contacts/useKeyHandle'
import { counterpartyLookupKey, senderLookupKey } from '../../src/activity/senderHandle'
import { handleLabel } from '../../src/contacts/handles'
import { useReceiptShare } from '../../src/activity/useReceiptShare'
import { useShareCard } from '../../src/activity/shareCard'
import { useDenomination } from '../../src/state/denomination'
import { formatSatsExact } from '../../src/ui/moneyFormat'
import { useWalletList } from '../../src/home/useWalletList'
import { CurrencySheet } from '../../src/settings/CurrencySheet'
import { useDisplayCurrency } from '../../src/state/displayCurrency'
import { needsCurrencyFirst, useExportAmounts } from '../../src/state/exportAmounts'
import { addressUrl, explorerUrl } from '../../src/links/explorer'
import { cancelPaymailRow, findUnsentPaymailEntry, retryPaymailRow } from '../../src/pay/paymailRowActions'
import { usePaymailTools } from '../../src/pay/usePaymailTools'
import { ColumnEdges } from '../../src/ui/ColumnEdges'
import { statusFnFromStorage } from '@bsv/expo-wallet-toolbox/core/pay/paymail/networkCheck'
import type { PaymailOutboxEntry } from '@bsv/expo-wallet-toolbox/core/peerpay/outbox'

const middle = (s: string, keep = 8) => (s.length > keep * 2 + 1 ? `${s.slice(0, keep)}…${s.slice(-keep)}` : s)
/** The receipt settles in top to bottom: a short rise and fade, each part a
 *  beat after the one above (fade-in slide-in-from-bottom-1 duration-400
 *  ease-out, delay 60 + i·45ms). */
const stagger = (i: number) =>
  enter({ opacity: 0, translateY: 4, duration: 400, delay: 60 + i * 45, easing: 'ease-out' })

/**
 * The route: it knows only how to read an id out of the URL. Everything else
 * is the component below, so a two-pane layout can render the same screen
 * beside the list without navigating (app/activity/index.tsx).
 */
export default function TransactionDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>()
  return <TransactionDetail id={id} />
}

/**
 * `inPane` is the second column of a two-pane screen rather than a route of
 * its own: the pane's parent has already paid the top inset, and there is
 * nowhere to go back to, so the header keeps its slot and loses its button.
 */
export function TransactionDetail({ id, inPane = false }: { id: string; inPane?: boolean }) {
  const t = useAppT()
  const palette = usePalette()
  // a label and its value stop sharing a line once the words outgrow it
  const large = useLargeText()
  const insets = useSafeAreaInsets()
  const router = useRouter()
  // a cancel writes storage, which bumps the core's txStatusVersion: the list re-reads itself
  const { storage, managers, adminOriginator, selectedNetwork, mandalaSettlement, refreshProof } = useWallet()
  const { t: coreT } = useTranslation()
  const { messageBoxUrl } = useMessageBoxConfig(coreT, selectedNetwork)
  const mandala = useMandala()
  // they didn't get it: send again, show the code again, check with the network
  const [resending, setResending] = useState(false)
  const [checking, setChecking] = useState(false)
  const [code, setCode] = useState<string | null>(null)
  const [showingCode, setShowingCode] = useState(false)
  const contacts = useContacts()
  // the picture of this payment, and the handle it carries (this wallet's own)
  const card = useShareCard()
  // bitcoin written the way Settings asks, redrawn when that changes
  const satsSet = useDenomination().sats
  const mine = useWalletList().find(w => w.active)?.handle ?? undefined
  const shareReceipt = useReceiptShare()
  // a receipt carries a figure in money, so the first one asks which money
  // (src/state/exportAmounts.ts); after that it never asks again
  const display = useDisplayCurrency()
  const exportAmounts = useExportAmounts()
  const askCurrency = needsCurrencyFirst({
    amounts: exportAmounts.amounts,
    picked: display.picked,
    code: display.currency.code
  })
  const [askingCurrency, setAskingCurrency] = useState(false)
  const [heldReceipt, setHeldReceipt] = useState(false)
  const [menu, setMenu] = useState(false)
  // motion-reduce:animate-none
  const still = useReducedMotion()
  const rise = (i: number) => (still ? null : stagger(i))
  const [cancelling, setCancelling] = useState(false)
  // Add to contacts: a label, if they like (the prototype's sheet)
  const [adding, setAdding] = useState(false)
  const [label, setLabel] = useState('')
  // the keyboard comes up with the sheet, which `autoFocus` cannot manage
  // inside a Modal (src/ui/useSheetFocus.ts)
  const labelInput = useRef<TextInput>(null)
  useSheetFocus(labelInput, adding)
  // what the list showed, at once; opened from elsewhere (a link, a restored
  // screen), it's read from the wallet, a page at a time until it's found
  const shownInList = id ? activityItem(id) : undefined
  const { items, more, loadMore, loadingMore } = useActivity({ limit: shownInList ? 1 : 50 })
  const tx = shownInList ?? (id ? items?.find(it => it.id === id) : undefined)
  // satoshis only where there is no token of its own to name
  const satsHere = satsSet && !tx?.token
  const looking = !tx && (items === null || more || loadingMore)
  // who sent it, by handle, when no handle is kept for them (not a contact, or a
  // contact saved without one): the registry's reverse lookup of their identity
  // key (src/activity/senderHandle.ts, src/contacts/useKeyHandle.ts)
  const senderHandle = useKeyHandle(senderLookupKey(tx, k => contacts.byKey.get(k)))
  // the same for the person you paid, for the Add to contacts sheet (a sender's
  // answer is already kept, so this asks nothing more for them)
  const personHandle = useKeyHandle(counterpartyLookupKey(tx, k => contacts.byKey.get(k)))
  const addHandle = senderHandle ?? personHandle
  const own = useOwnDomains()
  useEffect(() => {
    if (!tx && items && more && !loadingMore) void loadMore()
  }, [tx, items, more, loadingMore, loadMore])
  // a nearby payment's code, if this wallet kept it
  const sentTxid = tx && !tx.incoming ? tx.txid : undefined
  useEffect(() => {
    let alive = true
    void storedPaymentCode(storage, sentTxid).then(c => alive && setCode(c))
    return () => {
      alive = false
    }
  }, [storage, sentTxid])

  // an unsent paymail payment this wallet sent: Retry and Cancel (src/pay/paymailRowActions.ts)
  const paymailTools = usePaymailTools()
  const [paymailEntry, setPaymailEntry] = useState<PaymailOutboxEntry | undefined>()
  const [paymailTick, setPaymailTick] = useState(0)
  const paymailTxid = tx?.paymail && !tx.paymail.claimed ? tx.txid : undefined
  useEffect(() => {
    let alive = true
    if (!paymailTxid || !storage) {
      setPaymailEntry(undefined)
      return
    }
    void findUnsentPaymailEntry(storage, paymailTxid)
      .then(e => alive && setPaymailEntry(e))
      .catch(() => alive && setPaymailEntry(undefined))
    return () => {
      alive = false
    }
  }, [storage, paymailTxid, paymailTick])

  if (!tx) {
    return (
      <View style={[styles.root, { backgroundColor: palette.background, paddingTop: inPane ? 0 : insets.top }]}>
        {/* the page this screen is, lifted off the glass either side of it; nothing on a phone, and nothing in a pane (src/ui/ColumnEdges.tsx) */}
        {!inPane && <ColumnEdges />}
        <View style={styles.pad}>
          <PageHeader title="" back={!inPane} />
          {looking ? (
            <TxRowSkeleton count={1} />
          ) : (
            <Text style={[font(400), styles.small, { color: palette.mutedForeground }]}>
              {t('activity.payment.gone')}
            </Text>
          )}
        </View>
      </View>
    )
  }

  const key = tx.counterparty?.kind === 'identityKey' ? tx.counterparty.value : undefined
  const contact = key ? contacts.byKey.get(key.toLowerCase()) : undefined
  const Icon = tx.incoming ? ArrowDownLeft : ArrowUpRight
  const settled = tx.status.tone === 'settled'
  const parked = tx.offlineStatus === 'parked'

  const copyTxid = async () => {
    if (!tx.txid) return
    await Clipboard.setStringAsync(tx.txid)
    showToast(t('activity.payment.txidCopied'), { type: 'success' })
  }
  const openExplorer = () => tx.txid && void Linking.openURL(explorerUrl(selectedNetwork, tx.txid))

  const toggleFavourite = async () => {
    if (!contact) return
    const next = !contact.favourite
    await contacts.setFavourite(contact.identityKey, next)
    const first = contact.name.split(' ')[0]
    showToast(
      t(next ? 'activity.contactsList.addedToFavourites' : 'activity.contactsList.removedFromFavourites', {
        name: first
      }),
      { type: 'success' }
    )
  }

  const cancelParked = async () => {
    const pm = managers.permissionsManager
    if (!tx.txid || !storage || !pm || cancelling) return
    setCancelling(true)
    try {
      const outcome = await runCancelParkedFlow({
        cancel: ack =>
          cancelParkedPayment({
            storage: storage as never,
            wallet: pm as never,
            originator: adminOriginator,
            txid: tx.txid as string,
            settlement: tx.token ? mandalaSettlement : undefined,
            acknowledgedUnverifiable: ack
          }),
        confirmUnverifiable: () =>
          new Promise(resolve =>
            Alert.alert(t('activity.payment.cancelUncheckedTitle'), t('activity.payment.cancelUncheckedBody'), [
              { text: t('activity.payment.keepIt'), style: 'cancel', onPress: () => resolve(false) },
              { text: t('activity.payment.cancelPayment'), style: 'destructive', onPress: () => resolve(true) }
            ])
          )
      })
      const message = {
        cancelled: t('activity.payment.cancelled'),
        'already-sent': t('activity.payment.alreadySent'),
        'not-found': t('activity.payment.notFound'),
        'unverifiable-offline': t('activity.payment.keptOffline')
      }[outcome]
      showToast(message, { type: outcome === 'cancelled' ? 'success' : 'info' })
      if (outcome === 'cancelled') router.back()
    } catch {
      showToast(t('activity.payment.cancelFailed'), { type: 'error' })
    } finally {
      setCancelling(false)
    }
  }

  const paymailDeps = () => ({
    wallet: managers.permissionsManager as never,
    adminOriginator,
    storage: storage as never,
    client: paymailTools.client,
    getStatusForTxids: statusFnFromStorage(storage as never)
  })

  const retryPaymail = async () => {
    if (!paymailEntry || !storage || cancelling) return
    setCancelling(true)
    try {
      const r = await retryPaymailRow({ entry: paymailEntry, deps: paymailDeps() })
      showToast(r.message, { type: r.outcome === 'retried' ? 'success' : 'error' })
    } finally {
      setCancelling(false)
      setPaymailTick(n => n + 1)
    }
  }

  const cancelPaymail = () => {
    if (!paymailEntry || !storage || cancelling) return
    const entry = paymailEntry
    Alert.alert(t('activity.payment.cancelThisTitle'), t('activity.payment.cancelThisBody'), [
      { text: t('activity.payment.keepIt'), style: 'cancel' },
      {
        text: t('activity.payment.cancelPayment'),
        style: 'destructive',
        onPress: async () => {
          setCancelling(true)
          try {
            const r = await cancelPaymailRow({ entry, deps: paymailDeps() })
            showToast(r.message, { type: r.outcome === 'cancelled' ? 'success' : 'info' })
            if (r.outcome === 'cancelled') router.back()
          } finally {
            setCancelling(false)
            setPaymailTick(n => n + 1)
          }
        }
      }
    ])
  }

  const sendAgain = async () => {
    if (resending) return
    setResending(true)
    try {
      const outcome = await resendPayment({
        tx,
        permissionsManager: managers.permissionsManager,
        storage,
        adminOriginator,
        network: selectedNetwork === 'test' ? 'test' : 'main',
        messageBoxUrl,
        mandalaRuntime: mandala.runtime as never
      })
      if (outcome.ok)
        showToast(t('activity.payment.sentAgain'), {
          type: 'success',
          description: t('activity.payment.sentAgainNote')
        })
      else showToast(resendFailedText(outcome.reason), { type: 'error' })
    } catch {
      showToast(t('activity.payment.sendAgainFailed'), { type: 'error' })
    } finally {
      setResending(false)
    }
  }

  // the answer only reaches this screen on the next render, and the receipt is
  // written from what this render holds
  useEffect(() => {
    if (!heldReceipt || askCurrency) return
    setHeldReceipt(false)
    void downloadReceipt()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [heldReceipt, askCurrency])

  const checkStatus = async () => {
    if (!tx.txid || checking) return
    setChecking(true)
    try {
      const result = await refreshProof(tx.txid)
      showToast(
        {
          confirmed: t('activity.payment.confirmed'),
          pending: t('activity.payment.networkPending'),
          failed: t('activity.payment.networkMissing')
        }[result],
        { type: result === 'confirmed' ? 'success' : result === 'failed' ? 'error' : 'info' }
      )
    } catch {
      showToast(t('activity.payment.checkFailed'), { type: 'error' })
    } finally {
      setChecking(false)
    }
  }

  // a receipt made on the phone (decision 11: no hosted receipts)
  const downloadReceipt = async () => {
    if (askCurrency) {
      afterSheetCloses(() => setAskingCurrency(true))
      return
    }
    try {
      await shareReceipt(tx, {
        // a name to read; the key or address itself goes on the receipt in full
        who: contact?.name ?? senderHandle ?? undefined,
        explorer: tx.txid && !parked ? explorerUrl(selectedNetwork, tx.txid) : undefined
      })
    } catch {
      showToast(t('activity.payment.receiptFailed'), { type: 'error' })
    }
  }

  // a picture of it to send someone, where the PDF is for filing
  const shareCard = () =>
    card.share({
      tx,
      who: contact?.cachedHandle || senderHandle || contact?.name || (key ? middle(key) : undefined),
      avatarUrl: contact?.cachedAvatarUrl,
      mine
    })

  const actions: { icon: LucideIcon; label: string; run: () => void; danger?: boolean }[] = [
    {
      icon: Share2,
      label: card.sharing ? t('activity.payment.makingPicture') : t('activity.payment.share'),
      run: shareCard
    },
    { icon: FileDown, label: t('activity.payment.downloadReceipt'), run: () => void downloadReceipt() },
    ...(tx.txid ? [{ icon: Copy, label: t('activity.payment.copyTxid'), run: () => void copyTxid() }] : []),
    ...(tx.txid && !parked
      ? [{ icon: ExternalLink, label: t('activity.payment.viewExplorer'), run: openExplorer }]
      : []),
    ...(!tx.incoming && tx.txid
      ? [
          {
            icon: RefreshCw,
            label: checking ? t('activity.payment.checking') : t('activity.payment.checkStatus'),
            run: () => void checkStatus()
          }
        ]
      : []),
    ...(code
      ? [
          {
            icon: QrCode,
            label: t('activity.payment.showCodeAgain'),
            run: () => afterSheetCloses(() => setShowingCode(true))
          }
        ]
      : []),
    ...(canResend(tx)
      ? [
          {
            icon: Send,
            label: resending ? t('activity.payment.sending') : t('activity.payment.sendAgain'),
            run: () => void sendAgain()
          }
        ]
      : []),
    ...(key
      ? contact
        ? [
            {
              icon: UserMinus,
              label: t('activity.payment.removeFromContacts'),
              run: async () => {
                await contacts.remove(contact.identityKey)
                showToast(t('activity.payment.removedFromContacts', { name: contact.name }), { type: 'info' })
              }
            }
          ]
        : // its own sheet, once this menu's has gone: two at once froze the screen
          [{ icon: UserPlus, label: t('activity.payment.addToContacts'), run: () => afterSheetCloses(startAdding) }]
      : []),
    ...(parked
      ? [
          {
            icon: Ban,
            label: cancelling ? t('activity.payment.cancelling') : t('activity.payment.cancelPayment'),
            run: () => void cancelParked(),
            danger: true
          }
        ]
      : []),
    ...(paymailEntry
      ? [
          // a refused row can't be retried: only Cancel frees the money
          ...(paymailEntry.refused
            ? []
            : [
                {
                  icon: RefreshCw,
                  label: cancelling ? t('activity.payment.working') : t('activity.payment.retrySending'),
                  run: () => void retryPaymail()
                }
              ]),
          { icon: Ban, label: t('activity.payment.cancelPayment'), run: cancelPaymail, danger: true }
        ]
      : [])
  ]

  function startAdding() {
    setLabel('')
    setAdding(true)
  }
  // without a label, their handle or the shortened key
  const saveContact = async () => {
    if (!key) return
    const name = label.trim() || (addHandle ? handleLabel(addHandle, own) : middle(key))
    await contacts.add({ identityKey: key, name, source: 'pay', ...(addHandle ? { cachedHandle: addHandle } : {}) })
    setAdding(false)
    showToast(t('activity.addPage.added', { name }), { type: 'success' })
  }

  const rows: { label: string; value: React.ReactNode }[] = [
    // No Status row: the pill under the amount is already this payment's, and
    // said it first. The category is here to be followed — it opens Activity
    // filtered to the rest of its kind.
    {
      label: t('activity.payment.category'),
      value: (
        <Pressable
          onPress={() => router.push({ pathname: '/activity', params: { filter: tx.incoming ? 'received' : 'sent' } })}
          accessibilityRole="link"
          accessibilityLabel={t(tx.incoming ? 'activity.payment.receivedSeeAll' : 'activity.payment.sentSeeAll')}
          hitSlop={6}
        >
          <Text
            style={[
              font(500),
              styles.small,
              {
                color: palette.foreground,
                textDecorationLine: 'underline',
                textDecorationColor: palette.mutedForeground + '80'
              }
            ]}
          >
            {t(tx.incoming ? 'activity.payment.received' : 'activity.payment.sent')}
          </Text>
        </Pressable>
      )
    },
    ...(contact
      ? [
          {
            label: t(tx.incoming ? 'activity.payment.from' : 'activity.payment.to'),
            value: (
              <View style={styles.inline}>
                <Pressable
                  onPress={() => router.push({ pathname: '/contacts/[key]', params: { key: contact.identityKey } })}
                  accessibilityRole="link"
                  accessibilityLabel={t('activity.payment.openTheirPage', { name: contact.name })}
                  hitSlop={6}
                  style={styles.flexShrink}
                >
                  {/* the handle as the prototype's Handle shows it: plain, still opening their page */}
                  {/* the kept handle, else the one the registry found for a contact saved without one */}
                  {contact.cachedHandle || senderHandle ? (
                    <Handle
                      handle={(contact.cachedHandle || senderHandle)!}
                      style={[font(500), styles.small, { color: palette.foreground }]}
                    />
                  ) : (
                    <Text numberOfLines={1} style={[font(500), styles.small, { color: palette.foreground }]}>
                      {contact.name}
                    </Text>
                  )}
                </Pressable>
                <Pressable
                  onPress={() => void toggleFavourite()}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel={t(
                    contact.favourite
                      ? 'activity.contactsList.removeFromFavourites'
                      : 'activity.contactsList.addToFavourites',
                    { name: contact.name }
                  )}
                  accessibilityState={{ selected: contact.favourite }}
                >
                  <Star
                    size={16}
                    color={contact.favourite ? palette.gold : palette.mutedForeground}
                    fill={contact.favourite ? palette.gold : 'none'}
                  />
                </Pressable>
              </View>
            )
          }
        ]
      : tx.counterparty && tx.counterparty.kind !== 'txid'
        ? [
            ...(senderHandle
              ? [
                  {
                    label: t('activity.payment.from'),
                    value: (
                      // Nobody saved under this key yet, so the handle offers
                      // to save them: the same sheet the menu's "Add to
                      // contacts" opens, and the sheet below renders on
                      // exactly this condition (`key && !contact`). The
                      // contact branch above takes you to the person; there
                      // is no person here to go to, so this makes one.
                      <Pressable
                        onPress={startAdding}
                        accessibilityRole="button"
                        accessibilityLabel={t('activity.payment.addHandleToContacts', { handle: senderHandle })}
                        hitSlop={6}
                        style={styles.flexShrink}
                      >
                        <Handle
                          handle={senderHandle}
                          style={[font(500), styles.small, { color: palette.foreground }]}
                        />
                      </Pressable>
                    )
                  }
                ]
              : []),
            {
              // "identifier", not "identity key": the row is there so the
              // other side can be copied and checked, and the reader does not
              // need the wallet's name for the kind of thing it is
              label: t(
                tx.counterparty.kind === 'identityKey'
                  ? tx.incoming
                    ? 'activity.payment.fromIdentifier'
                    : 'activity.payment.toIdentifier'
                  : tx.incoming
                    ? 'activity.payment.fromAddress'
                    : 'activity.payment.toAddress'
              ),
              value: (
                <ExternalValue
                  value={tx.counterparty.value}
                  isKey={tx.counterparty.kind === 'identityKey'}
                  network={selectedNetwork}
                  onAdd={tx.counterparty.kind === 'identityKey' ? startAdding : undefined}
                />
              )
            }
          ]
        : []),
    ...(tx.paymail
      ? [
          {
            label: tx.paymail.claimed ? t('activity.payment.senderSays') : t('activity.payment.to'),
            value: tx.paymail.address
          }
        ]
      : []),
    { label: t('activity.payment.paidWith'), value: tx.token ? tx.token.unit : 'BitcoinSV (BSV)' },
    ...(tx.note ? [{ label: t('activity.payment.note'), value: tx.note }] : [])
  ]

  return (
    <View style={[styles.root, { backgroundColor: palette.background, paddingTop: inPane ? 0 : insets.top }]}>
      {/* the page this screen is, lifted off the glass either side of it; nothing on a phone, and nothing in a pane (src/ui/ColumnEdges.tsx) */}
      {!inPane && <ColumnEdges />}
      <View style={styles.pad}>
        <PageHeader
          title=""
          back={!inPane}
          action={
            <Pressable
              onPress={() => setMenu(true)}
              accessibilityRole="button"
              accessibilityLabel={t('activity.payment.more')}
              style={[styles.round, { backgroundColor: palette.secondary }]}
            >
              <Ellipsis size={16} color={palette.foreground} />
            </Pressable>
          }
        />
      </View>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 32 }]}>
        {/* who and when */}
        <Animated.View style={[styles.who, rise(0)]}>
          {/* The face and the name are the person, so where this app knows
              who they are they open that person — the same page the handle
              in the From row below already opens. Only for a saved contact:
              with nobody to open, a tap that does nothing is worse than a
              face that was never offering one. */}
          <Pressable
            onPress={
              contact
                ? () => router.push({ pathname: '/contacts/[key]', params: { key: contact.identityKey } })
                : undefined
            }
            disabled={!contact}
            accessibilityRole={contact ? 'link' : undefined}
            accessibilityLabel={contact ? t('activity.payment.openTheirPage', { name: contact.name }) : undefined}
            style={styles.whoTap}
          >
            {tx.counterparty && tx.counterparty.kind !== 'txid' ? (
              <Face counterparty={tx.counterparty} avatarUrl={contact?.cachedAvatarUrl} size={72} />
            ) : (
              <Coin size={72} icon={<Icon size={56} color={palette.foreground} />} />
            )}
            <Text style={[font(700), styles.title, { color: palette.foreground }]}>{tx.title}</Text>
          </Pressable>
          {tx.createdAt && (
            <Text style={[font(400), styles.small, { color: palette.mutedForeground }]}>{whenLabel(tx.createdAt)}</Text>
          )}
        </Animated.View>

        {/* amount */}
        <Animated.View style={[styles.amountBlock, rise(1)]}>
          {/* the coin rolls in from the edge, uncovering the figure (the prototype's) */}
          <RollingAmount
            sign={tx.incoming ? '+' : ''}
            // this is the payment's own page: satoshis in full, not shortened
            figure={
              tx.token
                ? tx.token.figure.replace(/^[+−-]/, '')
                : satsHere
                  ? formatSatsExact(tx.sats ?? 0)
                  : bsvFigure(Math.abs(tx.sats ?? 0))
            }
            unit={tx.token && !/usd/i.test(tx.token.unit) ? tx.token.unit : satsHere ? 'sats' : undefined}
            mark={
              tx.token
                ? /usd/i.test(tx.token.unit)
                  ? s => <CoinMark coin={{ kind: 'token', ticker: tx.token!.unit }} size={s} />
                  : undefined
                : satsHere
                  ? undefined
                  : s => <BsvMark size={s} />
            }
            size={48}
            color={tx.incoming ? palette.positive : palette.foreground}
            // the figure carries the good news; what it's counted in doesn't
            unitColor={palette.foreground}
          />
          <View style={[styles.pill, { backgroundColor: settled ? palette.foreground + '1a' : palette.secondary }]}>
            <Text style={[font(600), styles.small, { color: settled ? palette.foreground : palette.mutedForeground }]}>
              {tx.statusText}
            </Text>
          </View>
        </Animated.View>

        <Animated.View style={[styles.rule, { borderColor: palette.border }, rise(2)]} />

        {/* facts */}
        <View style={styles.facts}>
          {rows.map((r, i) => (
            <Animated.View key={r.label} style={[styles.fact, large && styles.factStack, rise(3 + i)]}>
              <Text style={[font(400), styles.small, styles.factLabel, large && styles.factValueStack, { color: palette.mutedForeground }]}>
                {r.label}
              </Text>
              <View style={[styles.factValue, large && styles.factValueStack]}>
                {typeof r.value === 'string' ? (
                  <Text style={[font(500), styles.small, !large && styles.right, { color: palette.foreground }]}>{r.value}</Text>
                ) : (
                  r.value
                )}
              </View>
            </Animated.View>
          ))}
          {tx.txid && (
            <Animated.View style={[styles.fact, large && styles.factStack, rise(3 + rows.length)]}>
              <Text style={[font(400), styles.small, styles.factLabel, large && styles.factValueStack, { color: palette.mutedForeground }]}>
                {t('activity.payment.txid')}
              </Text>
              <View style={[styles.factValue, large && styles.factValueStack, styles.inline]}>
                <Pressable
                  onPress={openExplorer}
                  disabled={parked}
                  accessibilityRole="link"
                  accessibilityLabel={t('activity.payment.viewExplorerLabel')}
                  style={styles.flexShrink}
                >
                  <Text
                    numberOfLines={1}
                    style={[
                      font(600),
                      styles.mono,
                      styles.link,
                      { color: palette.foreground, textDecorationColor: palette.mutedForeground }
                    ]}
                  >
                    {middle(tx.txid, 10)}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => void copyTxid()}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel={t('activity.payment.copyTxid')}
                >
                  <Copy size={16} color={palette.mutedForeground} />
                </Pressable>
              </View>
            </Animated.View>
          )}
        </View>
        {/* The receipt, on the page as well as in the menu. It is the one
            thing anyone comes back to a finished payment for, and the
            overflow menu is a poor place to keep the verb people came for —
            the same handler, so the two cannot drift. */}
        <Animated.View style={[styles.receipt, rise(4 + rows.length)]}>
          <GlassButton
            variant="outline"
            label={t('activity.payment.downloadReceipt')}
            icon={<FileDown size={18} color={palette.foreground} />}
            onPress={() => void downloadReceipt()}
          />
        </Animated.View>
      </ScrollView>

      <BottomSheet open={menu} onOpenChange={setMenu} title={t('activity.payment.menuTitle')}>
        {actions.map(a => (
          <Pressable
            key={a.label}
            onPress={() => {
              setMenu(false)
              a.run()
            }}
            accessibilityRole="button"
            style={({ pressed }) => [styles.menuRow, pressed && { backgroundColor: palette.secondary }]}
          >
            <a.icon size={18} color={a.danger ? palette.destructive : palette.foreground} />
            <Text style={[font(500), styles.body15, styles.flexShrink, { color: a.danger ? palette.destructive : palette.foreground }]}>
              {a.label}
            </Text>
          </Pressable>
        ))}
      </BottomSheet>
      {/* the payee scans it again, if their request is still open */}
      {code && (
        <BottomSheet
          open={showingCode}
          onOpenChange={setShowingCode}
          title={t('activity.payment.codeTitle')}
          description={t('activity.payment.codeHint')}
        >
          <View style={styles.code}>
            <View style={styles.codePlate}>
              <PaymentQrDisplay frameQr={code} size={244} />
            </View>
          </View>
          <BalancedText
            style={[font(400), styles.small, styles.right, { color: palette.mutedForeground, textAlign: 'center' }]}
          >
            {t('activity.payment.codeClosed')}
          </BalancedText>
          {canResend(tx) && (
            <GlassButton
              size="lg"
              variant="outline"
              label={resending ? t('activity.payment.sending') : t('activity.payment.sendAgain')}
              icon={<Send size={16} color={palette.foreground} />}
              disabled={resending}
              onPress={() => void sendAgain()}
            />
          )}
        </BottomSheet>
      )}
      <CurrencySheet
        open={askingCurrency}
        onOpenChange={setAskingCurrency}
        asking
        onChosen={() => setHeldReceipt(true)}
        footer={
          <Pressable
            onPress={() => {
              exportAmounts.set('coin')
              setAskingCurrency(false)
              setHeldReceipt(true)
            }}
            accessibilityRole="button"
            style={({ pressed }) => [styles.plainRow, pressed && { opacity: 0.6 }]}
          >
            <Text style={[font(500), styles.small, { color: palette.mutedForeground }]}>
              {t('activity.payment.bitcoinOnly')}
            </Text>
          </Pressable>
        }
      />
      {card.offstage}
      {key && !contact && (
        <BottomSheet
          open={adding}
          onOpenChange={setAdding}
          title={t('activity.payment.addToContacts')}
          // "identity key" is the wallet's word for it, not theirs: the row
          // below still shows the thing itself, called what the page calls it
          description={t('activity.payment.labelHint')}
        >
          <View style={styles.inline}>
            <Face counterparty={{ kind: 'identityKey', value: key }} size={44} />
            <View style={styles.flexShrink}>
              {addHandle && (
                <Handle handle={addHandle} style={[font(500), styles.small, { color: palette.foreground }]} />
              )}
              <Text style={[font(500), styles.mono, { color: palette.mutedForeground }]}>
                {t('activity.payment.identifier', { key: middle(key) })}
              </Text>
            </View>
          </View>
          <TextInput
            ref={labelInput}
            value={label}
            onChangeText={setLabel}
            onSubmitEditing={() => void saveContact()}
            placeholder={t('activity.payment.labelPlaceholder')}
            placeholderTextColor={palette.mutedForeground}
            accessibilityLabel={t('activity.payment.labelPlaceholder')}
            style={[
              font(400),
              styles.labelInput,
              { color: palette.foreground, backgroundColor: palette.card, boxShadow: `0 0 0 1px ${palette.border}` }
            ]}
          />
          <GlassButton
            size="lg"
            label={t('activity.addPage.submit')}
            icon={<UserPlus size={18} color={palette.goldForeground} />}
            onPress={() => void saveContact()}
          />
        </BottomSheet>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  pad: { ...column, paddingHorizontal: 16 },
  content: { ...column, paddingHorizontal: 16 },
  round: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  code: { alignItems: 'center' },
  codePlate: { backgroundColor: '#ffffff', borderRadius: 24, padding: 16 },
  who: { alignItems: 'flex-start', gap: 4, paddingTop: 16 },
  // The face and the name are one target; the date below is not. It repeats
  // the parent's alignment and gap rather than inventing its own, so wrapping
  // them changed nothing about where they sit.
  whoTap: { alignItems: 'flex-start', gap: 4 },
  title: { paddingTop: 16, fontSize: 24, lineHeight: 32, letterSpacing: -0.6 },
  small: { fontSize: 14, lineHeight: 20 },
  body15: { fontSize: 15, lineHeight: 20 },
  amountBlock: { alignItems: 'flex-start', gap: 12, paddingTop: 28 },
  pill: { borderRadius: radii.lg, paddingHorizontal: 12, paddingVertical: 6 },
  rule: { marginVertical: 28, borderTopWidth: 1, borderStyle: 'dashed' },
  facts: { gap: 20, paddingBottom: 16 },
  // clear of the last fact, so it reads as an action and not another row
  receipt: { paddingTop: 8 },
  fact: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 16 },
  factLabel: { flexShrink: 1, maxWidth: '50%' },
  factValue: { flexShrink: 1, alignItems: 'flex-end' },
  // large text: the label above its value, both from the left
  factStack: { flexDirection: 'column', alignItems: 'flex-start', gap: 4 },
  factValueStack: { alignItems: 'flex-start', flexShrink: 0, maxWidth: '100%' },
  right: { textAlign: 'right' },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  flexShrink: { flexShrink: 1 },
  mono: { flexShrink: 1, fontSize: 13, lineHeight: 18 },
  labelInput: { minHeight: 48, borderRadius: 16, paddingHorizontal: 16, fontSize: 15 },
  iconBtn: { padding: 4, borderRadius: 6 },
  link: { textDecorationLine: 'underline' },
  plainRow: { alignItems: 'center', paddingVertical: 14 },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 12
  }
})

/**
 * The other side when it isn't a contact (the prototype's ExternalValue): an
 * identifier or address, shortened in the middle, with a copy button and, for
 * an identifier, one to add them to contacts (contacts are people, by their
 * identity key: an address can't be one). An address opens on WhatsOnChain.
 *
 * "Identifier" is what it is called on screen. The code still says
 * identityKey, which is what the protocol calls it — the word changed for
 * the reader, not for the wallet.
 */
function ExternalValue({
  value,
  isKey,
  network,
  onAdd
}: {
  value: string
  isKey: boolean
  network: string
  onAdd?: () => void
}) {
  const t = useAppT()
  const palette = usePalette()
  const copy = async () => {
    await Clipboard.setStringAsync(value)
    showToast(t(isKey ? 'activity.payment.identifierCopied' : 'activity.payment.addressCopied'), { type: 'success' })
  }
  return (
    <View style={styles.inline}>
      {/* add to contacts in front; the copy sits after the value it copies */}
      {onAdd && (
        <Pressable
          onPress={onAdd}
          accessibilityRole="button"
          accessibilityLabel={t(isKey ? 'activity.payment.addIdentifier' : 'activity.payment.addAddress')}
          hitSlop={6}
          style={styles.iconBtn}
        >
          <UserPlus size={16} color={palette.mutedForeground} />
        </Pressable>
      )}
      {isKey ? (
        <Text style={[font(500), styles.mono, { color: palette.foreground }]}>{middle(value)}</Text>
      ) : (
        <Text
          accessibilityRole="link"
          onPress={() => void Linking.openURL(addressUrl(network, value))}
          style={[
            font(500),
            styles.mono,
            {
              color: palette.foreground,
              textDecorationLine: 'underline',
              textDecorationColor: palette.mutedForeground + '80'
            }
          ]}
        >
          {middle(value)}
        </Text>
      )}
      <Pressable
        onPress={() => void copy()}
        accessibilityRole="button"
        accessibilityLabel={t(isKey ? 'activity.payment.copyIdentifier' : 'activity.payment.copyAddress')}
        hitSlop={6}
        style={styles.iconBtn}
      >
        <Copy size={16} color={palette.mutedForeground} />
      </Pressable>
    </View>
  )
}
