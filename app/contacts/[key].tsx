// A contact (the prototype's app/(wallet)/contacts/[id]/page.tsx): who they
// are, Send and Request, what you've sent and received, and your payments
// with them, day by day. Request asks them for an amount in their own wallet
// (src/requests), or shares the pay link when there's no message box.
import React, { useEffect, useMemo, useState } from 'react'
import { ScrollView, Share, StyleSheet, Text, View } from 'react-native'
import { TextInput } from '../../src/ui/TextInput'
import { FieldBox } from '../../src/ui/FieldBox'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { AlertTriangle, ArrowUpRight, HandCoins, Star } from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { NO_MESSAGE_BOX, peerPayLinkFor, useWallet } from '@bsv/expo-wallet-toolbox'
import { useMessageBoxConfig } from '@bsv/expo-wallet-toolbox/ui'
import { showToast } from '../../src/ui/Toast'
import { Handle } from '../../src/ui/Handle'
import { Pressable } from 'react-native'
import { font, radii, useLargeText, usePalette } from '../../src/theme'
import { BottomSheet } from '../../src/ui/BottomSheet'
import { Face } from '../../src/ui/Face'
import { GlassButton } from '../../src/ui/GlassButton'
import { PageHeader } from '../../src/ui/PageHeader'
import { BalancedText } from '../../src/ui/BalancedText'
import { BsvMark } from '../../src/ui/BsvMark'
import { RaisedAmount } from '../../src/ui/RollingAmount'
import { TxRow } from '../../src/activity/TxRow'
import { bsvFigure, groupByDay } from '../../src/activity/format'
import { formatMoney } from '../../src/ui/Money'
import { inSats, useDenomination } from '../../src/state/denomination'
import { useDisplayCurrency } from '../../src/state/displayCurrency'
import { cleanAmount } from '../../src/pay/amount'
import { useActivity } from '../../src/activity/useActivity'
import { useContacts } from '../../src/contacts/useContacts'
import { useRequests } from '../../src/requests/useRequests'
import { useRegistryClient } from '../../src/contacts/useKeyGate'
import { handleLabel } from '../../src/contacts/handles'
import { useOwnDomains } from '../../src/ui/Handle'
import type { KeyCheck } from '../../src/contacts/keyCheck'
import { column } from '../../src/ui/layout'
import { useAppT } from '../../src/i18n'
import { ColumnEdges } from '../../src/ui/ColumnEdges'

const SATS_PER_BSV = 100_000_000

/** The route: it reads a key out of the URL and hands it to the screen. */
export default function ContactRoute() {
  const { key } = useLocalSearchParams<{ key: string }>()
  return <ContactScreen contactKey={key} />
}

/**
 * `inPane` is the second column of a two-pane screen rather than a route of
 * its own: the pane's parent has already paid the top inset, and there is
 * nowhere to go back to, so the header keeps its slot and loses its button.
 */
