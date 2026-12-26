// Before the phone's own prompts: what a nearby payment needs, and why, in
// our words first (the prototype's NearbyExplainer, app/(wallet)/pay/page.tsx).
// Shown once, then remembered — the same screen whichever side of the payment
// you are on, since the radios and the prompts are the same both ways.
//
// Two radios, not the prototype's three. Its NFC card says you can pay by
// tapping a terminal; this app's NFC is the vault's YubiKey and nothing else
// (app.config.js NFCReaderUsageDescription), and tap-to-pay is a recorded
// divergence (docs/2026-10-09-now-app-matrix.md). The camera isn't here
// either: the scanner asks for it itself, right before it needs it.
//
// What the radios do here is carry the payment, not find it. Every session is
// bootstrapped by the payee's own code, so neither line promises that a till
// will appear on its own.
import React from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { Bluetooth, Wifi, type LucideIcon } from 'lucide-react-native'
import { font, radii, usePalette } from '../theme'
import { GlassButton } from '../ui/GlassButton'
import { BalancedText } from '../ui/BalancedText'
import { Gradient } from '../ui/Soft'
import { playPulse, useReducedMotion } from '../ui/motion'
import { SplitWhenShort } from '../ui/SplitWhenShort'
import { PANEL_MAX, column } from '../ui/layout'
import { useAppT } from '../i18n'

/** Each ring leaves a third of the way through the one before it. */
const PING_MS = 2400
const RINGS = [0, 1, 2]

// keys, read where they are shown: this is outside the component
const RADIOS: { id: string; icon: LucideIcon; name: string; why: string }[] = [
  {
    id: 'bluetooth',
    icon: Bluetooth,
    name: 'pay.explainer.bluetooth.name',
    why: 'pay.explainer.bluetooth.why'
  },
  {
    id: 'wifi',
    icon: Wifi,
    // "not the internet" earns its place: this is the one line a reader can
    // mistake for needing a connection, and a nearby payment never does
    // (src/pay/RadioHelpSheet.tsx says the same where a radio drops out).
    name: 'pay.explainer.wifi.name',
    why: 'pay.explainer.wifi.why'
  }
]

export function NearbyExplainer({
  where,
  onContinue,
  onCancel
}: {
  /** paying someone, or being paid: it changes the heading and the footnote */
  where: 'pay' | 'receive'
  onContinue: () => void
  onCancel: () => void
}) {
  const t = useAppT()
  const palette = usePalette()
  const still = useReducedMotion()
  const paying = where === 'pay'
  return (
    // scrolls: at the largest text the words run past the screen, and Continue with them
    <ScrollView style={styles.scroll} contentContainerStyle={styles.root} showsVerticalScrollIndicator={false}>
      {/* On a tablet on its side the ring of radios moves beside the words,
          so Continue stays on screen (src/ui/SplitWhenShort.tsx). */}
      <SplitWhenShort
        aside={
          /* the phone, and the air around it */
          <View style={[styles.art, { backgroundColor: palette.card, borderColor: palette.border }]}>
            <Gradient
              direction="b"
              radius={28}
              stops={[
                { offset: 0, color: palette.secondary, opacity: 1 },
                { offset: 1, color: palette.card, opacity: 1 }
              ]}
            />
            {!still &&
              RINGS.map(i => (
                <Animated.View
                  key={i}
                  pointerEvents="none"
                  style={[
                    styles.ring,
                    { borderColor: palette.gold },
                    {
                      animationName: playPulse,
                      animationDuration: PING_MS,
                      animationDelay: i * (PING_MS / 3),
                      animationIterationCount: 'infinite'
                    }
                  ]}
                />
              ))}
            <View style={[styles.marks, { backgroundColor: palette.card, borderColor: palette.border }]}>
              {RADIOS.map(({ id, icon: Icon }) => (
                <Icon key={id} size={20} color={palette.foreground} />
              ))}
            </View>
          </View>
        }
      >
        <View style={styles.head}>
          <BalancedText style={[font(700), styles.title, { color: palette.foreground }]}>
            {paying ? t('pay.explainer.titlePay') : t('pay.explainer.titleReceive')}
          </BalancedText>
          <BalancedText style={[font(400), styles.sub, { color: palette.mutedForeground }]}>
            {t('pay.explainer.lead')}
          </BalancedText>
        </View>

        <View style={styles.list}>
          {RADIOS.map(({ id, icon: Icon, name, why }) => (
            <View key={id} style={styles.item}>
              <View style={[styles.itemMark, { borderColor: palette.foreground + '33' }]}>
                <Icon size={16} color={palette.foreground} />
              </View>
              <View style={styles.itemText}>
                <Text style={[font(600), styles.itemName, { color: palette.foreground }]}>{t(name)}</Text>
                <Text style={[font(400), styles.itemWhy, { color: palette.mutedForeground }]}>{t(why)}</Text>
              </View>
            </View>
          ))}
        </View>

        <BalancedText style={[font(400), styles.note, { color: palette.mutedForeground }]}>
          {paying ? t('pay.explainer.notePay') : t('pay.explainer.noteReceive')}
        </BalancedText>

        <View style={styles.actions}>
          <GlassButton size="lg" label={t('common.continue')} onPress={onContinue} />
          <Pressable onPress={onCancel} accessibilityRole="button" hitSlop={8} style={styles.later}>
            <Text style={[font(600), styles.laterText, { color: palette.mutedForeground }]}>{t('common.notNow')}</Text>
          </Pressable>
        </View>
      </SplitWhenShort>
    </ScrollView>
  )
}

const ART = 220
const RING = 80

const styles = StyleSheet.create({
  // wide enough for the art to sit beside the words when the window is short
  // (SplitWhenShort), and no wider
  scroll: { flex: 1, width: '100%', maxWidth: PANEL_MAX, alignSelf: 'center' },
  root: {
    flexGrow: 1,
    alignItems: 'center',
    gap: 24,
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16
  },
  art: {
    width: ART,
    height: ART,
    borderRadius: 28,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden'
  },
  ring: { position: 'absolute', width: RING, height: RING, borderRadius: RING / 2, borderWidth: 1.5 },
  marks: {
    flexDirection: 'row',
    gap: 8,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10
  },
  head: { alignSelf: 'stretch', gap: 6 },
  title: { fontSize: 20, lineHeight: 26, textAlign: 'center', letterSpacing: -0.4 },
  sub: { fontSize: 14, lineHeight: 20, textAlign: 'center' },
  list: { alignSelf: 'stretch', gap: 16, paddingHorizontal: 4 },
  item: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  itemMark: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  itemText: { flex: 1, minWidth: 0, gap: 2 },
  itemName: { fontSize: 14, lineHeight: 20 },
  itemWhy: { fontSize: 14, lineHeight: 20 },
  note: { fontSize: 12, lineHeight: 16, textAlign: 'center', paddingHorizontal: 8 },
  actions: { alignSelf: 'stretch', marginTop: 'auto', gap: 4, borderRadius: radii.xl, ...column },
  later: { alignSelf: 'center', paddingVertical: 10, paddingHorizontal: 16 },
  laterText: { fontSize: 14, lineHeight: 20 }
})
