// The nearby payer's confirm, in this app's own style (Send Payment's confirm
// step, app/send.tsx). The core's NearbyFlow still owns the payment: it hands
// this the figures, the link's state and the actions (NearbyConfirm), and
// takes over again once Send is pressed.
import React, { useState } from 'react'
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Radio, User } from 'lucide-react-native'
import { Face } from '../ui/Face'
import { useSpendableBalance, type NearbyConfirm as Confirm } from '@bsv/expo-wallet-toolbox/ui'
import { parseTokenAmount } from '@bsv/expo-wallet-toolbox/ui/tokenFormat'
import { font, useLargeText, usePalette } from '../theme'
import { TextInput } from '../ui/TextInput'
import { FieldBox } from '../ui/FieldBox'
import { PageHeader } from '../ui/PageHeader'
import { GlassButton } from '../ui/GlassButton'
import { CoinMark } from '../ui/CoinMark'
import { CoinButton } from './CoinButton'
import { RaisedAmount } from '../ui/RollingAmount'
import { BalancedText } from '../ui/BalancedText'
import { useFocusRing } from '../ui/focusRing'
import { AmountInput } from './AmountInput'
import { cleanAmount, plainTokenFigure } from './amount'
import { bsvFigure } from '../activity/format'
import { useDisplayCurrency } from '../state/displayCurrency'
import { useAmountUnit } from '../state/amountUnit'
import { canTypeMoney, convertFigure, moneyFigure, moneyFromSats, satsFromMoney } from './fiatEntry'
import { SEND_ALL_SATS, offerAll, shownSats } from './sendAll'
import { haptics } from '../ui/haptics'
import { column } from '../ui/layout'
import { useAppRich, useAppT } from '../i18n'

const SATS_PER_BSV = 100_000_000

