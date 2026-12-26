// The prototype's sliding-blocks loader (components/counter-loading.tsx):
// a 3x5 grid of ink blocks, ten of which wander left and right on a ten-second
// loop, two of the fifteen left empty. Its keyframes are the prototype's,
// kept as the share of the loop each one falls on.
//
// Every block that slides right starts in the first or second column, and the
// two that slide left start in the third, so nothing ever leaves the grid: the
// box is the grid's own size and the whole thing centres on it.
import React from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { css } from 'react-native-reanimated'
import { usePalette } from '../theme'
import { useReducedMotion } from './motion'

const CELL = 10
const GAP = 4
/** one cell across: what a block moves by, and twice it for the long slides */
const STEP = CELL + GAP
const COLS = 3
const ROWS = 5
const GRID_W = COLS * CELL + (COLS - 1) * GAP
const GRID_H = ROWS * CELL + (ROWS - 1) * GAP

/** The blocks that stay empty (the prototype's .cl-5 and .cl-11). */
const EMPTY = new Set([5, 11])

/** Each moving block's loop: the share of it, against how far it has slid. */
const SLIDES: Record<number, Record<string, number>> = {
  1: { '0%': 0, '10%': 2, '20%': 0, '100%': 0 },
  2: { '0%': 0, '10%': 1, '20%': 0, '30%': 0, '40%': 1, '50%': 0, '100%': 0 },
  4: { '0%': 0, '10%': 2, '20%': 2, '30%': 2, '40%': 0, '60%': 0, '70%': 2, '80%': 0, '100%': 0 },
  6: { '0%': 0, '40%': 0, '50%': -2, '60%': -2, '70%': 0, '100%': 0 },
  7: { '0%': 0, '10%': 2, '20%': 0, '60%': 0, '70%': 2, '80%': 0, '100%': 0 },
  8: { '0%': 1, '10%': 1, '20%': 0, '60%': 0, '70%': 1, '80%': 0, '90%': 0, '100%': 1 },
  10: { '0%': 0, '10%': 2, '20%': 0, '30%': 2, '40%': 2, '50%': 2, '60%': 0, '70%': 2, '80%': 0, '90%': 2, '100%': 0 },
  12: { '0%': 0, '10%': 0, '20%': -2, '30%': 0, '100%': 0 },
  13: { '0%': 0, '10%': 2, '20%': 0, '30%': 0, '40%': 2, '50%': 0, '70%': 2, '80%': 0, '100%': 0 },
  14: { '0%': 0, '10%': 1, '20%': 0, '30%': 0, '40%': 1, '50%': 0, '70%': 1, '80%': 0, '100%': 0 }
}

/** Built once: a keyframes rule per block, so a re-render doesn't restart the loop. */
const FRAMES = Object.fromEntries(
  Object.entries(SLIDES).map(([i, stops]) => [
    i,
    css.keyframes(Object.fromEntries(Object.entries(stops).map(([at, cells]) => [at, { transform: [{ translateX: cells * STEP }] }])))
  ])
)

/** The loader at the prototype's size: 38 x 66, in a box with room to wander. */
export function CounterLoading() {
  const palette = usePalette()
  const still = useReducedMotion()
  return (
    <View style={styles.box} accessible={false} importantForAccessibility="no-hide-descendants">
      {Array.from({ length: COLS * ROWS }, (_, n) => {
        const i = n + 1
        if (EMPTY.has(i)) return null
        const frames = FRAMES[i]
        return (
          <Animated.View
            key={i}
            style={[
              styles.cell,
              {
                backgroundColor: palette.ink,
                left: ((i - 1) % COLS) * STEP,
                top: Math.floor((i - 1) / COLS) * STEP
              },
              // the prototype stops them all under "reduce motion"
              still || !frames
                ? null
                : { animationName: frames, animationDuration: 10000, animationIterationCount: 'infinite', animationFillMode: 'both' }
            ]}
          />
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  box: { width: GRID_W, height: GRID_H },
  cell: { position: 'absolute', width: CELL, height: CELL, borderRadius: 3 }
})
