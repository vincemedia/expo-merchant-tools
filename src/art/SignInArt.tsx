// "Scan to sign in": the whole exchange, in a loop.
//
// A website asks you to connect, you scan the code it shows, and it knows who
// you are. Showing only the code said what to point the camera at but never
// why, so the three beats are all here: the Connect wallet button, the code it
// opens, and the page signed in as you afterwards.
//
// Family as the rest: Activity's gold glow, the app's own card, border and
// avatars, its shared bob, plain views and transforms on a loop, and still
// under Reduce Motion.
import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import Animated, { css } from 'react-native-reanimated'
import { Check } from 'lucide-react-native'
import { font, useIsDark, usePalette } from '../theme'
import { useAppT } from '../i18n'
import { Avatar } from '../ui/Avatar'
import { coinBob, useReducedMotion } from '../ui/motion'
import { SoftEllipse } from '../ui/Soft'

const W = 224
const H = 178
const CARD_W = 152
const CARD_H = 136
/** the code on the page */
const QR = 72
const CELL = QR / 9
/** connect, scan, signed in: one turn of all three */
const BEAT = 6400

/** The window's own buttons, in the colours every desktop browser wears. */
const LIGHTS = ['#ff5f57', '#febc2e', '#28c840']

/**
 * A code's worth of squares: three finders and noise between them, which is
 * what a QR reads as at this size. Not a real code, and nothing will scan it.
 */
const CODE = [
  '111010111',
  '101000101',
  '111011111',
  '000101000',
  '101110101',
  '000101000',
  '111010011',
  '101001001',
  '111011010'
]

/** Beat one: the button the site shows, pressed at the end of its turn. */
const connect = css.keyframes({
  '0%': { opacity: 0, transform: [{ scale: 0.9 }] },
  '5%': { opacity: 1, transform: [{ scale: 1 }] },
  '20%': { opacity: 1, transform: [{ scale: 1 }] },
  '23%': { opacity: 1, transform: [{ scale: 0.93 }] },
  '26%': { opacity: 1, transform: [{ scale: 1 }] },
  '30%': { opacity: 0, transform: [{ scale: 0.96 }] },
  '92%': { opacity: 0, transform: [{ scale: 0.9 }] },
  '100%': { opacity: 0, transform: [{ scale: 0.9 }] }
})

/** Beat two: the code it opens. */
const code = css.keyframes({
  '0%': { opacity: 0, transform: [{ scale: 0.92 }] },
  '27%': { opacity: 0, transform: [{ scale: 0.92 }] },
  '33%': { opacity: 1, transform: [{ scale: 1 }] },
  '58%': { opacity: 1, transform: [{ scale: 1 }] },
  '63%': { opacity: 0, transform: [{ scale: 0.96 }] },
  '100%': { opacity: 0, transform: [{ scale: 0.92 }] }
})

/** The line reading it, lit only while it travels. */
const sweep = css.keyframes({
  '0%': { opacity: 0, transform: [{ translateY: 0 }] },
  '36%': { opacity: 0, transform: [{ translateY: 0 }] },
  '38%': { opacity: 1, transform: [{ translateY: 0 }] },
  '55%': { opacity: 1, transform: [{ translateY: QR - 2 }] },
  '58%': { opacity: 0, transform: [{ translateY: QR - 2 }] },
  '100%': { opacity: 0, transform: [{ translateY: 0 }] }
})

/** Beat three: the same page, knowing who you are. */
const signedIn = css.keyframes({
  '0%': { opacity: 0, transform: [{ scale: 0.92 }] },
  '60%': { opacity: 0, transform: [{ scale: 0.92 }] },
  '66%': { opacity: 1, transform: [{ scale: 1 }] },
  '88%': { opacity: 1, transform: [{ scale: 1 }] },
  '93%': { opacity: 0, transform: [{ scale: 0.96 }] },
  '100%': { opacity: 0, transform: [{ scale: 0.92 }] }
})

/** The tick on the corner, as the page turns over. */
const stamp = css.keyframes({
  '0%': { opacity: 0, transform: [{ scale: 0 }, { rotate: '-40deg' }] },
  '60%': { opacity: 0, transform: [{ scale: 0 }, { rotate: '-40deg' }] },
  '66%': { opacity: 1, transform: [{ scale: 1.2 }, { rotate: '6deg' }] },
  '70%': { opacity: 1, transform: [{ scale: 1 }, { rotate: '0deg' }] },
  '88%': { opacity: 1, transform: [{ scale: 1 }, { rotate: '0deg' }] },
  '93%': { opacity: 0, transform: [{ scale: 0.82 }, { rotate: '0deg' }] },
  '100%': { opacity: 0, transform: [{ scale: 0 }, { rotate: '-40deg' }] }
})

/** The light it goes out with. */
const halo = css.keyframes({
  '0%': { opacity: 0, transform: [{ scale: 0.7 }] },
  '60%': { opacity: 0, transform: [{ scale: 0.7 }] },
  '67%': { opacity: 0.5, transform: [{ scale: 0.85 }] },
  '80%': { opacity: 0, transform: [{ scale: 1.3 }] },
  '100%': { opacity: 0, transform: [{ scale: 1.3 }] }
})

const loop = (name: ReturnType<typeof css.keyframes>, duration = BEAT) => ({
  animationName: name,
  animationDuration: duration,
  animationIterationCount: 'infinite' as const,
  animationTimingFunction: 'ease-in-out' as const,
  animationFillMode: 'both' as const
})

