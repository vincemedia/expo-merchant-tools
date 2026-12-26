// The wait while the first wallet is made.
//
// This is not a loading skeleton and must not look like one. A skeleton says
// "your things are coming back" and is therefore shaped like the things you
// already had — which is what Home draws on every later launch (prefs.homeShape,
// TxRowSkeleton, AssetRowSkeleton). This says the opposite: something is being
// made that did not exist a second ago, and there is nothing of yours to
// shape it like. So it is hex, not grey bars.
//
// The characters are decorative. Nothing real is on screen — not the secret,
// not the identity key, not an address — because this is a moment people
// screenshot and film, and a wallet's birth is a bad time to put a permanent
// identifier where a camera can reach it. Random bytes read exactly the same
// and leak nothing.
//
// ── Why it never stops ──
//
// What this stands for is key generation, which runs until there is a wallet
// and does not wind down early. An earlier version decelerated and came to
// rest after about thirteen seconds, on the theory that a constant churn
// reads as static. That was wrong: the label still says "Creating wallet"
// while the block sits frozen, which tells the viewer something untrue about
// what the app is doing. It now turns over at a steady rate for as long as
// the screen is up.
//
// ── Why none of it is driven from JavaScript ──
//
// This screen is on exactly while createNewWallet runs: key generation,
// storage writes, the handle claim. All of that is on the JS thread, and an
// animation ticking a setInterval on that same thread is the one that stutters
// when the work lands. So every frame here is decided once, at mount, and the
// motion is Reanimated CSS animations, which run on the UI thread and carry on
// regardless of what JS is doing.
//
// The churn is therefore not characters being changed. It is several
// pre-built versions of each row, stacked, with one visible at a time. Each
// version differs from the one before it in only a few of its characters, so a
// swap changes just those and the rest sit still.
//
// They swap rather than cross-fade on purpose: two half-opacity layers
// composite to 75%, not 100%, so a fade would dim every *unchanged* character
// on every transition — a pulse across the whole block. A hard cut has none of
// that, and is truer anyway, since digital readouts cut rather than dissolve.
import React, { useMemo } from 'react'
import { Platform, StyleSheet, Text, View } from 'react-native'
import Animated, { css } from 'react-native-reanimated'
import { font, radii, usePalette } from '../theme'
import { Gradient } from '../ui/Soft'
import { useReducedMotion } from '../ui/motion'
import { FRAMES, buildRow } from './hexCycle'

const ROWS = 4

/** One loop on the first row. Later rows take a little longer, so the four never swap in unison. */
const LOOP_MS = 9000
/** The highlight's own loop, deliberately not a multiple of the one above. */
const SWEEP_MS = 3400

const LINE = 18
const GAP = 6
const PAD = 18
const GRID_H = ROWS * LINE + (ROWS - 1) * GAP
const CARD_H = GRID_H + PAD * 2
/** Tall enough to be a band of light rather than a line. */
const SWEEP_H = Math.round(CARD_H * 0.55)

/**
 * A fixed-width face, so a character turning over never shifts the ones beside
 * it. No monospace is bundled with the app (src/theme: Nunito and Caveat only),
 * and the platform's own is always there.
 */
const MONO = Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' })

/**
 * Visible for its own slot and nothing else. The pairs of stops a thousandth
 * apart are the hard cut: Reanimated interpolates between keyframe offsets, so
 * a step has to be written as a ramp too short to see.
 *
 * The slots are equal, because the row turns over at a steady rate. The last
 * one holds to 100% and the first takes over at 0%, which is where the loop
 * closes — and it closes invisibly, since the last version's characters are the
 * ones the first version was built from.
 */
const slotFrames = (i: number) => {
  const from = i / FRAMES
  const to = (i + 1) / FRAMES
  const pc = (n: number) => `${Math.min(100, Math.max(0, n * 100)).toFixed(2)}%`
  return css.keyframes({
    '0%': { opacity: i === 0 ? 1 : 0 },
    ...(i === 0 ? {} : { [pc(from - 0.001)]: { opacity: 0 } }),
    [pc(from)]: { opacity: 1 },
    [pc(to - 0.001)]: { opacity: 1 },
    ...(i === FRAMES - 1 ? {} : { [pc(to)]: { opacity: 0 } }),
    '100%': { opacity: i === FRAMES - 1 ? 1 : 0 }
  })
}

