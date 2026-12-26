// A payment as a square picture to send someone, where the PDF receipt
// (src/activity/receipt.ts) is made for filing rather than forwarding: the
// face, the amount large, what it was for, and the state the payment is
// actually in.
//
// Drawn at any width, as the printer's labels are (src/print/LabelView.tsx):
// at BASE for a preview, at the PNG's own size out of sight to be captured
// (src/activity/shareCard.tsx). Everything on it comes from the payment's own
// row, so a payment that hasn't settled says so (decision 15) — a card never
// shows a tick the wallet hasn't earned.
//
// The handle in the top corner is this wallet's own: forwarded on, the card
// carries the way to pay the person it came from.
import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react-native'
import { font, usePalette } from '../theme'
import { radii } from '../theme/tokens'
import { BsvMark, DefaultBsvMark } from '../ui/BsvMark'
import { CoinMark } from '../ui/CoinMark'
import { Coin } from '../ui/Coin'
import { Face } from '../ui/Face'
import { Handle } from '../ui/Handle'
import { RaisedAmount } from '../ui/RollingAmount'
import { isHandle } from '../contacts/handles'
import { bsvFigure, whenLabel } from './format'
import { inSats } from '../state/denomination'
import { formatSatsExact } from '../ui/moneyFormat'
import type { ActivityItem } from './items'
import { useAppT } from '../i18n'

/** The design's own width in points; every size on the card is a share of it. */
export const BASE = 360

export interface PaymentCardProps {
  tx: ActivityItem
  /** the other side, as this wallet knows them (left out when it doesn't) */
  who?: string
  /** their photo, when there is one */
  avatarUrl?: string
  /** this wallet's own handle, for the corner */
  mine?: string
  width?: number
}

export function PaymentCard({ tx, who, avatarUrl, mine, width = BASE }: PaymentCardProps) {
  const t = useAppT()
  const palette = usePalette()
  const s = (n: number) => (n * width) / BASE
  const settled = tx.status.tone === 'settled'
  // paying everything hands in a figure the core reported, as a "BSV token"
  // row (app/send.tsx): it's BSV, and wears the mark rather than its ticker
  const token = tx.token && tx.token.unit !== 'BSV' ? tx.token : undefined
  // the card is the record of the payment someone keeps, so satoshis are
  // spelled out here: "12,313", never the "12.3k" a list can afford
  const sats = inSats() && !tx.token
  const figure = tx.token
    ? tx.token.figure.replace(/^[+−-]/, '')
    : sats
      ? formatSatsExact(tx.sats ?? 0)
      : bsvFigure(Math.abs(tx.sats ?? 0))
  // a dollar stablecoin wears its coin; any other token writes its ticker
  const stable = token && /usd/i.test(token.unit)
  const Arrow = tx.incoming ? ArrowDownLeft : ArrowUpRight
  const muted = [font(400), { fontSize: s(13), lineHeight: s(18), color: palette.mutedForeground }]

  return (
    <View style={{ width, height: width, backgroundColor: palette.background, padding: s(20) }} collapsable={false}>
      <View
        style={{
          flex: 1,
          backgroundColor: palette.card,
          borderRadius: s(radii['3xl']),
          padding: s(22),
          boxShadow: `0 0 0 ${s(2)}px ${palette.ink}`,
          justifyContent: 'space-between'
        }}
      >
        {/* the wallet it was made in, and whose it is: a masthead, so neither
            line has to share the card's width with the other */}
        <View style={{ gap: s(2) }}>
          <View style={[styles.row, { gap: s(7) }]}>
            {/* always the BitcoinSV mark: the brand line isn't the chosen app icon */}
            <DefaultBsvMark size={s(19)} />
            <Text
              style={[
                font(800),
                { fontSize: s(14), lineHeight: s(19), letterSpacing: -s(0.3), color: palette.foreground }
              ]}
            >
              BSV Wallet
            </Text>
          </View>
          {!!mine && (
            <Handle
              handle={mine}
              peer={false}
              style={[font(500), { fontSize: s(12), lineHeight: s(17), color: palette.mutedForeground }]}
            />
          )}
        </View>

        {/* who, how much, and what it was for */}
        <View style={[styles.middle, { gap: s(10) }]}>
          {tx.counterparty && tx.counterparty.kind !== 'txid' ? (
            <Face counterparty={tx.counterparty} avatarUrl={avatarUrl} size={s(60)} />
          ) : (
            <Coin size={s(60)} icon={<Arrow size={s(46)} color={palette.foreground} />} />
          )}
          <Text style={[font(600), { fontSize: s(13), lineHeight: s(18), color: palette.mutedForeground }]}>
            {t(tx.incoming ? 'activity.payment.received' : 'activity.payment.sent')}
          </Text>
          <RaisedAmount
            sign={tx.incoming ? '+' : '−'}
            figure={figure}
            unit={token && !stable ? token.unit : sats ? 'sats' : undefined}
            mark={
              token
                ? stable
                  ? m => <CoinMark coin={{ kind: 'token', ticker: token.unit }} size={m} />
                  : undefined
                : sats
                  ? undefined
                  : m => <BsvMark size={m} />
            }
            size={s(40)}
            color={tx.incoming ? palette.positive : palette.foreground}
          />
          {!!who && (
            <View style={[styles.row, styles.shrink, { gap: s(5) }]}>
              <Text style={[muted, styles.fixed]}>{t(tx.incoming ? 'activity.card.from' : 'activity.card.to')}</Text>
              {isHandle(who) ? (
                <View style={styles.shrink}>
                  <Handle
                    handle={who}
                    style={[font(600), { fontSize: s(13), lineHeight: s(18), color: palette.foreground }]}
                  />
                </View>
              ) : (
                <Text
                  numberOfLines={1}
                  style={[font(600), styles.shrink, { fontSize: s(13), lineHeight: s(18), color: palette.foreground }]}
                >
                  {who}
                </Text>
              )}
            </View>
          )}
          {!!tx.note && (
            <Text numberOfLines={2} style={[muted, styles.center, { maxWidth: s(250) }]}>
              {t('activity.card.note', { note: tx.note })}
            </Text>
          )}
        </View>

        {/* its state, in the core's own words, and when it happened */}
        <View style={[styles.middle, { gap: s(9) }]}>
          <View
            style={{
              borderRadius: s(radii.lg),
              paddingHorizontal: s(12),
              paddingVertical: s(6),
              backgroundColor: settled ? palette.foreground + '1a' : palette.secondary
            }}
          >
            <Text
              style={[
                font(600),
                { fontSize: s(13), lineHeight: s(18), color: settled ? palette.foreground : palette.mutedForeground }
              ]}
            >
              {tx.statusText}
            </Text>
          </View>
          {!!tx.createdAt && (
            <Text style={[muted, { fontSize: s(12), lineHeight: s(17) }]}>{whenLabel(tx.createdAt)}</Text>
          )}
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', minWidth: 0, maxWidth: '100%' },
  shrink: { flexShrink: 1, minWidth: 0 },
  fixed: { flexShrink: 0 },
  middle: { alignItems: 'center' },
  center: { textAlign: 'center' }
})
