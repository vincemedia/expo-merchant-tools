// Settings → Browser → "Use this wallet in Safari" (or Chrome): how to let a
// page in the phone's browser pay from this wallet.
//
// It used to be a slab of text sitting open in Settings. It is a row and this
// screen now, so Settings stays a list of rows and the instructions get the
// room to show the thing being done (src/browser/BrowserGuide.tsx).
import React from 'react'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { font, usePalette } from '../src/theme'
import { column } from '../src/ui/layout'
import { PageHeader } from '../src/ui/PageHeader'
import { BalancedText } from '../src/ui/BalancedText'
import { browserGuideBlurb, browserGuideTitle, BrowserGuide } from '../src/browser/BrowserGuide'
import { ColumnEdges } from '../src/ui/ColumnEdges'

export default function Browser() {
  const palette = usePalette()
  const insets = useSafeAreaInsets()
  return (
    <View style={[styles.root, { backgroundColor: palette.background, paddingTop: insets.top }]}>
      {/* the page this screen is, lifted off the glass either side of it; nothing at all on a phone (src/ui/ColumnEdges.tsx) */}
      <ColumnEdges />
      <View style={styles.pad}>
        <PageHeader title={browserGuideTitle()} />
      </View>
      <BrowserBody />
    </View>
  )
}

/**
 * The screen without the chrome around it: a route of its own on a phone,
 * and a column beside Settings on a window with room (app/settings.tsx).
 * One component, so the two arrangements cannot drift apart.
 */
export function BrowserBody() {
  const palette = usePalette()
  const insets = useSafeAreaInsets()
  return (
    <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}>
      <BalancedText style={[font(400), styles.blurb, { color: palette.mutedForeground }]}>
        {browserGuideBlurb()}
      </BalancedText>
      <BrowserGuide />
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  pad: { paddingHorizontal: 20 },
  content: { ...column, paddingHorizontal: 20, paddingTop: 4, gap: 16 },
  blurb: { fontSize: 15, lineHeight: 22 }
})
