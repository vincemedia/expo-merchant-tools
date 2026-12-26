// The prototype's glow (page.tsx's el.animate): a box-shadow growing from 0
// to 14px in rgba(234,179,0,0.65) as it fades, as a filled disc scaling from
// the button's size to 1.875 times it, three times. What lights a round
// button the tour points at: Settings after the tour, the wallets avatar
// before its menu opens.
import React from 'react'
import { StyleSheet } from 'react-native'
import Animated, { css } from 'react-native-reanimated'

const glowDisc = css.keyframes({
  '0%': { transform: [{ scale: 1 }], opacity: 1 },
  '100%': { transform: [{ scale: 1.875 }], opacity: 0 }
})

/** How long the glow runs: three 900ms pulses. */
export const GLOW_MS = 2700

/** The pulsing disc, filling its round parent (whose radius it takes). */
export function Glow({ radius }: { radius: number }) {
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        { borderRadius: radius, backgroundColor: 'rgba(234,179,0,0.65)' },
        { animationName: glowDisc, animationDuration: 900, animationIterationCount: 3, animationTimingFunction: 'ease-out', animationFillMode: 'forwards' }
      ]}
    />
  )
}