export function ContactScreen({ contactKey: key, inPane = false }: { contactKey: string; inPane?: boolean }) {
  const t = useAppT()
  const palette = usePalette()
  const large = useLargeText()
  const insets = useSafeAreaInsets()
  const router = useRouter()
  const contacts = useContacts()
  const { items } = useActivity()
  const [requesting, setRequesting] = useState(false)
  const contact = key ? contacts.byKey.get(key.toLowerCase()) : undefined

  // opening a contact checks their handle against the key saved here (a lapse
  // shows as a new label; a new key behind the handle, as a notice)
  const registryClient = useRegistryClient()
  const own = useOwnDomains()
  const [keyCheck, setKeyCheck] = useState<KeyCheck>({ kind: 'ok' })
  const checkKey = contacts.checkKey
  const contactKey = contact?.identityKey
  const contactHandle = contact?.cachedHandle
  useEffect(() => {
    setKeyCheck({ kind: 'ok' })
    if (!registryClient || !contactKey || !contactHandle) return
    let live = true
    const row = contacts.byKey.get(contactKey.toLowerCase())
    void checkKey(registryClient, { paymail: contactHandle, contact: row }).then(r => live && setKeyCheck(r))
    return () => {
      live = false
    }
    // once per contact and handle: the contact list moves under a relabel
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [registryClient, contactKey, contactHandle, checkKey])

  const shared = useMemo(
    () =>
      (items ?? []).filter(
        t => t.counterparty?.kind === 'identityKey' && t.counterparty.value.toLowerCase() === key?.toLowerCase()
      ),
    [items, key]
  )
  const sent = shared.filter(t => !t.incoming && t.sats).reduce((s, t) => s + Math.abs(t.sats ?? 0), 0)
  const received = shared.filter(t => t.incoming && t.sats).reduce((s, t) => s + Math.abs(t.sats ?? 0), 0)
  const groups = groupByDay(shared)

  // What has passed between you, in both faces of the one amount. Which goes
  // big follows Home's hero (src/home/BalanceHero.tsx): the display currency
  // leads, and bitcoin leads only when BitcoinSV *is* the display currency —
  // then the small line is US dollars. A total counted in dollars on Home and
  // in BSV here would be the same money told two ways on one screen.
  const { currency, fromSats, dollarsOf } = useDisplayCurrency()
  // so the figures redraw when the denomination changes under them
  useDenomination()
  const fiatFirst = currency.code !== 'BSV'
  // null until there's a rate, and on testnet, whose coins have no price
  const inFiat = (sats: number): string | null => {
    const worth = fiatFirst ? fromSats(sats) : dollarsOf(sats)
    return worth == null ? null : formatMoney(worth, fiatFirst ? 'usd' : 'dollars')
  }
  const inBtc = (sats: number) => `${formatMoney(sats / SATS_PER_BSV, 'bsv')} ${inSats() ? 'sats' : 'BSV'}`
  const totalParts = (sats: number): { big: string; small: string | null } => {
    const fiat = inFiat(sats)
    return fiatFirst && fiat ? { big: fiat, small: inBtc(sats) } : { big: inBtc(sats), small: fiat }
  }

  if (!contact) {
    return (
      <View style={[styles.root, { backgroundColor: palette.background, paddingTop: inPane ? 0 : insets.top }]}>
        {/* the page this screen is, lifted off the glass either side of it; nothing on a phone, and nothing in a pane (src/ui/ColumnEdges.tsx) */}
        {!inPane && <ColumnEdges />}
        <View style={styles.pad}>
          <PageHeader title={t('activity.contactPage.title')} back={!inPane} />
          {contacts.list !== null && (
            <Text style={[font(400), styles.small, { color: palette.mutedForeground }]}>{t('contact.gone')}</Text>
          )}
        </View>
      </View>
    )
  }

  const toggleFavourite = async () => {
    const next = !contact.favourite
    await contacts.setFavourite(contact.identityKey, next)
    showToast(
      t(next ? 'activity.contactsList.addedToFavourites' : 'activity.contactsList.removedFromFavourites', {
        name: contact.name.split(' ')[0]
      }),
      { type: 'success' }
    )
  }

  return (
    <View style={[styles.root, { backgroundColor: palette.background, paddingTop: inPane ? 0 : insets.top }]}>
      {/* the page this screen is, lifted off the glass either side of it; nothing on a phone, and nothing in a pane (src/ui/ColumnEdges.tsx) */}
      {!inPane && <ColumnEdges />}
      <View style={styles.pad}>
        <PageHeader
          title={t('activity.contactPage.title')}
          back={!inPane}
          action={
            <Pressable
              onPress={() => void toggleFavourite()}
              accessibilityRole="button"
              accessibilityLabel={t(
                contact.favourite
                  ? 'activity.contactsList.removeFromFavourites'
                  : 'activity.contactsList.addToFavourites',
                { name: contact.name }
              )}
              accessibilityState={{ selected: contact.favourite }}
              style={styles.round}
            >
              <Star
                size={18}
                color={contact.favourite ? palette.gold : palette.mutedForeground}
                fill={contact.favourite ? palette.gold : 'none'}
              />
            </Pressable>
          }
        />
      </View>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}>
        <View style={styles.who}>
          <Face
            counterparty={{ kind: 'identityKey', value: contact.identityKey }}
            avatarUrl={contact.cachedAvatarUrl}
            size={72}
          />
          <Text style={[font(700), styles.name, { color: palette.foreground }]}>{contact.name}</Text>
          {contact.cachedHandle ? (
            <Handle
              handle={contact.cachedHandle}
              qualified
              style={[font(400), styles.small, styles.center, { color: palette.mutedForeground }]}
            />
          ) : (
            <Text style={[font(400), styles.small, styles.center, { color: palette.mutedForeground }]}>
              {`${contact.identityKey.slice(0, 10)}…${contact.identityKey.slice(-10)}`}
            </Text>
          )}
        </View>
        {keyCheck.kind === 'changed' && contact.cachedHandle && (
          <View
            testID="key-changed-notice"
            accessibilityRole="alert"
            style={[styles.keyNotice, { backgroundColor: palette.destructive + '14' }]}
          >
            <View style={styles.keyNoticeHead}>
              <AlertTriangle size={16} color={palette.destructive} />
              <Text style={[font(600), styles.small, styles.shrink, { color: palette.destructive }]}>
                {t('activity.contactPage.newKey', { handle: handleLabel(contact.cachedHandle, own) })}
              </Text>
            </View>
            <Text style={[font(400), styles.small, { color: palette.foreground }]}>
              {keyCheck.ownersHandle
                ? t('activity.contactPage.newKeyBodyOwner', {
                    name: contact.name,
                    owner: handleLabel(keyCheck.ownersHandle, own),
                    first: contact.name.split(' ')[0]
                  })
                : t('activity.contactPage.newKeyBody', { first: contact.name.split(' ')[0] })}
            </Text>
          </View>
        )}
        <View style={[styles.buttons, large && styles.stacked]}>
          <View style={[styles.flex, large && styles.unflex]}>
            <GlassButton
              fill
              label={t('activity.contactPage.send')}
              icon={<ArrowUpRight size={18} color={palette.goldForeground} />}
              onPress={() => router.push({ pathname: '/send', params: { to: contact.identityKey } })}
            />
          </View>
          <View style={[styles.flex, large && styles.unflex]}>
            <GlassButton
              variant="outline"
              fill
              label={t('activity.contactPage.request')}
              icon={<HandCoins size={18} color={palette.foreground} />}
              onPress={() => setRequesting(true)}
            />
          </View>
        </View>
        {/* One card, not two. The two figures are halves of a single fact —
            what has passed between you and this person — and two cards side
            by side read as two unrelated numbers that happen to be adjacent.
            A rule between them separates the halves without separating the
            thought. */}
        <View style={[styles.totals, large && styles.stacked, { backgroundColor: palette.card, boxShadow: `0 0 0 1px ${palette.border}` }]}>
          {[
            { id: 'sent', l: t('activity.contactPage.youSent'), v: sent, positive: false },
            { id: 'received', l: t('activity.contactPage.youReceived'), v: received, positive: true }
          ].map((row, i) => {
            const { big, small } = totalParts(row.v)
            return (
              <React.Fragment key={row.id}>
                {i > 0 && <View style={[styles.totalsRule, large && styles.totalsRuleLarge, { backgroundColor: palette.border }]} />}
                <View style={[styles.total, large && styles.unflex]}>
                  <Text style={[font(400), styles.xs, { color: palette.mutedForeground }]}>{row.l}</Text>
                  <Text
                    style={[
                      font(600),
                      styles.totalValue,
                      { color: row.positive && row.v ? palette.positive : palette.foreground }
                    ]}
                  >
                    {big}
                  </Text>
                  {!!small && (
                    <Text style={[font(400), styles.totalAlt, { color: palette.mutedForeground }]}>{small}</Text>
                  )}
                </View>
              </React.Fragment>
            )
          })}
        </View>
        {groups.length === 0 ? (
          <Text style={[font(400), styles.small, styles.center, styles.none, { color: palette.mutedForeground }]}>
            {t('contact.noPayments')}
          </Text>
        ) : (
          groups.map(g => (
            <View key={g.label}>
              <Text style={[font(600), styles.day, { color: palette.mutedForeground }]}>{g.label.toUpperCase()}</Text>
              <View style={[styles.card, { backgroundColor: palette.card, boxShadow: `0 0 0 1px ${palette.border}` }]}>
                {g.items.map(tx => (
                  <TxRow key={tx.id} tx={tx} />
                ))}
              </View>
            </View>
          ))
        )}
      </ScrollView>
      <RequestSheet
        open={requesting}
        onOpenChange={setRequesting}
        identityKey={contact.identityKey}
        name={contact.name}
        avatarUrl={contact.cachedAvatarUrl}
      />
    </View>
  )
}

