// How wide the app is allowed to be, and what it does with more.
//
// app.config.js declares `supportsTablet: true` — the comment there says why:
// the existing listing is a real iPad app and the App Store will not take an
// update that drops it. So a 1366pt landscape canvas is a shipping
// configuration, not a hypothetical, and until recently nothing in the UI
// knew that: every screen was a phone layout stretched flat.
//
// ── The one rule ───────────────────────────────────────────────────────────
//
// EVERY adaptive branch in this app is gated on window width being at least
// MEDIUM (600pt). No phone reaches that in portrait — the widest is around
// 440 — and phones are locked to portrait (app.config.js, and on Android
// plugins/withTabletOrientation.js locks it at runtime for small screens). So a phone
// can never take an adaptive branch, and "the phone is unchanged" is a fact
// about the boundary rather than a hope about the diff.
//
// ── Width, not device ──────────────────────────────────────────────────────
//
// Nothing here asks what device it is on. iPad Split View, Slide Over and
// Stage Manager, and Android split-screen, all hand a tablet app a window
// that can be 400pt wide and can change size mid-session. A `Platform.isPad`
// check would be wrong in all of those, and untestable besides. Width is
// observed, so the layout follows the window it actually has.
import { useWindowDimensions, type ViewStyle } from 'react-native'

/** The reading column: about 70 characters of body copy, and no more. */
export const COLUMN_MAX = 560

/** A sheet may be a little wider than the column it covers, and never the whole glass. */
export const SHEET_MAX = 640

/**
 * A `fullScreen` sheet, on a window with room.
 *
 * "Full screen" means "this step owns the screen" — a backup ceremony, an
 * import, a confirmation that must not be dismissed by accident. On a phone
 * that is the whole glass because the whole glass is one column. On a 1376pt
 * iPad it is a mile of sheet, which owns the screen by covering it rather
 * than by holding attention. So it becomes a large centred panel: the dim
 * still says nothing else is live, the content still reads as one column.
 */
export const PANEL_MAX = 720

/**
 * Window size classes, on Material's boundaries — which are also where an
 * iPad's Split View widths fall.
 *
 * `compact` is every phone, and a tablet squeezed into a narrow split. It is
 * the layout this app has always had.
 */
export type WidthClass = 'compact' | 'medium' | 'expanded'
export const MEDIUM_AT = 600
export const EXPANDED_AT = 840

export const widthClassOf = (width: number): WidthClass =>
  width >= EXPANDED_AT ? 'expanded' : width >= MEDIUM_AT ? 'medium' : 'compact'

export function useWidthClass(): WidthClass {
  return widthClassOf(useWindowDimensions().width)
}

/** Room for two panes side by side. */
export function useExpanded(): boolean {
  return useWidthClass() === 'expanded'
}

/** Wider than a phone, by any amount: where a sheet stops being a sheet. */
export function useRoomy(): boolean {
  return useWidthClass() !== 'compact'
}

/**
 * Wide, and short of height: a tablet on its side, where the scarce thing is
 * vertical space and a column of [art, heading, actions] runs off the bottom.
 * Screens built that way lay out side by side instead (src/ui/SplitWhenShort).
 *
 * The ceiling is the height those columns were drawn against — a tall phone,
 * around 850pt. A window shorter than that is where they overflow, and a
 * window taller has the room to stack. This matters more than it looks:
 * current iPads give 744 (mini), 820 (11-inch Air, iPad), 834 (11-inch Pro),
 * 1024 (13-inch Air) and 1032 (13-inch Pro) of height on their side. A
 * ceiling of 820 excluded the 11-inch Air and the iPad by exactly nothing,
 * and left the split firing on the mini alone.
 */
export const SHORT_BELOW = 860

export function useShortAndWide(): boolean {
  const { width, height } = useWindowDimensions()
  return width >= MEDIUM_AT && width > height && height < SHORT_BELOW
}

/**
 * One centred column. Goes on a screen's scroll content, and on any chrome
 * pinned outside it (a top bar, a footer button) so the two stay in line.
 *
 * A plain style object, not a hook: every phone is narrower than COLUMN_MAX,
 * so applying it is inert there.
 */
export const column: ViewStyle = { width: '100%', maxWidth: COLUMN_MAX, alignSelf: 'center' }

/** The same, for a bottom sheet. */
export const sheetColumn: ViewStyle = { width: '100%', maxWidth: SHEET_MAX, alignSelf: 'center' }

/**
 * A screen header's row, lined up with the body text under it.
 *
 * Every header in this app sits in a wrapper that pads 16 each side, and
 * every body column is `column` plus the same 16 — so a header capped at
 * COLUMN_MAX would put the back button 16pt outside the first line of text
 * beneath it. The header's ceiling is therefore the column less those
 * gutters, which its parent has already supplied.
 *
 * `PageHeader` applies this itself, so a screen gets it by using the header
 * rather than by remembering to cap anything.
 */
export const HEADER_MAX = COLUMN_MAX - 32
export const headerColumn: ViewStyle = { width: '100%', maxWidth: HEADER_MAX, alignSelf: 'center' }

/**
 * Where the centred content actually starts, in window coordinates.
 *
 * A popover anchored to `left: 8` sits under its button on a phone, because
 * on a phone the content starts at the left edge. Centre the content and the
 * button moves while the popover does not — it ends up adrift in the margin.
 * Anything positioned against the glass that is meant to point at something
 * in the content needs this. (Better still is to measure the button, as
 * src/ui/ViewInfo.tsx does; this is for the overlays that are rendered far
 * from the control that opens them.)
 */
export const gutterFor = (width: number, max: number): number => Math.max(0, (width - Math.min(width, max)) / 2)

export function useGutter(max: number): number {
  return gutterFor(useWindowDimensions().width, max)
}

/**
 * The gutter beside Home's top bar.
 *
 * Home is one column at every width — the dashboard reads top to bottom, and
 * a second column put the timeline level with the balance, competing with
 * it — so this is the plain column gutter. It exists as its own name because
 * the wallet popover and the tour point at the avatar inside that bar, and
 * they are rendered far from it.
 */
export function useHomeGutter(): number {
  return useGutter(COLUMN_MAX)
}

/**
 * The list beside a detail, in a two-pane layout.
 *
 * A fixed 380 was wide enough for an Activity row and too narrow for the
 * chrome above it: on a 1376pt canvas the filter pills were cut off mid-word
 * and scrolled horizontally inside a column while a thousand points of glass
 * sat empty beside them. So it takes a share of the window between a floor
 * and a ceiling — the floor is the width a row needs, and the ceiling stops
 * the list from becoming the screen and the detail its sidebar.
 */
export const LIST_PANE_MIN = 380
export const LIST_PANE_MAX = 460

export const listPaneFor = (width: number): number => Math.min(LIST_PANE_MAX, Math.max(LIST_PANE_MIN, Math.round(width * 0.38)))

export function useListPane(): number {
  return listPaneFor(useWindowDimensions().width)
}