export function NearbyConfirm({ c }: { c: Confirm }) {
  const t = useAppT()
  const rich = useAppRich()
  const palette = usePalette()
  const large = useLargeText()
  const insets = useSafeAreaInsets()
  const spendable = useSpendableBalance()
  const display = useDisplayCurrency()
  // BSV or money in the amount field, as on Pay (src/state/amountUnit.ts)
  const unitPref = useAmountUnit()
  const descRing = useFocusRing(palette, '0 0 0 1px transparent')
  // an open request: the payer's own figure, as typed
  const [raw, setRaw] = useState('')

  const asset = c.asset
  const coin = asset ? ({ kind: 'token', ticker: asset.ticker } as const) : ({ kind: 'bsv' } as const)
  // on a token session the figures are exact bigints; `amount` is 0 there
  const figureOf = (units: number | bigint) =>
    typeof units === 'bigint' ? plainTokenFigure(units, asset?.decimals ?? 0) : bsvFigure(units)
  // a send-all is the core's send-max amount: what shows is the balance it was asked of
  const paying = asset ? (c.units ?? 0n) : shownSats(c.amount)
  const amountText = paying > 0 ? `${figureOf(paying)} ${asset?.ticker ?? 'BSV'}` : '—'
  const available = asset ? (c.holding ?? null) : spendable
  const availableText =
    available === null || available === undefined ? '…' : `${figureOf(available)} ${asset?.ticker ?? 'BSV'}`
  const fixed = asset ? c.fixedUnits : c.fixedAmount

  // the figure can be typed in money instead, which the mark beside it
  // switches; what the flow is handed is satoshis either way
  const perBsv = display.fromSats(SATS_PER_BSV)
  const moneyOk = !asset && canTypeMoney(perBsv, display.currency.code)
  const inFiat = moneyOk && unitPref.fiat
  const satsOfFigure = (figure: string) => {
    const n = parseFloat(figure)
    if (inFiat) return satsFromMoney(n, perBsv as number) || undefined
    return Number.isFinite(n) && n > 0 ? Math.round(n * SATS_PER_BSV) : undefined
  }
  const type = (v: string) => {
    const next = cleanAmount(v, inFiat ? display.currency.decimals : asset ? asset.decimals : 8)
    setRaw(next)
    // a figure typed over "send all" is a figure again
    if (asset) c.setAmount(parseTokenAmount(next, asset.decimals) ?? undefined)
    else c.setAmount(satsOfFigure(next))
  }
  // Everything, less the network's fee: BSV on an open request only. A figure
  // they named is theirs, and a token has no send-max amount (its holding is
  // exact, and typed). The field takes the balance in the unit it is written
  // in; the core takes its send-max amount and reads back what was paid.
  const canSendAll = !asset && fixed === undefined && typeof spendable === 'number' && spendable > 0
  const sendAll = () => {
    if (!canSendAll) return
    haptics.tap()
    const worth = inFiat && perBsv != null ? moneyFromSats(spendable, perBsv) : null
    setRaw(worth != null ? moneyFigure(worth, display.currency.decimals) : bsvFigure(spendable))
    offerAll(spendable)
    c.setAmount(SEND_ALL_SATS)
  }
  const switchUnit = () => {
    if (!moneyOk || perBsv == null) return
    const next = convertFigure(raw, { toMoney: !inFiat, perBsv, decimals: display.currency.decimals })
    setRaw(next)
    unitPref.toggle()
  }
  /** what's typed, the other way round: money under bitcoin, bitcoin under money */
  const converse = () => {
    const n = parseFloat(raw)
    if (!Number.isFinite(n) || n <= 0 || perBsv == null) return null
    // BitcoinSV as the display currency (and testnet, which is always shown in
    // it) has no money to convert to: fromSats is then just BSV again
    if (display.currency.code === 'BSV') return null
    if (inFiat) return `${bsvFigure(satsFromMoney(n, perBsv))} BSV`
    const worth = n * perBsv
    return display.currency.after
      ? `${worth.toFixed(display.currency.decimals)}${display.currency.symbol}`
      : `${display.currency.symbol}${worth.toFixed(display.currency.decimals)}`
  }

  return (
    <KeyboardAvoidingView
      behavior="padding"
      style={[styles.root, { backgroundColor: palette.background, paddingTop: insets.top }]}
    >
      <View style={styles.pad}>
        <PageHeader title={t('pay.nearby.title')} onBack={c.cancel} />
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.confirm}>
        {/* who */}
        <View style={styles.party}>
          {/* whoever the scanned code belongs to, as the face they carry
              everywhere else in the wallet (src/ui/Face): a sigil of their
              identity key, so the person being paid is recognisable here and
              in Activity afterwards rather than a generic head */}
          {c.recipient.identityKey ? (
            <View style={styles.faceRing}>
              <Face counterparty={{ kind: 'identityKey', value: c.recipient.identityKey }} size={72} />
            </View>
          ) : (
            <View style={[styles.face, { backgroundColor: palette.secondary }]}>
              <User size={30} color={palette.mutedForeground} />
            </View>
          )}
          <Text numberOfLines={1} style={[font(600), styles.body15, { color: palette.foreground }]}>
            {c.recipient.name}
          </Text>
          {!!c.recipient.detail && (
            <Text numberOfLines={1} style={[font(400), styles.xs, { color: palette.mutedForeground }]}>
              {c.recipient.detail}
            </Text>
          )}
        </View>

        {/* how much: theirs when they named it, otherwise yours to type */}
        <View style={styles.confirmAmount}>
          {fixed !== undefined ? (
            <RaisedAmount
              figure={figureOf(fixed)}
              unit={asset?.ticker}
              mark={asset ? undefined : m => <CoinMark coin={coin} size={m} />}
              size={48}
              color={palette.foreground}
            />
          ) : (
            <>
              <View style={styles.amountRow}>
                <AmountInput
                  value={raw}
                  onChange={type}
                  size={48}
                  accessibilityLabel={t('pay.nearby.amountIn', {
                    unit: inFiat ? display.currency.code : (asset?.ticker ?? 'BSV')
                  })}
                  autoFocus
                />
                {/* the unit the figure is written in: tap it to switch */}
                <CoinButton
                  coin={inFiat ? { kind: 'money', symbol: display.currency.symbol, code: display.currency.code } : coin}
                  size={40}
                  badge={moneyOk}
                  badgeIcon="swap"
                  onPress={switchUnit}
                  accessibilityLabel={
                    moneyOk
                      ? t('pay.amount.switchTo', { unit: inFiat ? 'BSV' : display.currency.code })
                      : t('pay.amount.currency', { unit: asset?.ticker ?? 'BSV' })
                  }
                  testID="nearby-unit"
                />
              </View>
              {!!converse() && (
                <Text style={[font(400), styles.small, styles.center, { color: palette.mutedForeground }]}>
                  ≈ {converse()}
                </Text>
              )}
            </>
          )}
          {!!c.tipText && (
            <Text style={[font(400), styles.small, styles.center, { color: palette.mutedForeground }]}>
              {c.tipText}
            </Text>
          )}
          {/* underlined, as on Pay: tap it to send it all, less the network's fee */}
          {canSendAll ? (
            <Pressable
              onPress={sendAll}
              accessibilityRole="button"
              accessibilityLabel={t('pay.nearby.sendAllLabel', { available: availableText })}
              hitSlop={8}
            >
              <Text
                style={[font(400), styles.small, styles.center, styles.paidFrom, { color: palette.mutedForeground }]}
              >
                {rich(
                  'pay.nearby.paidFromAll',
                  { u: c => <Text style={styles.sendAll}>{c}</Text> },
                  { available: availableText }
                )}
              </Text>
            </Pressable>
          ) : (
            <Text style={[font(400), styles.small, styles.center, styles.paidFrom, { color: palette.mutedForeground }]}>
              {t('pay.nearby.paidFrom', { ticker: asset?.ticker ?? 'BSV', available: availableText })}
            </Text>
          )}
        </View>

        {/* what it's for: travels with the payment */}
        <FieldBox style={[styles.description, { backgroundColor: palette.card }, descRing.style]}>
          <TextInput
            value={c.note}
            onChangeText={c.setNote}
            {...descRing.handlers}
            placeholder={t('pay.nearby.descriptionPlaceholder')}
            placeholderTextColor={palette.mutedForeground}
            accessibilityLabel={t('pay.nearby.description')}
            maxLength={120}
            style={[font(400), styles.descriptionInput, { color: palette.foreground }]}
          />
        </FieldBox>

        <View style={styles.details}>
          {[
            { l: t('pay.nearby.fee'), v: t('pay.nearby.feeValue') },
            { l: t('pay.nearby.total'), v: amountText },
            { l: t('pay.nearby.arrives'), v: t('pay.nearby.arrivesValue') }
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

        {/* the link to their phone */}
        {c.presence && (
          <View style={styles.presence} accessibilityRole="text">
            <Radio size={16} color={c.presence.state === 'qr' ? palette.mutedForeground : palette.positive} />
            <Text style={[font(400), styles.small, styles.presenceLabel, { color: palette.mutedForeground }]}>
              {c.presence.label}
            </Text>
          </View>
        )}

        {c.advisories.length > 0 && (
          <View style={[styles.advisory, { backgroundColor: palette.secondary }]}>
            {c.advisories.map(a => (
              <BalancedText key={a} style={[font(400), styles.small, { color: palette.foreground }]}>
                {a}
              </BalancedText>
            ))}
            {c.openSettings && (
              <Pressable onPress={c.openSettings} accessibilityRole="button" hitSlop={8}>
                <Text style={[font(600), styles.small, { color: palette.goldDeep }]}>{t('common.openSettings')}</Text>
              </Pressable>
            )}
          </View>
        )}
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <GlassButton size="lg" label={t('pay.nearby.send')} disabled={!c.canSend} onPress={c.send} />
      </View>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  pad: { paddingHorizontal: 16 },
  confirm: { gap: 20, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 16 },
  party: { alignItems: 'center', gap: 4, paddingTop: 8 },
  face: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  faceRing: { marginBottom: 6 },
  confirmAmount: { alignItems: 'center', gap: 4 },
  amountRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  paidFrom: { paddingTop: 4 },
  sendAll: { textDecorationLine: 'underline' },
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
  presence: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  presenceLabel: { flexShrink: 1 },
  advisory: { gap: 6, borderRadius: 16, padding: 14 },
  footer: { gap: 8, paddingHorizontal: 16, paddingTop: 12, ...column },
  small: { fontSize: 14, lineHeight: 20 },
  xs: { fontSize: 12, lineHeight: 16 },
  body15: { fontSize: 15, lineHeight: 20 },
  center: { textAlign: 'center', alignSelf: 'stretch' }
})
