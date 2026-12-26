// "Get notified when you're paid" (src/notify/NotifyPrompt): a payment landing
// on the tilted phone. A notification slides down onto the screen with a gold
// coin on it, the bell shivers as it arrives, a ring of light goes out from it,
// and it slips away again. It loops, so the sheet is never still, and holds
// still entirely under Reduce Motion.
//
// The phone is the same TiltedPhone the Welcome screens and Backed up use, so
// this reads as the same hand as the rest of the app's art.
import React from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { css, cubicBezier } from 'react-native-reanimated'
import { BellRing } from 'lucide-react-native'
import { useIsDark, usePalette } from '../theme'
import { BsvMark } from '../ui/BsvMark'
import { useReducedMotion } from '../ui/motion'
import { OVER_3D, SoftEllipse } from '../ui/Soft'
import { TiltedPhone } from './TiltedPhone'

const W = 232
const H = 168
/** one arrival, start to start */
const BEAT = 3800
const SETTLE = cubicBezier(0.34, 1.3, 0.64, 1)

/** The notification: down onto the screen, held, then away. */
const slide = css.keyframes({
  '0%': { opacity: 0, transform: [{ translateY: -26 }, { scale: 0.94 }] },
  '14%': { opacity: 1, transform: [{ translateY: 0 }, { scale: 1 }] },
  '68%': { opacity: 1, transform: [{ translateY: 0 }, { scale: 1 }] },
  '80%': { opacity: 0, transform: [{ translateY: -12 }, { scale: 0.97 }] },
  '100%': { opacity: 0, transform: [{ translateY: -26 }, { scale: 0.94 }] }
})

/** The bell shivers as it lands, then holds. */
const shiver = css.keyframes({
  '0%': { transform: [{ rotate: '0deg' }] },
  '14%': { transform: [{ rotate: '0deg' }] },
  '18%': { transform: [{ rotate: '-14deg' }] },
  '22%': { transform: [{ rotate: '11deg' }] },
  '26%': { transform: [{ rotate: '-7deg' }] },
  '30%': { transform: [{ rotate: '4deg' }] },
  '34%': { transform: [{ rotate: '0deg' }] },
  '100%': { transform: [{ rotate: '0deg' }] }
})

/** The light that goes out from it as it arrives. */
const ping = css.keyframes({
  '0%': { opacity: 0, transform: [{ scale: 0.6 }] },
  '14%': { opacity: 0.55, transform: [{ scale: 0.7 }] },
  '46%': { opacity: 0, transform: [{ scale: 1.35 }] },
  '100%': { opacity: 0, transform: [{ scale: 1.35 }] }
})

const loop = (name: ReturnType<typeof css.keyframes>) => ({
  animationName: name,
  animationDuration: BEAT,
  animationIterationCount: 'infinite' as const,
  animationTimingFunction: SETTLE,
  animationFillMode: 'both' as const
})

export function NotifyArt() {
  const palette = usePalette()
  const dark = useIsDark()
  const still = useReducedMotion()
  return (
    <View style={styles.stage} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <SoftEllipse
        frame={{ left: 36, top: 24, width: W - 72, height: H - 72 }}
        color={palette.gold}
        opacity={0.22}
        blur={40}
      />
      <SoftEllipse
        frame={{ left: W / 2 - 56, top: H - 34, width: 112, height: 20 }}
        color="#000000"
        opacity={dark ? 0.6 : 0.22}
        blur={24}
      />

      {/* the wallet it lands on: a balance and a couple of rows, kept quiet */}
      <TiltedPhone pose={{ rx: 16, ry: -14, rz: -8 }} height={132} width={66} gap={5}>
        <View style={styles.mark}>
          <BsvMark size={18} />
        </View>
        <View style={[styles.bar, { width: 38, height: 7, backgroundColor: palette.foreground + '66' }]} />
        <View style={[styles.bar, { width: 30, backgroundColor: palette.mutedForeground + '55' }]} />
        <View style={[styles.bar, { width: 34, backgroundColor: palette.mutedForeground + '40' }]} />
      </TiltedPhone>

      {/* the ring of light the arrival sends out */}
      <Animated.View style={[styles.ping, { borderColor: palette.gold }, still ? { opacity: 0 } : loop(ping)]} />

      {/* the notification itself */}
      <Animated.View
        style={[
          styles.card,
          {
            backgroundColor: palette.card,
            boxShadow: `0 10px 15px -3px rgba(0,0,0,${dark ? 0.5 : 0.18}), 0 4px 6px -4px rgba(0,0,0,0.12), 0 0 0 1px ${palette.border}`
          },
          still ? null : loop(slide)
        ]}
      >
        <Animated.View style={[styles.coin, { backgroundColor: palette.gold }, still ? null : loop(shiver)]}>
          <BellRing size={14} color={palette.goldForeground} strokeWidth={2.4} />
        </Animated.View>
        <View style={styles.lines}>
          <View style={[styles.line, { width: 54, backgroundColor: palette.foreground + 'cc' }]} />
          <View style={[styles.line, { width: 34, height: 5, backgroundColor: palette.mutedForeground + '66' }]} />
        </View>
      </Animated.View>
    </View>
  )
}

const styles = StyleSheet.create({
  stage: { width: W, height: H, alignItems: 'center', justifyContent: 'center' },
  // the phone's own screen: the mark, then the quiet rows under it
  mark: { paddingTop: 6, paddingBottom: 2 },
  bar: { height: 5, borderRadius: 3 },
  // the notification sits across the phone's upper half, over the tilt
  card: {
    position: 'absolute',
    zIndex: OVER_3D + 10,
    left: 44,
    top: 34,
    width: 120,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 8,
    transformOrigin: 'top'
  },
  coin: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  lines: { gap: 5 },
  line: { height: 6, borderRadius: 3 },
  ping: {
    position: 'absolute',
    zIndex: OVER_3D + 20,
    left: 44,
    top: 32,
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 2
  }
})
