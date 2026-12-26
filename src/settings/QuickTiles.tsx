// What the second column shows before anything has been chosen for it.
//
// On a tablet Settings is a list beside a pane (app/settings.tsx), and that
// pane starts empty. A line of grey text saying "choose something" spends
// half the glass telling you what you can already see, so it holds the four
// things people actually open Settings to do instead — each doing exactly
// what its row below does, so this is a shortcut and never a second way of
// saying something.
//
// The marks are built like the rest of the app's art (src/art): plain views
// and transforms on a `css.keyframes` loop, the gold glow Activity's empty
// state sits on, and entirely still under Reduce Motion. They are small
// enough to read at a glance and slow enough not to pull the eye off the
// list — one beat, shared, so the four keep time with each other.
import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import Animated, { css } from 'react-native-reanimated'
import { ArrowUp, Coins, Moon } from 'lucide-react-native'
import { font, radii, useLargeText, usePalette } from '../theme'
import { appT } from '../i18n'
import { column } from '../ui/layout'
import { PressScale } from '../ui/PressScale'
import { SoftEllipse } from '../ui/Soft'
import { useReducedMotion } from '../ui/motion'

/** The stage each mark is drawn in. */
const BOX = 72
/** One beat, shared, so the four marks keep time with each other. */
const BEAT = 4200

const loop = (name: ReturnType<typeof css.keyframes>, duration = BEAT, delay = 0) =>
  ({
    animationName: name,
    animationDuration: duration,
    animationDelay: delay,
    animationIterationCount: 'infinite',
    animationTimingFunction: 'ease-in-out',
    animationFillMode: 'both'
  }) as const

/** The glow every mark sits on, as Activity's and Contacts' empty states do. */
function Glow({ color }: { color: string }) {
  return <SoftEllipse frame={{ left: BOX / 2 - 22, top: BOX / 2 - 16, width: 44, height: 32 }} color={color} opacity={0.3} blur={16} />
}

// ── the recovery phrase ─────────────────────────────────────────────────────
// A card of written lines with a key bobbing at its corner, and one word
// lifting off the page into it: the backup is the words going somewhere safe.

const keyBob = css.keyframes({
  '0%': { transform: [{ translateY: 0 }, { rotate: '-8deg' }] },
  '50%': { transform: [{ translateY: -5 }, { rotate: '4deg' }] },
  '100%': { transform: [{ translateY: 0 }, { rotate: '-8deg' }] }
})

const sparkUp = css.keyframes({
  '0%': { opacity: 0, transform: [{ translateX: 0 }, { translateY: 0 }, { scale: 0.6 }] },
  '15%': { opacity: 1, transform: [{ translateX: 4 }, { translateY: -4 }, { scale: 1 }] },
  '55%': { opacity: 0, transform: [{ translateX: 17 }, { translateY: -17 }, { scale: 0.5 }] },
  '100%': { opacity: 0, transform: [{ translateX: 17 }, { translateY: -17 }, { scale: 0.5 }] }
})

function SeedMark() {
  const palette = usePalette()
  const still = useReducedMotion()
  return (
    <View style={styles.stage}>
      <Glow color={palette.gold} />
      <View style={[styles.card, { backgroundColor: palette.surfaceRaised, borderColor: palette.border }]}>
        {[0, 1, 2].map(i => (
          <View key={i} style={[styles.line, { backgroundColor: palette.mutedForeground + '59', width: i === 2 ? 14 : 22 }]} />
        ))}
      </View>
      {[0, 1].map(i => (
        <Animated.View
          key={i}
          style={[styles.spark, { backgroundColor: palette.gold }, still ? null : loop(sparkUp, BEAT, i * 900)]}
        />
      ))}
      <Animated.View style={[styles.keyDisc, { backgroundColor: palette.gold }, still ? null : loop(keyBob)]}>
        <View style={[styles.keyRing, { borderColor: palette.goldForeground }]} />
        <View style={[styles.keyStem, { backgroundColor: palette.goldForeground }]} />
      </Animated.View>
    </View>
  )
}

// ── the display currency ────────────────────────────────────────────────────
// A coin turning on its edge. It is the one motion that says "this becomes
// something else" without having to name which two currencies.

