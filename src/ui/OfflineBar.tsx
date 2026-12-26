// "No connection", for as long as there isn't one.
//
// The app already knows: the core's useOnline (toolbox ui/hooks/useOnline) is
// the one definition of online, and a careful one -- it starts optimistic,
// waits out 2.5s of flapping before believing a report, then asks the wallet's
// own hosts rather than trusting NetInfo's cached verdict, and rechecks every
// 15s so a wrong claim clears itself. That care is there because an earlier
// banner announced offline to phones that had signal the whole time, which is
// the failure this one has to keep avoiding. Nothing here second-guesses it.
//
// It sits where the app's other messages do, at the bottom, and says what the
// state means rather than only naming it: a payment made now is not lost, it
// waits (the core parks it and the monitor sends it when there's signal).
import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { WifiOff } from 'lucide-react-native'
import { useOnline } from '@bsv/expo-wallet-toolbox/ui'
import { CHROME_SCALE, font, radii, useIsDark, usePalette } from '../theme'
import { enter, useReducedMotion } from './motion'
import { useAppT } from '../i18n'

/** what the bar takes at the bottom, so the toasts can sit above it */
export const OFFLINE_BAR_HEIGHT = 44

export function OfflineBar() {
  const online = useOnline()
  const t = useAppT()
  const palette = usePalette()
  const dark = useIsDark()
  const insets = useSafeAreaInsets()
  const still = useReducedMotion()
  if (online) return null
  return (
    <Animated.View
      pointerEvents="none"
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[
        styles.bar,
        {
          bottom: Math.max(16, insets.bottom),
          backgroundColor: palette.card,
          boxShadow: `0 10px 15px -3px rgba(0,0,0,${dark ? 0.5 : 0.18}), 0 0 0 1px ${palette.border}`
        },
        still ? null : enter({ opacity: 0, translateY: 12, duration: 220 })
      ]}
    >
      <WifiOff size={16} color={palette.mutedForeground} />
      <View style={styles.words}>
        {/* prettier-ignore */}
        <Text maxFontSizeMultiplier={CHROME_SCALE} numberOfLines={1} style={[font(600), styles.title, { color: palette.foreground }]}>
          {t('home.ui.offline.title')}
        </Text>
        {/* prettier-ignore */}
        <Text maxFontSizeMultiplier={CHROME_SCALE} numberOfLines={1} style={[font(400), styles.note, { color: palette.mutedForeground }]}>
          {t('home.ui.offline.note')}
        </Text>
      </View>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 10000,
    minHeight: OFFLINE_BAR_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: radii['2xl'],
    paddingHorizontal: 14,
    paddingVertical: 8
  },
  words: { flex: 1, minWidth: 0 },
  title: { fontSize: 14, lineHeight: 20 },
  note: { fontSize: 12, lineHeight: 16 }
})
