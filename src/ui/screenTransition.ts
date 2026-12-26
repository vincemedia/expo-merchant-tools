// How one screen gives way to the next.
//
// The native stack's transitions are the platform's own: a duration is the
// only thing about them you can change, so the curve and the shape of the move
// are whatever the OS says. The app's stack is therefore expo-router's
// JavaScript one (`expo-router/js-stack` — the vendored @react-navigation/stack,
// already inside expo-router, no new dependency), whose cards take a curve and
// an interpolation of their own.
//
// The move, in a line: the arriving screen comes a quarter of the way in from
// the right as it fades up, while the one it replaces shrinks a little, is
// shaded, and dissolves into the page behind it. Going back runs the same
// interpolation in reverse, so the two mirror without a second definition.
//
// A quarter of the *page*, not of the window. On a phone those are the same
// thing. On a 1376pt iPad a quarter of the window is 344pt, which is further
// than the page is wide: the move stopped reading as a page arriving and
// started reading as the whole tablet being shoved sideways. Clamped to the
// column it is the same 140pt however large the glass gets — and a phone,
// narrower than the column, is left exactly as it was.
//
// One curve, an ease-out, decided below against the vocabulary in
// src/ui/motion.ts: a screen is a much longer move than the elements that one
// describes, and wants a gentler curve than they do.
import { Animated, Easing } from 'react-native'
import type { StackCardStyleInterpolator, TransitionPreset } from 'expo-router/js-stack'
import { COLUMN_MAX } from './layout'

/** How far the arriving screen travels, as a share of the page's width. */
const SLIDE = 0.25
/** How small the leaving screen gets as it goes back. */
const RECEDE = 0.94
/** How dark the leaving screen is shaded under the arriving one. */
const DIM = 0.08
/**
 * Where the arriving screen is fully opaque. Before the end, or two screens
 * show through one another long enough to read as a smear; but not so early
 * that the fade is over before the glide has started.
 */
const OPAQUE_AT = 0.5
/**
 * How far into the retreat the leaving screen starts to dissolve. It holds
 * first: a screen that begins fading the moment it's touched looks like it was
 * dismissed, where one that draws back a little and then goes looks like it
 * was put down behind the new one.
 */
const FADES_AT = 0.35
/** And where it has finished dissolving, before it's covered over. */
const GONE_AT = 0.9

/**
 * cubic-bezier(0.33, 1, 0.68, 1) — ease-out-cubic, both ways.
 *
 * Ease-out and not ease-in-out: an even curve begins slowly, and the slow part
 * falls where the screen is answering a tap, so the first 50ms read as the app
 * thinking rather than as the screen leaving. Off at once, then decelerating
 * into place, is what feels answered.
 *
 * Cubic and not the vocabulary's ease-out-quint (src/ui/motion.ts), which is
 * right for a 150ms element but puts four fifths of a screen's move into its
 * first 100ms: at this distance that is a snap with a tail, not a glide.
 */
const EASE_OUT = Easing.bezier(0.33, 1, 0.68, 1)

type Spec = TransitionPreset['transitionSpec']

/**
 * Forward is a little longer than back: arriving should feel considered,
 * leaving should get out of the way.
 */
export const screenSpec: Spec = {
  open: { animation: 'timing', config: { duration: 340, easing: EASE_OUT } },
  close: { animation: 'timing', config: { duration: 290, easing: EASE_OUT } }
}

/**
 * A screen's whole life on one value, as the stack's own modal interpolation
 * does it: 0 is off to the right and not yet here, 1 is the screen you're on,
 * 2 is gone back behind the next one. Two progresses added, so the arrival and
 * the retreat are one curve and never fight over the same style.
 */
export const screenCard: StackCardStyleInterpolator = ({ current, next, inverted, layouts: { screen } }) => {
  const progress = Animated.add(current.progress, next ? next.progress : 0)

  return {
    cardStyle: {
      // up to opaque well before it lands, then whole until it is some way
      // back, and gone before it's covered: two screens showing through one
      // another reads as a smear, not as depth
      opacity: progress.interpolate({
        inputRange: [0, OPAQUE_AT, 1 + FADES_AT, 1 + GONE_AT, 2],
        outputRange: [0, 1, 1, 0, 0],
        extrapolate: 'clamp'
      }),
      transform: [
        {
          // a short glide in; nothing sideways on the way back, that's the
          // next screen's job
          translateX: Animated.multiply(
            progress.interpolate({ inputRange: [0, 1, 2], outputRange: [Math.min(screen.width, COLUMN_MAX) * SLIDE, 0, 0], extrapolate: 'clamp' }),
            inverted
          )
        },
        // scale about the card's own centre, after the glide, so the one isn't
        // measured in the other
        { scale: progress.interpolate({ inputRange: [0, 1, 2], outputRange: [1, 1, RECEDE], extrapolate: 'clamp' }) }
      ]
    },
    // the shade sits between this card and the one under it: the light
    // changing is what says "behind", more than the size does
    overlayStyle: { opacity: current.progress.interpolate({ inputRange: [0, 1], outputRange: [0, DIM], extrapolate: 'clamp' }) }
  }
}

/**
 * For screens that aren't a step deeper into anything — Welcome, and the
 * camera — which come up over what's already there rather than beside it.
 */
export const fadeCard: StackCardStyleInterpolator = ({ current }) => ({
  cardStyle: { opacity: current.progress.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolate: 'clamp' }) }
})

export const fadeSpec: Spec = {
  open: { animation: 'timing', config: { duration: 300, easing: EASE_OUT } },
  close: { animation: 'timing', config: { duration: 260, easing: EASE_OUT } }
}

/**
 * With the phone's "reduce motion" on, nothing travels: screens change over in
 * a fade short enough not to be read as movement (src/ui/motion.ts).
 */
export const reducedSpec: Spec = {
  open: { animation: 'timing', config: { duration: 140, easing: Easing.linear } },
  close: { animation: 'timing', config: { duration: 140, easing: Easing.linear } }
}
