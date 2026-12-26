// A payment that didn't go through (src/pay/NearbyPayScreens
// NearbyFailedScreen): the coin sets off for the other phone, meets something
// in the way, and comes back.
//
// The art has one job on this screen, which is to say the money is still
// yours before the sentence under it does: the coin ends up where it started
// and the slot it was headed for stays empty, so the loop reads as "nothing
// moved", not "something broke". The one red in it is the bar the coin stops
// at — and it stays up while the coin is away from home, so any single frame
// of the loop still says what happened.
//
// Same family as the other illustrated states (src/art/PayArt.tsx): plain
// views and transforms on a loop over a soft glow, this wallet's own coin, and
// still under Reduce Motion — where it rests at the stop, which is the one
// frame that says it.
import React from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { css } from 'react-native-reanimated'
import { usePalette } from '../theme'
import { BsvMark } from '../ui/BsvMark'
import { useReducedMotion } from '../ui/motion'
import { SoftEllipse } from '../ui/Soft'

const W = 168
const H = 128
/** the coin, and the empty slot it is headed for */
const DISC = 52
/** how far across it gets before the bar stops it */
const REACH = 56
/** the gap the bar stands in, between the coin at full reach and the slot */
const GAP = 18
/** one attempt, there and back, then a breath before the next */
const BEAT = 3600

/** Out towards their phone, a stop, and back where it came from. */
const out = css.keyframes({
  '0%': { transform: [{ translateX: 0 }, { translateY: 0 }] },
  '16%': { transform: [{ translateX: REACH }, { translateY: -7 }] },
  // the stop: a short bounce off the bar, and then it waits there — most of
  // the loop is this, so a still of it says what happened
  '22%': { transform: [{ translateX: REACH - 8 }, { translateY: -5 }] },
  '28%': { transform: [{ translateX: REACH - 2 }, { translateY: -6 }] },
  '74%': { transform: [{ translateX: REACH - 2 }, { translateY: -6 }] },
  '88%': { transform: [{ translateX: 0 }, { translateY: 0 }] },
  '100%': { transform: [{ translateX: 0 }, { translateY: 0 }] }
})

/** The bar it stops at: up as the coin arrives, down once it's home. */
const bar = css.keyframes({
  '0%': { opacity: 0, transform: [{ scaleY: 0.3 }] },
  '10%': { opacity: 0, transform: [{ scaleY: 0.3 }] },
  '18%': { opacity: 1, transform: [{ scaleY: 1.12 }] },
  '24%': { opacity: 1, transform: [{ scaleY: 1 }] },
  '78%': { opacity: 1, transform: [{ scaleY: 1 }] },
  '90%': { opacity: 0, transform: [{ scaleY: 0.3 }] },
  '100%': { opacity: 0, transform: [{ scaleY: 0.3 }] }
})

/** The slot that never fills: a little brighter while the coin is on its way to it. */
const waiting = css.keyframes({
  '0%': { opacity: 0.3 },
  '16%': { opacity: 0.55 },
  '40%': { opacity: 0.3 },
  '100%': { opacity: 0.3 }
})

const loop = (name: ReturnType<typeof css.keyframes>, duration = BEAT) => ({
  animationName: name,
  animationDuration: duration,
  animationIterationCount: 'infinite' as const,
  animationTimingFunction: 'ease-in-out' as const,
  animationFillMode: 'both' as const
})

export function PayFailedArt() {
  const palette = usePalette()
  const still = useReducedMotion()
  return (
    <View style={styles.stage} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <SoftEllipse
        frame={{ left: W / 2 - 62, top: 18, width: 124, height: 92 }}
        color={palette.destructive}
        opacity={0.1}
        blur={48}
      />

      <View style={styles.track}>
        {/* where it was going: their phone's empty slot, which stays empty */}
        <Animated.View
          style={[styles.slot, { borderColor: palette.mutedForeground }, still ? { opacity: 0.4 } : loop(waiting)]}
        />

        {/* the coin itself, setting off and coming home */}
        <Animated.View
          style={[styles.coin, still ? { transform: [{ translateX: REACH - 2 }, { translateY: -6 }] } : loop(out)]}
        >
          <BsvMark size={DISC} />
        </Animated.View>

        {/* what it got as far as: no further, and nothing past it */}
        <Animated.View
          style={[styles.bar, { backgroundColor: palette.destructive }, still ? { opacity: 1 } : loop(bar)]}
        />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  stage: { width: W, height: H, alignItems: 'center', justifyContent: 'center' },
  // the coin starts at the left of the track, the bar stands in the gap, the slot waits at the right
  track: { width: REACH + DISC * 2 + GAP, height: DISC + 16, justifyContent: 'center' },
  slot: {
    position: 'absolute',
    right: 0,
    width: DISC,
    height: DISC,
    borderRadius: DISC / 2,
    borderWidth: 2,
    borderStyle: 'dashed'
  },
  coin: { position: 'absolute', left: 0, width: DISC, height: DISC },
  bar: { position: 'absolute', left: REACH + DISC + GAP / 2 - 2, width: 4, height: DISC + 10, borderRadius: 2 }
})