const flip = css.keyframes({
  '0%': { transform: [{ rotateY: '0deg' }] },
  '42%': { transform: [{ rotateY: '0deg' }] },
  '58%': { transform: [{ rotateY: '180deg' }] },
  '100%': { transform: [{ rotateY: '360deg' }] }
})

function CurrencyMark() {
  const palette = usePalette()
  const still = useReducedMotion()
  return (
    <View style={styles.stage}>
      <Glow color={palette.gold} />
      <Animated.View style={[styles.coin, { backgroundColor: palette.gold }, still ? null : loop(flip)]}>
        <Coins size={20} color={palette.goldForeground} />
      </Animated.View>
    </View>
  )
}

// ── dark mode ───────────────────────────────────────────────────────────────
// An eclipse: a disc crosses the sun and leaves a crescent behind it, then
// goes on its way. Light and dark in one object rather than two icons.

const eclipse = css.keyframes({
  '0%': { transform: [{ translateX: 26 }] },
  '45%': { transform: [{ translateX: 7 }] },
  '55%': { transform: [{ translateX: 7 }] },
  '100%': { transform: [{ translateX: 26 }] }
})

const rays = css.keyframes({
  '0%': { opacity: 0.9, transform: [{ scale: 1 }] },
  '50%': { opacity: 0.25, transform: [{ scale: 0.92 }] },
  '100%': { opacity: 0.9, transform: [{ scale: 1 }] }
})

function ThemeMark() {
  const palette = usePalette()
  const still = useReducedMotion()
  return (
    <View style={styles.stage}>
      <Glow color={palette.gold} />
      <Animated.View style={[styles.sun, { backgroundColor: palette.gold }, still ? null : loop(rays)]} />
      {/* the shadow is the page's own colour, so the sun becomes a crescent
          rather than gaining a grey lid */}
      <Animated.View style={[styles.shade, { backgroundColor: palette.card }, still ? null : loop(eclipse)]}>
        <Moon size={13} color={palette.mutedForeground} />
      </Animated.View>
    </View>
  )
}

// ── the export ──────────────────────────────────────────────────────────────
// The top sheet of a stack lifting off: a file leaving for somewhere else.

const lift = css.keyframes({
  '0%': { opacity: 1, transform: [{ translateY: 2 }] },
  '55%': { opacity: 1, transform: [{ translateY: -11 }] },
  '72%': { opacity: 0, transform: [{ translateY: -18 }] },
  '76%': { opacity: 0, transform: [{ translateY: 8 }] },
  '100%': { opacity: 1, transform: [{ translateY: 2 }] }
})

function ExportMark() {
  const palette = usePalette()
  const still = useReducedMotion()
  return (
    <View style={styles.stage}>
      <Glow color={palette.gold} />
      {/* the stack left behind reads as paper too, or the moment the top
          sheet is away the mark is a grey blob */}
      <View style={[styles.sheet, styles.sheetBack, { backgroundColor: palette.surface, borderColor: palette.border }]}>
        {[0, 1].map(i => (
          <View key={i} style={[styles.sheetLine, { backgroundColor: palette.mutedForeground + '40' }]} />
        ))}
      </View>
      <Animated.View
        style={[styles.sheet, { backgroundColor: palette.surfaceRaised, borderColor: palette.border }, still ? null : loop(lift)]}
      >
        <ArrowUp size={14} color={palette.gold} />
      </Animated.View>
    </View>
  )
}