/** A band of light crossing the block, under the churn rather than instead of it. */
const sweep = css.keyframes({
  '0%': { transform: [{ translateY: -SWEEP_H }] },
  '100%': { transform: [{ translateY: CARD_H }] }
})

export function CreatingWallet({ label }: { label: string }) {
  const palette = usePalette()
  const still = useReducedMotion()
  // One pass, at mount, and never again: after this the component does no work
  // at all and nothing it draws depends on the JS thread.
  const rows = useMemo(() => Array.from({ length: ROWS }, buildRow), [])
  const slots = useMemo(() => Array.from({ length: FRAMES }, (_, i) => slotFrames(i)), [])

  return (
    <View style={styles.root}>
      <View style={[styles.panel, { height: CARD_H, backgroundColor: palette.card, borderColor: palette.border }]}>
        <Gradient
          direction="b"
          radius={radii['2xl']}
          stops={[
            { offset: 0, color: palette.gold, opacity: 0.1 },
            { offset: 1, color: palette.card, opacity: 0 }
          ]}
        />
        {/* decorative: a screen reader is told what is happening by the label
            below, not by eighty random characters */}
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.grid}>
          {rows.map((frames, r) => (
            <View key={r} style={styles.line}>
              {frames.map((frame, i) => (
                <Animated.View
                  key={i}
                  // stacked, so every version sits in the same place and the
                  // row's height never depends on which one is showing
                  style={[
                    i === 0 ? styles.first : styles.over,
                    still
                      ? { opacity: i === 0 ? 1 : 0 }
                      : {
                          animationName: slots[i],
                          // each row turns over at its own rate, so the four
                          // never land together and the block never pulses
                          animationDuration: LOOP_MS + r * 900,
                          animationDelay: r * 240,
                          animationIterationCount: 'infinite'
                        }
                  ]}
                >
                  <Text numberOfLines={1} style={[styles.hex, { color: palette.mutedForeground }]}>
                    {frame.chars.map((c, n) => (
                      <Text key={n} style={frame.fresh.has(n) ? { color: palette.goldDeep } : undefined}>
                        {c}
                      </Text>
                    ))}
                  </Text>
                </Animated.View>
              ))}
            </View>
          ))}
        </View>
        {!still && (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.sweep,
              { height: SWEEP_H, animationName: sweep, animationDuration: SWEEP_MS, animationIterationCount: 'infinite' }
            ]}
          >
            <Gradient
              direction="b"
              stops={[
                { offset: 0, color: palette.gold, opacity: 0 },
                { offset: 0.5, color: palette.gold, opacity: 0.13 },
                { offset: 1, color: palette.gold, opacity: 0 }
              ]}
            />
          </Animated.View>
        )}
      </View>
      {/* Steady, deliberately. A pulsing label is what a skeleton does, and the
          block above is already all the life this needs; dimming the one word
          that says what is happening only makes it harder to read. */}
      <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={[font(600), styles.label, { color: palette.foreground }]}>
        {label}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { alignItems: 'center', gap: 20, paddingVertical: 12 },
  panel: { borderRadius: radii['2xl'], borderWidth: 1, paddingVertical: PAD, paddingHorizontal: PAD, overflow: 'hidden' },
  grid: { gap: GAP },
  line: { height: LINE },
  /** the one that holds the row's width; the rest are laid over it */
  first: {},
  over: { position: 'absolute', left: 0, top: 0 },
  hex: { fontFamily: MONO, fontSize: 13, lineHeight: LINE, letterSpacing: 2 },
  sweep: { position: 'absolute', left: 0, right: 0, top: 0 },
  label: { fontSize: 17, lineHeight: 24, textAlign: 'center' }
})
