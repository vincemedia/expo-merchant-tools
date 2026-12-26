// Whether this phone takes live payments right now (the core's direct pay:
// useDirectPay().live, the existing app's HandleReceive card). Live payments
// are taken only while Receive is open (app/receive.tsx opens it for the
// core). Nothing when this build has no live payments.
//
// Open or connecting, it waits: the prototype's sliding-blocks loader
// (src/ui/CounterLoading.tsx) above what the waiting is for, as its own
// "Looking for nearby phones" card does it. Off or failed it isn't waiting
// for anything, so those keep the quiet dot and read as a state, not a search.
import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { useTranslation } from 'react-i18next'
import { useDirectPay } from '@bsv/expo-wallet-toolbox'
import { font, usePalette } from '../theme'
import { CounterLoading } from '../ui/CounterLoading'

/**
 * The first sentence of a body, with its full stop. The core words the three
 * open states as what it means followed by how it connected -- "Connected via
 * relay", the message box, the fallback -- and which wire carried it is for a
 * log, not for someone waiting to be paid. Every language the core ships says
 * it as those two sentences, so the first is the whole of the meaning; the
 * stops are the ones those languages end a sentence with.
 */
const meaning = (body: string) => body.match(/^.*?[.。।]/u)?.[0] ?? body

export function LiveStatus() {
  const palette = usePalette()
  const { t } = useTranslation()
  const { available, live } = useDirectPay()
  if (!available) return null
  const dot =
    live.tone === 'on'
      ? palette.positive
      : live.tone === 'error'
        ? palette.destructive
        : live.tone === 'connecting'
          ? palette.warning
          : palette.mutedForeground
  const waiting = live.tone === 'on' || live.tone === 'connecting'
  // only where the core adds the transport; every other body is one sentence
  const body = live.tone === 'on' ? meaning(t(live.bodyKey)) : t(live.bodyKey)
  const label = `${t(live.titleKey)}. ${body}`
  if (waiting)
    return (
      <View style={[styles.waiting, { borderColor: palette.border }]} accessible accessibilityLabel={label}>
        <CounterLoading />
        <View style={styles.text}>
          <Text style={[font(600), styles.title, styles.centre, { color: palette.foreground }]}>{t(live.titleKey)}</Text>
          <Text style={[font(400), styles.body, styles.centre, { color: palette.mutedForeground }]}>{body}</Text>
        </View>
      </View>
    )
  return (
    <View style={[styles.row, { backgroundColor: palette.secondary }]} accessible accessibilityLabel={label}>
      <View style={[styles.dot, { backgroundColor: dot }]} />
      <View style={styles.text}>
        <Text style={[font(600), styles.title, { color: palette.foreground }]}>{t(live.titleKey)}</Text>
        <Text style={[font(400), styles.body, { color: palette.mutedForeground }]}>{body}</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', alignSelf: 'stretch', gap: 10, borderRadius: 16, padding: 12 },
  // waiting: the loader over what it's waiting for, both centred, inside the
  // prototype's dashed outline rather than a fill
  waiting: {
    alignItems: 'center',
    alignSelf: 'stretch',
    gap: 14,
    borderRadius: 16,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    paddingHorizontal: 12,
    // py-6, as the prototype's own dashed card has it
    paddingVertical: 24
  },
  centre: { textAlign: 'center' },
  dot: { width: 8, height: 8, borderRadius: 4, marginTop: 6 },
  text: { flex: 1, minWidth: 0, gap: 2 },
  title: { fontSize: 14, lineHeight: 20 },
  body: { fontSize: 12, lineHeight: 16 }
})