/** One tile: a mark, what it does, and a line on why you would. */
function Tile({ mark, title, body, tone, onPress }: { mark: React.ReactNode; title: string; body: string; tone?: 'warning'; onPress: () => void }) {
  const palette = usePalette()
  return (
    // The cell carries the sizing and the tile carries the look: PressScale
    // puts the style it is given on the view *inside* its Pressable, where a
    // `flexBasis` would be read down the page rather than across it.
    <View style={styles.cell}>
      <PressScale
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${title}. ${body}`}
        style={[
          styles.tile,
          {
            backgroundColor: palette.card,
            boxShadow: `0 0 0 1px ${tone === 'warning' ? palette.gold : palette.border}`
          }
        ]}
      >
        {mark}
        <View style={styles.words}>
          <Text style={[font(600), styles.title, { color: palette.foreground }]}>{title}</Text>
          <Text style={[font(400), styles.body, { color: palette.mutedForeground }]}>{body}</Text>
        </View>
      </PressScale>
    </View>
  )
}

export function QuickTiles({
  backedUp,
  onBackUp,
  onCurrency,
  onTheme,
  onExport
}: {
  backedUp: boolean
  onBackUp: () => void
  onCurrency: () => void
  onTheme: () => void
  onExport: () => void
}) {
  const palette = usePalette()
  const large = useLargeText()
  const seed = backedUp ? 'backedUp' : 'backUp'
  return (
    <View style={styles.root}>
      <Text accessibilityRole="header" style={[font(600), styles.heading, { color: palette.mutedForeground }]}>
        {appT('settings.quick.heading')}
      </Text>
      <View style={[styles.grid, large && styles.gridStacked]}>
        <Tile
          mark={<SeedMark />}
          title={appT(`settings.quick.${seed}.title`)}
          body={appT(`settings.quick.${seed}.body`)}
          tone={backedUp ? undefined : 'warning'}
          onPress={onBackUp}
        />
        <Tile mark={<CurrencyMark />} title={appT('settings.quick.currency.title')} body={appT('settings.quick.currency.body')} onPress={onCurrency} />
        <Tile mark={<ThemeMark />} title={appT('settings.quick.theme.title')} body={appT('settings.quick.theme.body')} onPress={onTheme} />
        <Tile mark={<ExportMark />} title={appT('settings.quick.export.title')} body={appT('settings.quick.export.body')} onPress={onExport} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  // the same column the panes keep to, so the tiles line up with whatever
  // replaces them the moment a row is tapped
  root: { ...column, paddingHorizontal: 16, paddingTop: 8, gap: 12 },
  // Centred over the grid rather than set against its left edge: these tiles
  // only ever appear in the second column (app/settings.tsx renders them when
  // nothing is chosen, and Panes draws no second column at all below the
  // expanded width), where the grid is a block in the middle of a tall pane
  // rather than the top of a list. A label hanging off its left corner reads
  // as the start of a column of rows that never comes.
  heading: { fontSize: 11, lineHeight: 16, letterSpacing: 1.1, textAlign: 'center' },
  // `alignContent` packs the wrapped lines at the top; without it they share
  // the pane's height between them and every tile becomes a tall empty box.
  grid: { flexDirection: 'row', flexWrap: 'wrap', alignContent: 'flex-start', gap: 12 },
  // two across, whatever the pane's width: `basis` leaves the gap to the row
  // at large text a tile wants the whole width for its words
  gridStacked: { flexDirection: 'column', flexWrap: 'nowrap' },
  cell: { flexGrow: 1, flexBasis: '45%', minWidth: 200 },
  tile: { borderRadius: radii['2xl'], padding: 14, gap: 6, alignItems: 'flex-start' },
  words: { gap: 2 },
  title: { fontSize: 15, lineHeight: 20 },
  body: { fontSize: 12, lineHeight: 17 },

  stage: { width: BOX, height: BOX, alignItems: 'center', justifyContent: 'center' },

  // the recovery phrase
  card: { width: 40, height: 46, borderRadius: 7, borderWidth: 1, transform: [{ rotate: '-7deg' }], paddingTop: 10, paddingLeft: 8, gap: 5 },
  line: { height: 3, borderRadius: 2 },
  spark: { position: 'absolute', left: BOX / 2 + 2, top: BOX / 2 - 2, width: 4, height: 4, borderRadius: 2 },
  keyDisc: { position: 'absolute', right: 10, top: 12, width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  keyRing: { width: 9, height: 9, borderRadius: 5, borderWidth: 2, marginBottom: -1 },
  keyStem: { width: 2.5, height: 7, borderRadius: 1 },

  // the display currency
  coin: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },

  // dark mode
  sun: { width: 34, height: 34, borderRadius: 17 },
  shade: { position: 'absolute', width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },

  // the export
  sheet: { position: 'absolute', width: 34, height: 40, borderRadius: 6, borderWidth: 1, alignItems: 'center', justifyContent: 'center', gap: 4 },
  sheetLine: { width: 16, height: 2.5, borderRadius: 2 },
  sheetBack: { transform: [{ translateY: 6 }, { rotate: '6deg' }] }
})
