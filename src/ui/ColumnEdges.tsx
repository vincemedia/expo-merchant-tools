// What the glass either side of the column is for.
//
// Every screen in this app is one centred column (src/ui/layout.ts), which
// on a phone is the whole width and on a 1376pt iPad leaves about 400pt of
// nothing on each side. Nothing is honest — the column really is where the
// screen is — but a stack of cards floating in two equal slabs of flat
// background reads as a phone screenshot pasted onto a tablet rather than as
// a page with margins.
//
// So this draws a page lying on a desk, lit from above, and it takes two
// components to do it, because the page and the desk are no longer in the
// same place.
//
// ── Which side of the card you are on ──────────────────────────────────────
//
// A column screen's card is capped to COLUMN_MAX (app/_layout.tsx, via
// src/ui/pageCard), so the card *is* the page and the glass either side
// belongs to the app rather than to any screen. A screen therefore cannot
// draw its own margins: its card is 560pt wide and `overflow: hidden`, and
// anything it positions against the window lands on the page instead. So:
//
//   ColumnEdges  inside a screen, and only ever the page itself.
//   ColumnGlass  once, in the layout behind the stack, for everything else.
//
// `ColumnGlass` needs no width test of its own. A screen whose card spans the
// window — the camera, onboarding — paints over it, and so do the two-pane
// screens when they have two panes; it shows exactly when there is glass to
// show through, which is the same condition it would have had to compute.
//
// ── The two themes want opposite levers ────────────────────────────────────
//
// The first version lifted the page toward `surfaceRaised` in both themes,
// on the reasoning that it is the one tone lighter than `background` in each
// — a tint toward `foreground` would darken the margins by day and brighten
// them by night, which is not one effect but two. That reasoning is right
// about `foreground` and wrong about the conclusion, because black is not
// `foreground`: it darkens in both.
//
// What the arithmetic then says is that the themes are not symmetric at all.
// Light has a desk at #f4f3f0 and a page at #ffffff, so there is room below
// the desk and almost none above the page. Dark has a desk at #0b0b0d, which
// is nearly black already and has nowhere left to go, so the page is the only
// thing that can move. Each theme spends its effect on the side with room,
// and the edge below reverses its sign for the same reason.
import React from 'react'
import { StyleSheet, View, useWindowDimensions } from 'react-native'
import { useIsDark, usePalette } from '../theme'
import { Glow, Gradient } from './Soft'
import { COLUMN_MAX, gutterFor } from './layout'

/**
 * How much of the raised tone is allowed through: enough to separate the
 * page from the desk, not enough to make the column a card.
 */
export const PAGE_LIFT = '66'

/** The shade the desk takes in light, where there is room under it. */
const DESK_SHADE = '#00000010'

/**
 * How far the page's edge reaches onto the desk.
 *
 * A hairline is a drawing of an edge; this is an edge. It is drawn as a
 * gradient rather than a native shadow so that iOS and Android agree — this
 * layer sits behind the whole stack, which is where `shadowRadius` and
 * `elevation` stop resembling each other.
 */
const EDGE = 28
/**
 * Light: the page casts onto the desk. Dark: it spills light onto it instead.
 *
 * The dark figure is bounded by the page, not chosen for taste: `surfaceRaised`
 * over `background` is 11 + 16a, and the page itself sits at 17, so anything
 * past ~0.37 makes the spill brighter than the thing casting it. Measured on
 * an iPad at 0.6 it reached 21 against the page's 17 — a halo lit from
 * nowhere.
 */
const EDGE_IN_LIGHT = 0.07
const EDGE_IN_DARK = 0.34

/** The light the page is read by, crossing both margins so the glass is lit space rather than two dead slabs. */
const BLOOM_IN_LIGHT = 0.05
const BLOOM_IN_DARK = 0.09

/**
 * The page, inside the screen that is the page. Nothing here may be
 * positioned against the window: the card this lands in is the column.
 */
export function ColumnEdges() {
  const { width } = useWindowDimensions()
  const palette = usePalette()
  // a phone, or a window narrower than the column: there is no margin, so
  // there is no page to tell apart from one
  if (gutterFor(width, COLUMN_MAX) <= 0) return null
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View style={[styles.page, { maxWidth: COLUMN_MAX, backgroundColor: palette.surfaceRaised + PAGE_LIFT }]} />
    </View>
  )
}

/**
 * The desk, the light on it, and where the page stops. Drawn once, behind the
 * stack, in window coordinates — the only place that still has the window.
 */
export function ColumnGlass() {
  const { width } = useWindowDimensions()
  const palette = usePalette()
  const dark = useIsDark()
  const gutter = gutterFor(width, COLUMN_MAX)
  if (gutter <= 0) return null

  // the edge cannot reach further onto the desk than the desk is wide
  const edge = Math.min(EDGE, gutter)
  const cast = dark
    ? { color: palette.surfaceRaised, opacity: EDGE_IN_DARK }
    : { color: '#000000', opacity: EDGE_IN_LIGHT }
  const bloom = Math.min(width * 1.2, 1400)
  const inner = (width - COLUMN_MAX) / 2

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {/* the desk, in the theme with room under it */}
      {!dark && (
        <>
          <View style={[styles.full, { left: 0, width: gutter, backgroundColor: DESK_SHADE }]} />
          <View style={[styles.full, { right: 0, width: gutter, backgroundColor: DESK_SHADE }]} />
        </>
      )}

      {/* lit from above and beyond the column, so the margins belong to the same room */}
      <Glow size={bloom} color={palette.gold} opacity={dark ? BLOOM_IN_DARK : BLOOM_IN_LIGHT} style={{ left: (width - bloom) / 2, top: -bloom / 2 }} />

      {/* where the page stops: falling away from it on both sides */}
      <View style={[styles.full, { left: inner - edge, width: edge }]}>
        <Gradient
          direction="r"
          stops={[
            { offset: 0, color: cast.color, opacity: 0 },
            { offset: 1, color: cast.color, opacity: cast.opacity }
          ]}
        />
      </View>
      <View style={[styles.full, { right: inner - edge, width: edge }]}>
        <Gradient
          direction="r"
          stops={[
            { offset: 0, color: cast.color, opacity: cast.opacity },
            { offset: 1, color: cast.color, opacity: 0 }
          ]}
        />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  page: { width: '100%', alignSelf: 'center', flex: 1 },
  full: { position: 'absolute', top: 0, bottom: 0 }
})