/**
 * Request from a contact: an amount and what it's for. It reaches their
 * BSV Wallet and waits in both activities until it's paid
 * (src/requests); with no message box, the pay link is shared instead
 * (decision 9). Once sent, the sheet says so (the prototype's RequestDialog:
 * their face, the amount, Done).
 */
function RequestSheet({
  open,
  onOpenChange,
  identityKey,
  name,
  avatarUrl
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  identityKey: string
  name: string
  avatarUrl?: string
}) {
  const t = useAppT()
  const palette = usePalette()
  const { t: coreT } = useTranslation()
  const { managers, adminOriginator, selectedNetwork } = useWallet()
  const { messageBoxUrl } = useMessageBoxConfig(coreT, selectedNetwork)
  const requests = useRequests()
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  // the request that just went, in sats: the sheet shows it sent
  const [sent, setSent] = useState(0)
  // a fresh form every time the sheet reopens (set while rendering, as React suggests)
  const [wasOpen, setWasOpen] = useState(open)
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) {
      setSent(0)
      setAmount('')
      setNote('')
    }
  }
  const first = name.split(' ')[0]
  const value = parseFloat(amount)
  const sats = Number.isFinite(value) && value > 0 ? Math.round(value * SATS_PER_BSV) : 0
  const request = async () => {
    if (!sats || busy) return
    setBusy(true)
    try {
      const r = await managers.permissionsManager?.getPublicKey({ identityKey: true }, adminOriginator)
      if (!r) return
      const box = messageBoxUrl && messageBoxUrl !== NO_MESSAGE_BOX ? messageBoxUrl : undefined
      const link = peerPayLinkFor(r.publicKey, sats, box)
      if (requests.ready) {
        await requests.ask({ to: identityKey, name, units: sats, note, link })
        setSent(sats)
        return
      }
      await Share.share({ message: t('activity.contactPage.shareRequest', { amount: bsvFigure(sats), link }) }).catch(
        () => {}
      )
      onOpenChange(false)
      setAmount('')
      setNote('')
    } catch {
      showToast(t('activity.contactPage.requestFailed'), { type: 'error' })
    } finally {
      setBusy(false)
    }
  }
  if (sent)
    return (
      <BottomSheet open={open} onOpenChange={onOpenChange} title={t('activity.contactPage.sentTitle')}>
        {/* flex-col items-center gap-3 py-4 */}
        <View style={styles.sent}>
          <Face counterparty={{ kind: 'identityKey', value: identityKey }} avatarUrl={avatarUrl} size={64} />
          <View style={styles.sentAmount}>
            <RaisedAmount
              figure={bsvFigure(sent)}
              mark={sz => <BsvMark size={sz} />}
              size={36}
              color={palette.foreground}
            />
          </View>
          <BalancedText style={[font(400), styles.sentText, { color: palette.mutedForeground }]}>
            {t('activity.contactPage.sentBody', { name: first })}
          </BalancedText>
          <View style={styles.sentDone}>
            <GlassButton label={t('common.done')} onPress={() => onOpenChange(false)} />
          </View>
        </View>
      </BottomSheet>
    )
  return (
    <BottomSheet
      open={open}
      onOpenChange={onOpenChange}
      title={t('activity.contactPage.requestFrom', { name: first })}
      description={
        requests.ready ? t('activity.contactPage.getsItInWallet', { name: first }) : t('activity.contactPage.getsALink')
      }
    >
      <FieldBox style={styles.requestAmount}>
        <TextInput
          value={amount}
          onChangeText={v => setAmount(cleanAmount(v, 8))}
          placeholder="0"
          placeholderTextColor={palette.mutedForeground + '80'}
          keyboardType="decimal-pad"
          autoFocus
          accessibilityLabel={t('activity.contactPage.amountLabel')}
          style={[font(800), styles.bigAmount, { color: palette.foreground }]}
        />
        <Text
          style={[font(800), styles.bigUnit, { color: sats ? palette.foreground : palette.mutedForeground + '80' }]}
        >
          BSV
        </Text>
      </FieldBox>
      {requests.ready && (
        <TextInput
          value={note}
          onChangeText={setNote}
          placeholder={t('activity.contactPage.notePlaceholder')}
          placeholderTextColor={palette.mutedForeground}
          accessibilityLabel={t('activity.contactPage.noteLabel')}
          maxLength={120}
          style={[
            font(400),
            styles.note,
            { color: palette.foreground, backgroundColor: palette.card, boxShadow: `0 0 0 1px ${palette.border}` }
          ]}
        />
      )}
      <GlassButton
        label={
          busy
            ? t('activity.contactPage.sending')
            : sats
              ? t('activity.contactPage.requestAmount', { amount: bsvFigure(sats) })
              : t('activity.contactPage.enterAmount')
        }
        disabled={!sats || busy}
        onPress={() => void request()}
      />
    </BottomSheet>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  pad: { paddingHorizontal: 16 },
  content: { ...column, paddingHorizontal: 16, gap: 16 },
  flex: { flex: 1 },
  round: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  who: { alignItems: 'center', gap: 8, paddingVertical: 16 },
  name: { paddingTop: 4, fontSize: 20, lineHeight: 28, letterSpacing: -0.5 },
  small: { fontSize: 14, lineHeight: 20 },
  xs: { fontSize: 12, lineHeight: 16 },
  center: { textAlign: 'center', alignSelf: 'stretch' },
  buttons: { flexDirection: 'row', alignItems: 'stretch', gap: 8 },
  // at large text two side-by-side blocks stack: each would get half a line for its words
  stacked: { flexDirection: 'column' },
  // flex: 1 in a column of unknown height would collapse it
  unflex: { flexGrow: 0, flexBasis: 'auto' },
  shrink: { flexShrink: 1 },
  keyNotice: { gap: 6, borderRadius: radii['2xl'], paddingHorizontal: 16, paddingVertical: 12 },
  keyNoticeHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  totals: { flexDirection: 'row', borderRadius: radii['2xl'] },
  total: { flex: 1, minWidth: 0, paddingHorizontal: 16, paddingVertical: 12 },
  // inset top and bottom, so it divides the figures rather than cutting the card in two
  totalsRule: { width: StyleSheet.hairlineWidth, marginVertical: 10 },
  totalsRuleLarge: { width: 'auto', height: StyleSheet.hairlineWidth, marginVertical: 0, marginHorizontal: 16 },
  totalValue: { fontSize: 18, lineHeight: 26, fontVariant: ['tabular-nums'] },
  totalAlt: { fontSize: 12, lineHeight: 18, fontVariant: ['tabular-nums'] },
  none: { paddingVertical: 40 },
  day: { paddingBottom: 6, paddingLeft: 4, fontSize: 11, lineHeight: 16, letterSpacing: 1.6 },
  card: { borderRadius: radii['3xl'], padding: 4 },
  requestAmount: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center', gap: 8, paddingVertical: 8 },
  // no lineHeight on a big TextInput: iOS clips the tops of the figures to it; a height instead
  bigAmount: { minWidth: 30, fontSize: 48, minHeight: 62, letterSpacing: -1.2, padding: 0, textAlign: 'center' },
  bigUnit: { fontSize: 48, lineHeight: 56, letterSpacing: -1.2 },
  sent: { alignItems: 'center', gap: 12, paddingVertical: 16 },
  sentAmount: { paddingTop: 4 },
  sentText: { width: '100%', maxWidth: 240, textAlign: 'center', fontSize: 14, lineHeight: 22.75 },
  sentDone: { alignSelf: 'stretch', marginTop: 8, ...column },
  note: { minHeight: 48, borderRadius: 16, paddingHorizontal: 16, paddingVertical: 12, fontSize: 15, lineHeight: 20 }
})
