// The prototype's TxRow (components/tx-row.tsx): the face on the other side
// (or the payment's direction), who, when and what for, and the signed
// amount, green coming in. A payment still on its way says so, in the
// core's own words for its state.
import React from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react-native'
import { font, radii, useIsDark, usePalette } from '../theme'
import { Face } from '../ui/Face'
import { useOpenPayment } from './openPayment'
import { SkeletonBar } from '../ui/Skeleton'
import { bsvFigure, timeLabel } from './format'
import { inSats, useDenomination } from '../state/denomination'
import { useDisplayCurrency } from '../state/displayCurrency'
import { moneyIn } from '../state/currencies'
import { formatSats } from '../ui/moneyFormat'
import type { ActivityItem } from './useActivity'
import { useAppT } from '../i18n'

export function txSubtitle(tx: ActivityItem): string {
  const parts = [tx.createdAt ? timeLabel(tx.createdAt) : null]
  if (tx.pending || tx.status.tone === 'failed') parts.push(tx.statusText)
  parts.push(tx.note ?? (tx.token ? tx.token.unit : 'BSV'))
  return parts.filter(Boolean).join(' · ')
}

/**
 * A row's amount: a token in its own units, bitcoin in whichever denomination
 * is set. A row is a glance down a list, so satoshis are shortened here —
 * the payment's own page and its receipt spell them out.
 *
 * `inMoney` converts satoshis to the display currency. Given, the row is
 * written in money instead: a wallet whose balance is counted in dollars
 * should have its payments counted the same way rather than making the
 * person convert each line in their head.
 *
 * It is handed in rather than read here for two reasons. The rate lives in a
 * React context, and this function is also what a search matches against
 * (app/activity/index.tsx) — where the bitcoin figure is what people type.
 *
 * Which rate: today's. A row is a glance at what a payment is worth, and the
 * rule this app already keeps (src/state/rateSnapshot.ts) is about documents
 * — "a receipt that converts an old payment at today's rate is worse than one
 * that converts nothing: it looks like a record and isn't". A row is not a
 * record, and the receipt behind it still converts at the rate of its day.
 */
export function txAmountParts(
  tx: ActivityItem,
  inMoney?: (sats: number) => string | null
): { figure: string; unit: string } {
  if (tx.token) return { figure: tx.token.figure, unit: tx.token.unit }
  const sats = tx.sats ?? 0
  const sign = sats > 0 ? '+' : sats < 0 ? '−' : ''
  // null while the rate is still coming, and on testnet, whose coins have no
  // price: bitcoin then, rather than a figure that is not true yet
  const money = inMoney?.(Math.abs(sats))
  if (money != null) return { figure: `${sign}${money}`, unit: '' }
  return inSats()
    ? { figure: `${sign}${formatSats(sats)}`, unit: 'sats' }
    : { figure: `${sign}${bsvFigure(sats)}`, unit: 'BSV' }
}

/** The two together, for anywhere it is said rather than shown: a toast, a search. */
export function txAmount(tx: ActivityItem): string {
  const { figure, unit } = txAmountParts(tx)
  return `${figure} ${unit}`
}

export function TxRow({ tx }: { tx: ActivityItem }) {
  const palette = usePalette()
  // so a row redraws when the denomination changes under it
  useDenomination()
  // Money up front when the wallet counts in money — the same condition that
  // puts the display currency big on Home's hero (src/home/BalanceHero.tsx):
  // BitcoinSV as the display currency means bitcoin is the unit, not a
  // conversion of it.
  const { currency, fromSats } = useDisplayCurrency()
  const inMoney = (sats: number) => {
    const worth = fromSats(sats)
    return worth == null ? null : moneyIn(worth, currency)
  }
  const amount = txAmountParts(tx, currency.code === 'BSV' ? undefined : inMoney)
  const dark = useIsDark()
  // a push on a phone, a selection beside the list on a tablet
  const open = useOpenPayment()
  const Icon = tx.incoming ? ArrowDownLeft : ArrowUpRight
  const failed = tx.status.tone === 'failed'
  return (
    <Pressable
      onPress={() => open(tx.id)}
      accessibilityRole="button"
      accessibilityLabel={`${tx.title}, ${txAmount(tx)}, ${txSubtitle(tx)}`}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: palette.secondary + '99' }]}
    >
      {({ pressed }) => (
        <>
          {tx.counterparty && tx.counterparty.kind !== 'txid' ? (
            <Face counterparty={tx.counterparty} size={40} />
          ) : (
            // fills white (black in dark) as the row greys, like the Settings
            // tiles (tx-row.tsx: group-active:bg-white dark:group-active:bg-black)
            <Animated.View
              style={[
                styles.glyph,
                {
                  borderColor: palette.foreground + '33',
                  backgroundColor: pressed ? (dark ? '#000000' : '#ffffff') : 'transparent',
                  transitionProperty: 'backgroundColor',
                  transitionDuration: 150
                }
              ]}
            >
              <Icon size={18} color={palette.foreground} />
            </Animated.View>
          )}
          <View style={styles.middle}>
            <Text numberOfLines={1} style={[font(500), styles.title, { color: palette.foreground }]}>
              {tx.title}
            </Text>
            <Text
              numberOfLines={1}
              style={[font(400), styles.sub, { color: failed ? palette.destructive : palette.mutedForeground }]}
            >
              {txSubtitle(tx)}
            </Text>
          </View>
          {/* the figure carries whether money came in; the ticker after it
              doesn't, so it keeps the ordinary colour */}
          <Text
            style={[
              font(600),
              styles.amount,
              { color: failed ? palette.mutedForeground : tx.incoming ? palette.positive : palette.foreground },
              failed && styles.struck
            ]}
          >
            {amount.figure}
            {!!amount.unit && (
              <Text style={{ color: failed ? palette.mutedForeground : palette.foreground }}> {amount.unit}</Text>
            )}
          </Text>
        </>
      )}
    </Pressable>
  )
}

/**
 * Placeholder rows while payments load (lazy-tx-list.tsx): a circle and two
 * bars where the face and words go, one where the amount goes, pulsing.
 */
export function TxRowSkeleton({ count = 3 }: { count?: number }) {
  const t = useAppT()
  const bar = (style: object) => <SkeletonBar style={style} />
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={t('activity.list.loading')}>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={styles.skeleton}>
          {bar(styles.skCircle)}
          <View style={styles.skLines}>
            {bar(styles.skTitle)}
            {bar(styles.skSub)}
          </View>
          {bar(styles.skAmount)}
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  skeleton: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12, paddingVertical: 12 },
  skCircle: { width: 40, height: 40, borderRadius: 20 },
  skLines: { flex: 1, gap: 6 },
  skTitle: { height: 12, width: '40%', borderRadius: 999 },
  skSub: { height: 10, width: '25%', borderRadius: 999 },
  skAmount: { height: 12, width: 56, borderRadius: 999 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: radii.xl,
    paddingHorizontal: 12,
    paddingVertical: 12
  },
  glyph: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  middle: { flex: 1, minWidth: 0 },
  title: { fontSize: 14, lineHeight: 20 },
  sub: { fontSize: 12, lineHeight: 16 },
  // flexShrink 0: the words on the left give way, the figure is never broken
  amount: { flexShrink: 0, fontSize: 14, lineHeight: 20, textAlign: 'right', fontVariant: ['tabular-nums'] },
  struck: { textDecorationLine: 'line-through' }
})
