// The nearby payer's steps after Confirm, in this app's own style (Send
// Payment's screens, app/send.tsx): sending over the radio, the show-a-code
// fallback, done, and the dead end where it didn't go through; and the payee's
// "payment received". The core's NearbyFlow owns the payment and hands each one
// its figures and actions (NearbySending, NearbyShowCode, NearbyDone,
// NearbyFailed, NearbyReceived).
import React, { useEffect } from 'react'
import { ActivityIndicator, Modal, ScrollView, StyleSheet, Text, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Check, Clock, Radio, RefreshCw, Settings, Stethoscope, TriangleAlert, User } from 'lucide-react-native'
import { sounds } from '@bsv/expo-wallet-toolbox'
import type {
  NearbyDone,
  NearbyFailed,
  NearbyReceived,
  NearbySending,
  NearbyShowCode
} from '@bsv/expo-wallet-toolbox/ui'
import { font, usePalette } from '../theme'
import { PageHeader } from '../ui/PageHeader'
import { GlassButton } from '../ui/GlassButton'
import { BsvMark } from '../ui/BsvMark'
import { RaisedAmount } from '../ui/RollingAmount'
import { BalancedText } from '../ui/BalancedText'
import { enter, useReducedMotion } from '../ui/motion'
import { bsvFigure } from '../activity/format'
import { haptics } from '../ui/haptics'
import { PayFailedArt } from '../art/PayFailedArt'
import { Face } from '../ui/Face'
import { useAppRich, useAppT } from '../i18n'
import { column } from '../ui/layout'
import { failureCopy, nearbyCause } from './failureCopy'
import { plainTokenFigure } from './amount'
import { shownSats } from './sendAll'

// a token session's figure is `units`: `amount` is 0 there
const figureOf = (p: { amount: number; units?: bigint; asset?: { decimals: number } }) =>
  // a send-all is still the core's send-max amount here: show the balance it was asked of
  p.asset ? plainTokenFigure(p.units ?? 0n, p.asset.decimals) : bsvFigure(shownSats(p.amount))

/**
 * The person on the other side of the payment, drawn from their identity key
 * as the app's own generative sigil (src/ui/Face) — the same face Activity,
 * Contacts, Send and the money toast give them. A nearby payment is the one
 * place two people are looking at each other's phones, so the face here has
 * to be the face in the list afterwards, not a stand-in that means "someone".
 *
 * The grey glyph stays for the moment before a key is known. On these screens
 * the core always has one (it is the key the session was adopted from, or the
 * one read off the frame that arrived), so it is a floor, not a usual sight.
 */
function PeerFace({ identityKey, size = 72 }: { identityKey?: string; size?: number }) {
  const palette = usePalette()
  if (identityKey) return <Face counterparty={{ kind: 'identityKey', value: identityKey }} size={size} />
  return (
    <View
      style={[styles.face, { width: size, height: size, borderRadius: size / 2, backgroundColor: palette.secondary }]}
    >
      <User size={size * 0.42} color={palette.mutedForeground} />
    </View>
  )
}

function Presence({ presence }: { presence: NearbySending['presence'] }) {
  const palette = usePalette()
  if (!presence) return null
  return (
    <View style={styles.presence} accessibilityRole="text">
      <Radio size={16} color={presence.state === 'qr' ? palette.mutedForeground : palette.positive} />
      <Text style={[font(400), styles.small, styles.shrink, { color: palette.mutedForeground }]}>{presence.label}</Text>
    </View>
  )
}

/** Over the radio: nothing to do but wait a moment. */
export function NearbySendingScreen({ s }: { s: NearbySending }) {
  const t = useAppT()
  const palette = usePalette()
  const insets = useSafeAreaInsets()
  return (
    <View style={[styles.root, { backgroundColor: palette.background, paddingTop: insets.top }]}>
      <View style={styles.pad}>
        {/* the header's title without its back button: there's no way back mid-send */}
        <Text accessibilityRole="header" style={[font(700), styles.title, { color: palette.foreground }]}>
          {t('pay.nearby.title')}
        </Text>
      </View>
      <View style={styles.centre}>
        <PeerFace identityKey={s.recipient.identityKey} />
        <Text numberOfLines={1} style={[font(600), styles.body15, { color: palette.foreground }]}>
          {s.recipient.name}
        </Text>
        <View style={styles.amount}>
          <RaisedAmount
            figure={figureOf(s)}
            unit={s.asset?.ticker}
            mark={s.asset ? undefined : m => <BsvMark size={m} />}
            size={36}
            color={palette.foreground}
          />
        </View>
        <View style={styles.sending} accessibilityRole="progressbar" accessibilityLabel={t('pay.nearby.sending')}>
          <ActivityIndicator color={palette.mutedForeground} />
          <Text style={[font(500), styles.small, styles.shrink, { color: palette.mutedForeground }]}>
            {t('pay.nearby.sendingToPhone')}
          </Text>
        </View>
        <Presence presence={s.presence} />
      </View>
    </View>
  )
}