export function SignInArt() {
  const palette = usePalette()
  const t = useAppT()
  const dark = useIsDark()
  const still = useReducedMotion()
  return (
    <View style={styles.stage} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <SoftEllipse
        frame={{ left: W / 2 - 84, top: 2, width: 168, height: 152 }}
        color={palette.gold}
        opacity={0.22}
        blur={56}
      />
      {/* the ground it floats over, which stays put while it bobs */}
      <SoftEllipse
        frame={{ left: W / 2 - 54, top: H - 26, width: 108, height: 18 }}
        color="#000000"
        opacity={dark ? 0.55 : 0.2}
        blur={20}
      />

      <Animated.View style={[styles.lift, still ? null : loop(coinBob, 5200)]}>
        <View
          style={[
            styles.card,
            {
              backgroundColor: palette.card,
              boxShadow: `0 10px 15px -3px rgba(0,0,0,${dark ? 0.5 : 0.16}), 0 0 0 1px ${palette.border}`
            }
          ]}
        >
          {/* the page it is on: a browser's own bar, kept quiet */}
          <View style={[styles.chrome, { borderBottomColor: palette.border }]}>
            {LIGHTS.map(c => (
              <View key={c} style={[styles.dot, { backgroundColor: c }]} />
            ))}
            <View style={[styles.address, { backgroundColor: palette.mutedForeground + '2e' }]} />
          </View>

          <View style={styles.page}>
            {/* 1 — what the site asks */}
            <Animated.View style={[styles.state, still ? { opacity: 1 } : loop(connect)]}>
              <View style={[styles.button, { backgroundColor: palette.gold }]}>
                <Text numberOfLines={1} style={[font(700), styles.buttonText, { color: palette.goldForeground }]}>
                  {t('print.art.connectWallet')}
                </Text>
              </View>
            </Animated.View>

            {/* 2 — the code it opens, and the line reading it */}
            <Animated.View style={[styles.state, still ? { opacity: 0 } : loop(code)]}>
              <View style={styles.code}>
                {CODE.flatMap((row, r) =>
                  row
                    .split('')
                    .map((bit, c) =>
                      bit === '1' ? (
                        <View
                          key={`${r}-${c}`}
                          style={{
                            position: 'absolute',
                            left: c * CELL,
                            top: r * CELL,
                            width: CELL,
                            height: CELL,
                            backgroundColor: palette.foreground
                          }}
                        />
                      ) : null
                    )
                )}
                <Animated.View
                  style={[
                    styles.line,
                    { backgroundColor: palette.gold, boxShadow: `0 0 12px 3px ${palette.gold}66` },
                    still ? { opacity: 0 } : loop(sweep)
                  ]}
                />
              </View>
            </Animated.View>

            {/* 3 — the same page, signed in as you */}
            <Animated.View style={[styles.state, still ? { opacity: 0 } : loop(signedIn)]}>
              <Avatar portrait="whale" bg="sky" size={40} />
              <View style={[styles.nameBar, { backgroundColor: palette.foreground + '99' }]} />
              <View style={[styles.subBar, { backgroundColor: palette.mutedForeground + '66' }]} />
            </Animated.View>
          </View>
        </View>

        {/* and you are in */}
        <Animated.View style={[styles.halo, { borderColor: palette.gold }, still ? { opacity: 0 } : loop(halo)]} />
        <Animated.View style={[styles.tick, { backgroundColor: palette.gold }, still ? { opacity: 0 } : loop(stamp)]}>
          <Check size={17} color={palette.goldForeground} strokeWidth={3} />
        </Animated.View>
      </Animated.View>
    </View>
  )
}

const TICK = 32

const styles = StyleSheet.create({
  stage: { width: W, height: H, alignItems: 'center', justifyContent: 'flex-start' },
  lift: { width: CARD_W, height: CARD_H, marginTop: 10 },
  card: { width: CARD_W, height: CARD_H, borderRadius: 16, overflow: 'hidden' },
  chrome: {
    height: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    borderBottomWidth: StyleSheet.hairlineWidth
  },
  dot: { width: 5, height: 5, borderRadius: 2.5 },
  address: { flex: 1, height: 6, borderRadius: 3, marginLeft: 5, marginRight: 2 },
  // the three states share the page, one at a time
  page: { flex: 1 },
  state: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', gap: 7 },
  button: { borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  buttonText: { fontSize: 12, lineHeight: 16 },
  code: { width: QR, height: QR },
  line: { position: 'absolute', left: -5, right: -5, height: 2, borderRadius: 1 },
  nameBar: { width: 54, height: 7, borderRadius: 4 },
  subBar: { width: 34, height: 5, borderRadius: 3 },
  // on the page's corner, half off it
  tick: {
    position: 'absolute',
    right: -TICK / 3,
    bottom: -TICK / 3,
    width: TICK,
    height: TICK,
    borderRadius: TICK / 2,
    alignItems: 'center',
    justifyContent: 'center'
  },
  halo: {
    position: 'absolute',
    right: -TICK / 3 - 7,
    bottom: -TICK / 3 - 7,
    width: TICK + 14,
    height: TICK + 14,
    borderRadius: (TICK + 14) / 2,
    borderWidth: 2
  }
})
