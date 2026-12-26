// Pay, before anyone is chosen: a handle being typed, and the person it turns
// out to be.
//
// The screen asks for a name and nothing else is on it yet, so the art says
// what the field does rather than decorating the wait: an @ and a line typing
// itself, an empty slot above waiting for whoever that is, and then the face
// arriving in it with the gold mark of a payment on its shoulder. Then it all
// goes and happens again.
//
// Same family as the other empty states: the app's own avatar discs over
// Activity's gold glow, plain views and transforms on a loop, and still under
// Reduce Motion.
import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import Animated, { css, steps } from 'react-native-reanimated'
import { ArrowUpRight } from 'lucide-react-native'
import { font, usePalette } from '../theme'
import { Avatar, type AvatarBg, type Portrait } from '../ui/Avatar'
import { useReducedMotion } from '../ui/motion'
import { SoftEllipse } from '../ui/Soft'

const W = 168
const H = 128
const DISC = 68
/** one handle typed, answered and gone */
const BEAT = 5200
/** how far the typed line runs */
const LINE = 54

/** The face that arrives, from the same cast the facepile draws on. */
const WHO: { portrait: Portrait; bg: AvatarBg } = { portrait: 'whale', bg: 'sky' }

/** The slot: there while the handle is still being typed, gone once it isn't. */
const slot = css.keyframes({
  '0%': { opacity: 0.5, transform: [{ scale: 0.96 }] },
  '14%': { opacity: 0.9, transform: [{ scale: 1 }] },
  '34%': { opacity: 0.9, transform: [{ scale: 1 }] },
  '42%': { opacity: 0, transform: [{ scale: 1.08 }] },
  '92%': { opacity: 0, transform: [{ scale: 0.96 }] },
  '100%': { opacity: 0.5, transform: [{ scale: 0.96 }] }
})

/** Whoever it was, landing in the slot. */
const faceIn = css.keyframes({
  '0%': { opacity: 0, transform: [{ scale: 0.8 }] },
  '34%': { opacity: 0, transform: [{ scale: 0.8 }] },
  '44%': { opacity: 1, transform: [{ scale: 1.06 }] },
  '50%': { opacity: 1, transform: [{ scale: 1 }] },
  '86%': { opacity: 1, transform: [{ scale: 1 }] },
  '94%': { opacity: 0, transform: [{ scale: 0.92 }] },
  '100%': { opacity: 0, transform: [{ scale: 0.8 }] }
})

/** The payment's own mark, once there is someone to make it to. */
const markOn = css.keyframes({
  '0%': { opacity: 0, transform: [{ scale: 0 }] },
  '52%': { opacity: 0, transform: [{ scale: 0 }] },
  '60%': { opacity: 1, transform: [{ scale: 1.25 }] },
  '66%': { opacity: 1, transform: [{ scale: 1 }] },
  '86%': { opacity: 1, transform: [{ scale: 1 }] },
  '92%': { opacity: 0, transform: [{ scale: 0.8 }] },
  '100%': { opacity: 0, transform: [{ scale: 0 }] }
})

/** The handle itself, typed out and cleared again. */
const typing = css.keyframes({
  '0%': { width: 0 },
  '8%': { width: 0 },
  '34%': { width: LINE },
  '90%': { width: LINE },
  '100%': { width: 0 }
})

/** A caret, as the field's own (src/pay/AmountInput draws the same one). */
const caret = css.keyframes({
  '0%': { opacity: 1 },
  '50%': { opacity: 0 },
  '100%': { opacity: 1 }
})

type Timing = 'ease-in-out' | 'linear' | ReturnType<typeof steps>

const loop = (name: ReturnType<typeof css.keyframes>, duration = BEAT, timing: Timing = 'ease-in-out') => ({
  animationName: name,
  animationDuration: duration,
  animationIterationCount: 'infinite' as const,
  animationTimingFunction: timing,
  animationFillMode: 'both' as const
})

export function PayArt() {
  const palette = usePalette()
  const still = useReducedMotion()
  return (
    <View style={styles.stage} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <SoftEllipse
        frame={{ left: W / 2 - 74, top: -24, width: 148, height: 148 }}
        color={palette.gold}
        opacity={0.22}
        blur={64}
      />

      <View style={styles.discWrap}>
        {/* the shape of a person, with nobody in it yet */}
        <Animated.View
          style={[styles.slot, { borderColor: palette.mutedForeground }, still ? { opacity: 0.6 } : loop(slot)]}
        />
        <Animated.View style={[styles.face, still ? { opacity: 0 } : loop(faceIn)]}>
          <Avatar portrait={WHO.portrait} bg={WHO.bg} size={DISC} />
        </Animated.View>
        {/* paid: the arrow off Home's own Pay tile */}
        <Animated.View style={[styles.mark, { backgroundColor: palette.gold }, still ? { opacity: 0 } : loop(markOn)]}>
          <ArrowUpRight size={14} color={palette.goldForeground} strokeWidth={2.75} />
        </Animated.View>
      </View>

      {/* "@" and the handle going in after it */}
      <View style={styles.line}>
        <Text style={[font(700), styles.at, { color: palette.mutedForeground }]}>@</Text>
        <Animated.View
          style={[
            styles.typed,
            { backgroundColor: palette.mutedForeground },
            still ? { width: LINE } : loop(typing, BEAT, 'linear')
          ]}
        />
        <Animated.View
          style={[styles.caret, { backgroundColor: palette.gold }, still ? null : loop(caret, 1000, steps(1))]}
        />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  stage: { width: W, height: H, alignItems: 'center', justifyContent: 'flex-start' },
  discWrap: { width: DISC, height: DISC, marginTop: 6 },
  // the empty slot and the face both fill it, one over the other
  slot: { ...StyleSheet.absoluteFill, borderRadius: DISC / 2, borderWidth: 2, borderStyle: 'dashed' },
  face: { ...StyleSheet.absoluteFill },
  mark: {
    position: 'absolute',
    right: -4,
    bottom: -2,
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center'
  },
  // left-aligned inside a fixed box, so the line grows rightwards from the @
  line: { width: LINE + 24, marginTop: 18, flexDirection: 'row', alignItems: 'center', gap: 4 },
  at: { fontSize: 15, lineHeight: 20 },
  typed: { height: 7, borderRadius: 4, opacity: 0.5 },
  caret: { width: 2, height: 16, borderRadius: 1 }
})