/** No radio reached them: the payment itself, as a code they scan. */
export function NearbyShowCodeScreen({ q }: { q: NearbyShowCode }) {
  const t = useAppT()
  const rich = useAppRich()
  const palette = usePalette()
  const insets = useSafeAreaInsets()
  const figure = figureOf(q)
  return (
    <View style={[styles.root, { backgroundColor: palette.background, paddingTop: insets.top }]}>
      <View style={styles.pad}>
        <PageHeader title={t('pay.nearby.showCode')} onBack={q.back} />
      </View>
      <ScrollView contentContainerStyle={[styles.codeBody, { paddingBottom: 16 }]}>
        <BalancedText style={[font(400), styles.small, styles.center, { color: palette.mutedForeground }]}>
          {rich(
            'pay.nearby.letThemScan',
            { b: c => <Text style={[font(600), { color: palette.foreground }]}>{c}</Text> },
            { name: q.recipient.name, amount: `${figure} ${q.asset?.ticker ?? 'BSV'}` }
          )}
        </BalancedText>
        <View style={[styles.codeCard, { boxShadow: `0 0 0 1px ${palette.border}` }]}>{q.code(244)}</View>
        {q.animated && (
          <BalancedText style={[font(400), styles.xs, styles.center, { color: palette.mutedForeground }]}>
            {t('pay.nearby.holdSteady')}
          </BalancedText>
        )}
        <Presence presence={q.presence} />
        {q.notice && (
          <View style={[styles.notice, { backgroundColor: palette.secondary }]}>
            <BalancedText style={[font(400), styles.small, { color: palette.foreground }]}>
              {q.notice.text}
            </BalancedText>
          </View>
        )}
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <GlassButton size="lg" label={t('pay.nearby.theyScanned')} onPress={q.done} />
      </View>
    </View>
  )
}

/** It went. */
export function NearbyDoneScreen({ d }: { d: NearbyDone }) {
  const t = useAppT()
  const palette = usePalette()
  const insets = useSafeAreaInsets()
  const still = useReducedMotion()
  useEffect(() => {
    sounds.paymentSend()
    return () => sounds.release()
  }, [])
  // a token's figure arrives formatted ("25.00 USDX"): figure and unit
  const at = d.amountText?.lastIndexOf(' ') ?? -1
  const figure = d.amountText ? (at > 0 ? d.amountText.slice(0, at) : d.amountText) : bsvFigure(shownSats(d.amount))
  const unit = d.amountText && at > 0 ? d.amountText.slice(at + 1) : undefined
  return (
    <View style={[styles.root, { backgroundColor: palette.background, paddingTop: insets.top }]}>
      <View style={styles.pad}>
        <PageHeader title={t('pay.nearby.payment')} onBack={d.dismiss} />
      </View>
      <ScrollView contentContainerStyle={[styles.doneBody, { paddingBottom: insets.bottom + 16 }]}>
        <View style={styles.done}>
          <View>
            <PeerFace identityKey={d.recipientKey} size={64} />
            <View
              style={[
                styles.doneBadge,
                { backgroundColor: palette.positive, boxShadow: `0 0 0 2px ${palette.background}` }
              ]}
            >
              <Animated.View style={still ? null : enter({ scale: 0.5, opacity: 1, duration: 300 })}>
                <Check size={14} color="#ffffff" strokeWidth={3.2} />
              </Animated.View>
            </View>
          </View>
          <View style={styles.doneAmount}>
            <RaisedAmount
              figure={figure}
              unit={unit}
              mark={unit ? undefined : m => <BsvMark size={m} />}
              size={36}
              color={palette.foreground}
            />
          </View>
          <Text style={[font(400), styles.small, styles.center, { color: palette.mutedForeground }]}>
            {d.recipientName ? t('pay.nearby.toName', { name: d.recipientName }) : t('pay.nearby.toThem')}
          </Text>
        </View>
        {/* Only where there is something left to say. The core sets a note on a
            stablecoin payment, which is still settling with its issuer and has
            to say so; a BSV payment is simply done, and the tick, the figure
            and "to <them>" above have already said it. The line that used to
            stand here said the name a second time and named the rail, which
            the person has just watched happen. */}
        {!!d.statusNote && (
          <BalancedText style={[font(500), styles.small, styles.center, { color: palette.foreground }]}>
            {d.statusNote}
          </BalancedText>
        )}
        <View style={styles.doneButtons}>
          <GlassButton size="lg" label={t('common.done')} onPress={d.dismiss} />
        </View>
      </ScrollView>
    </View>
  )
}

