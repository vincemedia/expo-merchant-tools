// A running scan: how far it is, as a bar and a line of words.
import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { font, usePalette } from '../theme'
import { progressLine, type ScanProgress } from './scanProgress'

export function ScanProgressBar({ progress }: { progress: ScanProgress }) {
  const palette = usePalette()
  const percent = Math.floor(progress.fraction * 100)
  return (
    <View style={styles.wrap} testID="scan-progress">
      <View
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: 100, now: percent }}
        style={[styles.track, { backgroundColor: palette.secondary }]}
      >
        <View style={[styles.fill, { backgroundColor: palette.foreground, width: `${percent}%` }]} />
      </View>
      <Text style={[font(500), styles.line, { color: palette.mutedForeground }]}>{progressLine(progress)}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: { gap: 6, alignSelf: 'stretch' },
  track: { height: 6, borderRadius: 3, overflow: 'hidden' },
  fill: { height: 6, borderRadius: 3 },
  line: { fontSize: 13, lineHeight: 18, textAlign: 'center' }
})
