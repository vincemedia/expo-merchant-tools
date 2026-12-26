// Contacts' empty states, as one family: the app's own avatar discs -- the
// same portraits on the same pastel grounds the facepile on welcome card 1
// uses -- over the gold glow the Activity coin sits on, so the two screens'
// empty states read as siblings.
//
//   'none'        nobody yet: three discs gather into a facepile, and go again
//   'favourites'  nobody starred: one disc breathes, a gold star pops on it
//   'search'      nobody found: the slot for a face, dashed and empty, with
//                 two faces drifting away from it
//
// Everything is plain views and transforms on a loop, and holds still under
// Reduce Motion.
import React from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { css } from 'react-native-reanimated'
import { Star } from 'lucide-react-native'
import { usePalette } from '../theme'
import { Avatar, type AvatarBg, type Portrait } from '../ui/Avatar'
import { useReducedMotion } from '../ui/motion'
import { SoftEllipse } from '../ui/Soft'

export type ContactsArtKind = 'none' | 'favourites' | 'search'

/** The stage every variation is drawn in, as Activity's empty art. */
const BOX = 112
const DISC = 42
/** how far each disc laps the one before it, in the gathered row */
const LAP = 12
const ROW = DISC * 3 - LAP * 2

/** The three the family is drawn from, in the facepile's own pairings. */
const FACES: { portrait: Portrait; bg: AvatarBg }[] = [
  { portrait: 'whale', bg: 'sky' },
  { portrait: 'dragon', bg: 'butter' },
  { portrait: 'unicorn', bg: 'lavender' }
]

/** One beat of every variation, so the three keep time with each other. */
const BEAT = 4200

/** A disc coming in from `dx` to its place in the row, and leaving again. */
const gather = (dx: number) =>
  css.keyframes({
    '0%': { opacity: 0, transform: [{ translateX: dx }, { scale: 0.88 }] },
    '20%': { opacity: 1, transform: [{ translateX: 0 }, { scale: 1 }] },
    '74%': { opacity: 1, transform: [{ translateX: 0 }, { scale: 1 }] },
    '88%': { opacity: 0, transform: [{ translateX: dx * 0.45 }, { scale: 0.94 }] },
    '100%': { opacity: 0, transform: [{ translateX: dx }, { scale: 0.88 }] }
  })

/** The starred one: a breath, so it is plainly the piece the star lands on. */
const breathe = css.keyframes({
  '0%': { transform: [{ scale: 1 }] },
  '50%': { transform: [{ scale: 1.05 }] },
  '100%': { transform: [{ scale: 1 }] }
})

/** The star arriving: thrown on, overshooting, then held. */
const starOn = css.keyframes({
  '0%': { opacity: 0, transform: [{ scale: 0 }, { rotate: '-50deg' }] },
  '18%': { opacity: 1, transform: [{ scale: 1.2 }, { rotate: '8deg' }] },
  '28%': { opacity: 1, transform: [{ scale: 1 }, { rotate: '0deg' }] },
  '76%': { opacity: 1, transform: [{ scale: 1 }, { rotate: '0deg' }] },
  '88%': { opacity: 0, transform: [{ scale: 0.85 }, { rotate: '0deg' }] },
  '100%': { opacity: 0, transform: [{ scale: 0 }, { rotate: '-50deg' }] }
})

/** The empty slot, breathing where a face would be. */
const slot = css.keyframes({
  '0%': { opacity: 0.4, transform: [{ scale: 0.94 }] },
  '50%': { opacity: 0.85, transform: [{ scale: 1.04 }] },
  '100%': { opacity: 0.4, transform: [{ scale: 0.94 }] }
})

/** The two that are not the one being looked for, drifting off. */
const drift = (dx: number) =>
  css.keyframes({
    '0%': { opacity: 0.45, transform: [{ translateX: 0 }] },
    '50%': { opacity: 0.2, transform: [{ translateX: dx }] },
    '100%': { opacity: 0.45, transform: [{ translateX: 0 }] }
  })

const loop = (name: ReturnType<typeof css.keyframes>, duration = BEAT, delay = 0) =>
  ({
    animationName: name,
    animationDuration: duration,
    animationDelay: delay,
    animationIterationCount: 'infinite',
    animationTimingFunction: 'ease-in-out',
    animationFillMode: 'both'
  }) as const

export function ContactsArt({ kind }: { kind: ContactsArtKind }) {
  const palette = usePalette()
  const still = useReducedMotion()
  return (
    <View style={styles.stage} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <SoftEllipse
        frame={{ left: -32, top: -32, width: BOX + 64, height: BOX + 64 }}
        color={palette.gold}
        opacity={0.25}
        blur={64}
      />

      {kind === 'none' &&
        FACES.map((f, i) => (
          <Animated.View
            key={f.portrait}
            style={[
              styles.inRow,
              { left: (BOX - ROW) / 2 + i * (DISC - LAP), zIndex: 3 - i },
              still ? null : loop(gather(i === 0 ? -30 : i === 2 ? 30 : 0), BEAT, i * 160)
            ]}
          >
            <Avatar portrait={f.portrait} bg={f.bg} size={DISC} />
          </Animated.View>
        ))}

      {kind === 'favourites' && (
        <>
          <Animated.View style={[styles.single, still ? null : loop(breathe, BEAT)]}>
            <Avatar portrait="dragon" bg="butter" size={56} />
          </Animated.View>
          <Animated.View style={[styles.star, { backgroundColor: palette.gold }, still ? null : loop(starOn, BEAT)]}>
            <Star size={13} color={palette.goldForeground} fill={palette.goldForeground} strokeWidth={2} />
          </Animated.View>
        </>
      )}

      {kind === 'search' && (
        <>
          {[FACES[0], FACES[2]].map((f, i) => (
            <Animated.View
              key={f.portrait}
              style={[
                styles.aside,
                { left: i === 0 ? 2 : BOX - 38 - 2 },
                still ? null : loop(drift(i === 0 ? -6 : 6), BEAT)
              ]}
            >
              <Avatar portrait={f.portrait} bg={f.bg} size={38} />
            </Animated.View>
          ))}
          <Animated.View
            style={[styles.slot, { borderColor: palette.mutedForeground }, still ? null : loop(slot, BEAT)]}
          />
        </>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  stage: { width: BOX, height: BOX, alignItems: 'center', justifyContent: 'center' },
  inRow: { position: 'absolute', top: (BOX - DISC) / 2 },
  single: { position: 'absolute', top: (BOX - 56) / 2, left: (BOX - 56) / 2 },
  // on the disc's shoulder, as a badge rather than beside it
  star: {
    position: 'absolute',
    top: (BOX - 56) / 2 - 4,
    left: (BOX + 56) / 2 - 18,
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center'
  },
  aside: { position: 'absolute', top: (BOX - 38) / 2 },
  // the shape of a face, with nobody in it
  slot: {
    position: 'absolute',
    top: (BOX - 48) / 2,
    left: (BOX - 48) / 2,
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderStyle: 'dashed'
  }
})