/**
 * It didn't go through.
 *
 * The core names the cause and hands over only the actions that cause allows
 * (NearbyFailed); the words for it are src/pay/failureCopy.ts, and what's here
 * is the shape: the illustration, three or four words, one line, and the way
 * on. Trying again is the way on for nearly every cause, so it's the gold
 * button and everything else is quiet beneath it — except a payment this phone
 * is holding and hasn't saved, where saving it again is the way on and
 * starting over would throw it away.
 */
export function NearbyFailedScreen({ f }: { f: NearbyFailed }) {
  const t = useAppT()
  const palette = usePalette()
  const insets = useSafeAreaInsets()
  // the one buzz a dead end gets, as a toast of the same kind gets it
  useEffect(() => {
    haptics.error()
  }, [])
  const copy = failureCopy(f.detail, { asset: f.asset?.ticker, cause: nearbyCause(f.cause) })
  // what it was for, when the payment got far enough to have a figure
  const figure = f.amountText ?? (f.amount > 0 ? `${bsvFigure(shownSats(f.amount))} BSV` : null)
  const to = figure && f.recipientName ? t('pay.nearby.figureTo', { figure, name: f.recipientName }) : figure
  return (
    <View style={[styles.root, { backgroundColor: palette.background, paddingTop: insets.top }]}>
      <View style={styles.pad}>
        <PageHeader title={t('pay.nearby.payment')} onBack={f.cancel} />
      </View>
      <ScrollView contentContainerStyle={styles.failedBody}>
        <View style={styles.failedWord} accessibilityRole="alert">
          <PayFailedArt />
          <Text accessibilityRole="header" style={[font(700), styles.failedTitle, { color: palette.foreground }]}>
            {copy.title}
          </Text>
          <BalancedText style={[font(400), styles.body15, styles.center, { color: palette.mutedForeground }]}>
            {copy.body}
          </BalancedText>
          {!!to && <Text style={[font(500), styles.xs, styles.center, { color: palette.mutedForeground }]}>{to}</Text>}
        </View>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        {/* a payment in hand: saving it again, never a second one */}
        {f.retrySave ? (
          <GlassButton
            size="lg"
            label={t('pay.nearby.trySaving')}
            icon={<RefreshCw size={18} color={palette.goldForeground} />}
            onPress={f.retrySave}
            testID="nearby-failed-retry"
          />
        ) : f.retry ? (
          <GlassButton
            size="lg"
            label={t('common.tryAgain')}
            icon={<RefreshCw size={18} color={palette.goldForeground} />}
            onPress={f.retry}
            testID="nearby-failed-retry"
          />
        ) : null}
        {!!f.showCode && (
          <GlassButton size="lg" variant="outline" label={t('pay.nearby.showCodeInstead')} onPress={f.showCode} />
        )}
        {!!f.openSettings && (
          <GlassButton
            size="lg"
            variant="outline"
            label={t('common.openSettings')}
            icon={<Settings size={16} color={palette.foreground} />}
            onPress={f.openSettings}
          />
        )}
        {!!f.checkWallet && (
          <GlassButton
            size="lg"
            variant="outline"
            label={t('pay.nearby.checkWallet')}
            icon={<Stethoscope size={16} color={palette.foreground} />}
            onPress={f.checkWallet}
          />
        )}
        <GlassButton size="lg" variant="outline" label={t('common.notNow')} onPress={f.cancel} />
      </View>
    </View>
  )
}

/** Paid: in your wallet (or on its way there), shown full screen over Receive. */
export function NearbyReceivedScreen({ r }: { r: NearbyReceived }) {
  const t = useAppT()
  const palette = usePalette()
  const insets = useSafeAreaInsets()
  const still = useReducedMotion()
  useEffect(() => {
    sounds.paymentReceive()
    return () => sounds.release()
  }, [])
  const at = r.amountText?.lastIndexOf(' ') ?? -1
  const figure = r.amountText ? (at > 0 ? r.amountText.slice(0, at) : r.amountText) : bsvFigure(r.amount)
  const unit = r.amountText && at > 0 ? r.amountText.slice(at + 1) : undefined
  // the wallet credits it a moment later: a clock until then, a warning if it didn't
  const done = r.verification === 'verified'
  const failed = r.verification === 'not-credited'
  const line = failed
    ? t('pay.nearby.notCredited')
    : done
      ? r.broadcast === false
        ? t('pay.nearby.creditedOffline')
        : t('pay.nearby.credited')
      : t('pay.nearby.crediting')
  return (
    <Modal visible animationType="fade" statusBarTranslucent onRequestClose={r.dismiss}>
      <View style={[styles.root, { backgroundColor: palette.background, paddingTop: insets.top }]}>
        <View style={styles.pad}>
          <Text accessibilityRole="header" style={[font(700), styles.title, { color: palette.foreground }]}>
            {t('pay.nearby.received')}
          </Text>
        </View>
        <ScrollView contentContainerStyle={[styles.doneBody, { paddingBottom: insets.bottom + 16 }]}>
          <View style={styles.done}>
            <View>
              <PeerFace identityKey={r.payerKey} size={64} />
              <View
                style={[
                  styles.doneBadge,
                  {
                    backgroundColor: failed ? palette.destructive : done ? palette.positive : palette.ink,
                    boxShadow: `0 0 0 2px ${palette.background}`
                  }
                ]}
              >
                <Animated.View style={still ? null : enter({ scale: 0.5, opacity: 1, duration: 300 })}>
                  {failed ? (
                    <TriangleAlert size={13} color="#ffffff" strokeWidth={2.8} />
                  ) : done ? (
                    <Check size={14} color="#ffffff" strokeWidth={3.2} />
                  ) : (
                    <Clock size={14} color="#ffffff" strokeWidth={2.8} />
                  )}
                </Animated.View>
              </View>
            </View>
            <View style={styles.doneAmount}>
              <RaisedAmount
                figure={figure}
                unit={unit}
                sign="+"
                mark={unit ? undefined : m => <BsvMark size={m} />}
                size={36}
                color={palette.positive}
              />
            </View>
            {!!r.payerName && (
              <Text style={[font(400), styles.small, styles.center, { color: palette.mutedForeground }]}>
                {t('pay.nearby.fromName', { name: r.payerName })}
              </Text>
            )}
          </View>
          <BalancedText
            style={[
              font(500),
              styles.small,
              styles.center,
              { color: failed ? palette.destructive : palette.foreground }
            ]}
          >
            {line}
          </BalancedText>
          {!!r.statusNote && (
            <BalancedText style={[font(400), styles.small, styles.center, { color: palette.mutedForeground }]}>
              {r.statusNote}
            </BalancedText>
          )}
          <View style={styles.doneButtons}>
            <GlassButton size="lg" label={t('common.done')} onPress={r.dismiss} />
          </View>
        </ScrollView>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  pad: { ...column, paddingHorizontal: 16 },
  // PageHeader's bar: 36 tall plus 12 above and below, the title 20/28
  title: { textAlign: 'center', fontSize: 20, lineHeight: 28, letterSpacing: -0.5, paddingVertical: 16 },
  centre: {
    ...column,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingBottom: 80
  },
  face: { alignItems: 'center', justifyContent: 'center' },
  amount: { paddingTop: 8 },
  shrink: { flexShrink: 1 },
  sending: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingTop: 16 },
  presence: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  codeBody: { gap: 16, paddingHorizontal: 16, paddingTop: 8, alignItems: 'center' },
  codeCard: { backgroundColor: '#ffffff', borderRadius: 24, padding: 16 },
  notice: { alignSelf: 'stretch', borderRadius: 16, padding: 14 },
  footer: { gap: 8, paddingHorizontal: 16, paddingTop: 12, ...column },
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
  doneButtons: { gap: 8, paddingTop: 8, ...column },
  failedBody: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 16, paddingVertical: 16 },
  failedWord: { alignItems: 'center', gap: 8 },
  failedTitle: { paddingTop: 8, fontSize: 20, lineHeight: 28, letterSpacing: -0.4, textAlign: 'center' },
  small: { fontSize: 14, lineHeight: 20 },
  xs: { fontSize: 12, lineHeight: 16 },
  body15: { fontSize: 15, lineHeight: 20 },
  center: { textAlign: 'center', alignSelf: 'stretch' }
})
