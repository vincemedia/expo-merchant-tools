// Settings → App icon (the prototype's app/(wallet)/settings/app-icon/page.tsx):
// the icon as it is, big, and the icons to choose from. Choosing one tosses it
// like a coin: it crouches, jumps, spins three and a half turns, lands showing
// the new icon (a gold ring and sparks burst out), and settles. Then the
// phone's own notice (iOS shows one as the icon changes; the app adds none of
// its own -- the coin landing on the new face is the confirmation).
//
// Every face here is the icon file itself, at the corner radius the home
// screen rounds it to. Bitcoin SV and the dragon ink their whole square, and
// Satoshi's coin carries the white its own icon puts behind it -- so a page
// about what the home screen will show has nothing of its own to get wrong.
// The prototype drew a coin on a white plate instead, which was right when
// every icon was a coin on white and became a picture of a different app the
// moment two of them stopped being.
// The home-screen icon really changes: src/settings/appIcons.ts.
import React, { useEffect, useState } from 'react'
import { Image, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Animated, {
  Easing,
  cubicBezier,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming
} from 'react-native-reanimated'
import { Check } from 'lucide-react-native'
import { showToast } from '../src/ui/Toast'
import { font, useIsDark, usePalette } from '../src/theme'
import { column } from '../src/ui/layout'
import { appT } from '../src/i18n'
import { PageHeader } from '../src/ui/PageHeader'
import { enter, useReducedMotion } from '../src/ui/motion'
import { PressScale } from '../src/ui/PressScale'
import { Glow } from '../src/ui/Soft'
import { BalancedText } from '../src/ui/BalancedText'
import { CoinName } from '../src/ui/CoinName'
import {
  ANDROID_DEV,
  APP_ICONS,
  ICON_IMAGES,
  applyAppIcon,
  canChangeAppIcon,
  currentAppIcon,
  type AppIconId
} from '../src/settings/appIcons'
import { ColumnEdges } from '../src/ui/ColumnEdges'
import { useAppT } from '../src/i18n'

/** How long the toss takes, and when it lands. */
const TOSS_MS = 1500
const LAND = 0.86
const SPARKS = 12
/** the icon shown big, and the corner the home screen rounds every icon to */
const HERO = 176
const HERO_RADIUS = 40
/** a tile in the row of choices */
const TILE = 72
const TILE_RADIUS = 20
/** the hero glow's diameter: the light off the icon, not a shape behind it */
const GLOW = 340

// the prototype's keyframe segments: [share of the toss, easing]
const SEG = [
  [0.08, Easing.in(Easing.quad)],
  [0.39, Easing.bezier(0.2, 0.7, 0.3, 1)],
  [0.39, Easing.bezier(0.6, 0, 0.85, 0.4)],
  [0.07, Easing.out(Easing.quad)],
  [0.07, Easing.in(Easing.quad)]
] as const
const seq = (values: number[]) =>
  withSequence(...values.map((v, i) => withTiming(v, { duration: SEG[i][0] * TOSS_MS, easing: SEG[i][1] })))

export default function AppIconScreen() {
  const palette = usePalette()
  const insets = useSafeAreaInsets()

  return (
    <View style={[styles.root, { backgroundColor: palette.background, paddingTop: insets.top }]}>
      {/* the page this screen is, lifted off the glass either side of it; nothing at all on a phone (src/ui/ColumnEdges.tsx) */}
      <ColumnEdges />
      <PageHeader title={appT('settings.panes.appIcon')} />
      <AppIconBody />
    </View>
  )
}

/**
 * The screen without the chrome around it: a route of its own on a phone,
 * and a column beside Settings on a window with room (app/settings.tsx).
 * One component, so the two arrangements cannot drift apart.
 */
export function AppIconBody() {
  const t = useAppT()
  const palette = usePalette()
  const dark = useIsDark()
  const still = useReducedMotion()
  const [current, setCurrent] = useState<AppIconId>(currentAppIcon)
  const [faces, setFaces] = useState<{ front: AppIconId; back: AppIconId }>({ front: current, back: current })
  const [tossing, setTossing] = useState(false)
  const supported = canChangeAppIcon()

  const y = useSharedValue(0)
  const turn = useSharedValue(0)
  const scale = useSharedValue(1)
  /** the squash of the landing, over the toss's own scale */
  const land = useSharedValue(1)
  const burst = useSharedValue(0)

  useEffect(() => {
    setFaces({ front: current, back: current })
  }, [current])

  const landed = async (id: AppIconId) => {
    setCurrent(id)
    try {
      await applyAppIcon(id)
      // nothing is said when it works: the icon turning over is the answer,
      // and what the home screen will do with it is on the page already
    } catch {
      showToast(t('screens.appIcon.refused'), { type: 'error' })
    }
  }
  const flat = () => {
    setTossing(false)
    // back to 0° once both faces show the new icon (the faces' render first),
    // so no frame shows the old one
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        turn.value = 0
      })
    )
  }

  const choose = (id: AppIconId) => {
    if (tossing || id === faces.front) return
    if (still) {
      void landed(id)
      return
    }
    setFaces({ front: faces.front, back: id })
    setTossing(true)
    // up, three and a half turns, down onto the other face
    y.value = seq([8, -130, 0, -12, 0])
    scale.value = seq([0.94, 1.14, 1, 1, 1])
    turn.value = withSequence(
      withTiming(0, { duration: SEG[0][0] * TOSS_MS }),
      withTiming(630, { duration: SEG[1][0] * TOSS_MS, easing: SEG[1][1] }),
      withTiming(1260, { duration: SEG[2][0] * TOSS_MS, easing: SEG[2][1] }, done => {
        if (done) runOnJS(landed)(id)
      }),
      withTiming(1260, { duration: (1 - LAND) * TOSS_MS }, done => {
        if (done) runOnJS(setFaces)({ front: id, back: id })
        if (done) runOnJS(flat)()
      })
    )
    // it takes its own landing -- the plate that used to is now the icon
    land.value = withDelay(
      TOSS_MS * LAND - 40,
      withSequence(
        withTiming(0.94, { duration: 140 }),
        withTiming(1.03, { duration: 140 }),
        withTiming(1, { duration: 140 })
      )
    )
    // and a gold ring and sparks burst out
    burst.value = 0
    burst.value = withDelay(TOSS_MS * LAND, withTiming(1, { duration: 700, easing: Easing.bezier(0.2, 0.8, 0.3, 1) }))
  }

  // it turns by narrowing to nothing and widening again, and the angle says
  // which face is up: drawn flat, never mirrored (a 3D turn with hidden back
  // faces isn't kept in 3D by React Native, and lands showing a face back to
  // front). An icon has no edge to catch the light side-on, as the coin this
  // replaces did, so there is nothing to draw at 90 degrees -- it passes
  // through a line, which is what a card flipping looks like.
  const heroStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: y.value },
      { scaleX: Math.max(Math.abs(Math.cos((turn.value * Math.PI) / 180)), 0.001) },
      { scale: scale.value * land.value }
    ]
  }))
  const frontStyle = useAnimatedStyle(() => ({ opacity: Math.cos((turn.value * Math.PI) / 180) >= 0 ? 1 : 0 }))
  const backStyle = useAnimatedStyle(() => ({ opacity: Math.cos((turn.value * Math.PI) / 180) < 0 ? 1 : 0 }))
  const ringStyle = useAnimatedStyle(() => ({
    opacity: burst.value === 0 ? 0 : 0.9 * (1 - burst.value),
    transform: [{ scale: 0.6 + 1.3 * burst.value }]
  }))

  return (
    <View style={styles.body}>
      {/* the icon, big, with room above for the toss */}
      <View style={styles.stage}>
        <Glow size={GLOW} color={palette.gold} opacity={0.42} style={styles.glow} />
        <Animated.View
          accessible
          accessibilityRole="image"
          accessibilityLabel={`App icon: ${APP_ICONS.find(i => i.id === current)?.name}`}
          style={[
            styles.hero,
            {
              boxShadow: dark
                ? '0 24px 60px -18px rgba(0,0,0,0.9), 0 0 0 1px rgba(0,0,0,0.05)'
                : '0 24px 60px -18px rgba(0,0,0,0.35), 0 0 0 1px rgba(0,0,0,0.05)'
            },
            heroStyle
          ]}
        >
          <Animated.View style={[styles.face, frontStyle]}>
            <Image source={ICON_IMAGES[faces.front]} style={styles.heroArt} />
          </Animated.View>
          <Animated.View style={[styles.face, backStyle]}>
            <Image source={ICON_IMAGES[faces.back]} style={styles.heroArt} />
          </Animated.View>
        </Animated.View>
        {/* the landing: a gold ring and sparks */}
        <View pointerEvents="none" style={styles.burst}>
          <Animated.View style={[styles.ring, { borderColor: palette.gold }, ringStyle]} />
          {Array.from({ length: SPARKS }, (_, i) => (
            <Spark key={i} i={i} burst={burst} color={palette.gold} />
          ))}
        </View>
      </View>

      {/* the icons to choose from, in a row like a home screen's */}
      <View style={styles.grid} accessibilityRole="radiogroup" accessibilityLabel={t('settings.panes.appIcon')}>
        {APP_ICONS.map(icon => {
          const on = current === icon.id
          return (
            // transition-transform active:scale-95
            <View key={icon.id} style={styles.cell}>
              <PressScale
                scale={0.95}
                onPress={() => choose(icon.id)}
                disabled={tossing || !supported}
                accessibilityRole="radio"
                accessibilityState={{ checked: on, disabled: tossing || !supported }}
                accessibilityLabel={icon.name}
                style={styles.option}
              >
                {/* the tick after the tile, not in it: the tile's gold ring is its shadow, painted over its own children */}
                <View style={styles.tileWrap}>
                  <Animated.View
                    style={[
                      styles.tile,
                      {
                        // ring-1 ring-black/5 under the shadow, or the gold ring
                        // (as many shadows either way, so they ease one into the other)
                        boxShadow: on
                          ? `0 0 0 1px rgba(0,0,0,0.05), 0 0 0 3px ${palette.background}, 0 0 0 5.5px ${palette.gold}, 0 6px 36px -2px ${palette.gold}4d`
                          : '0 0 0 1px rgba(0,0,0,0.05), 0 6px 16px -6px rgba(0,0,0,0.25), 0 0 0 0 rgba(0,0,0,0), 0 0 0 0 rgba(0,0,0,0)',
                        // transition-[box-shadow,transform] duration-300
                        transitionProperty: 'boxShadow',
                        transitionDuration: still ? 0 : 300,
                        transitionTimingFunction: EASE
                      }
                    ]}
                  >
                    <Image source={ICON_IMAGES[icon.id]} style={styles.tileArt} />
                  </Animated.View>
                  {on && (
                    <Animated.View
                      style={[
                        styles.tick,
                        { backgroundColor: palette.gold, boxShadow: `0 0 0 2px ${palette.background}` },
                        // animate-in zoom-in-50 duration-300 (no fade: it's whole as it grows)
                        !still && enter({ opacity: 1, scale: 0.5, duration: 300 })
                      ]}
                    >
                      <Check size={12} color={palette.goldForeground} strokeWidth={3.5} />
                    </Animated.View>
                  )}
                </View>
                <CoinName
                  name={icon.name}
                  style={[font(600), styles.name, { color: on ? palette.foreground : palette.mutedForeground }]}
                />
              </PressScale>
            </View>
          )
        })}
      </View>
      <BalancedText style={[font(400), styles.note, { color: palette.mutedForeground }]}>
        {!supported
          ? t('screens.appIcon.unsupported')
          : ANDROID_DEV
            ? t('screens.appIcon.devKeeps')
            : t('screens.appIcon.shown')}
      </BalancedText>
    </View>
  )
}

/** Tailwind's default transition curve, cubic-bezier(0.4, 0, 0.2, 1). */
const EASE = cubicBezier(0.4, 0, 0.2, 1)

/** One spark, flying out from the landing. */
function Spark({ i, burst, color }: { i: number; burst: { value: number }; color: string }) {
  const a = (i / SPARKS) * Math.PI * 2
  const r = 120 + (i % 3) * 22
  const size = i % 2 ? 6 : 9
  const style = useAnimatedStyle(() => ({
    opacity: burst.value === 0 ? 0 : 1 - burst.value,
    transform: [
      { translateX: Math.cos(a) * r * burst.value },
      { translateY: Math.sin(a) * r * burst.value },
      { scale: 1 - 0.7 * burst.value }
    ]
  }))
  return (
    <Animated.View
      style={[
        styles.spark,
        {
          width: size,
          height: size,
          marginLeft: -size / 2,
          marginTop: -size / 2,
          backgroundColor: color,
          boxShadow: `0 0 8px 2px ${color}99`
        },
        style
      ]}
    />
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: 16 },
  // the ceiling sits on the contents, not the route, because the column
  // beside Settings renders the body without the root around it — and the
  // row of tiles spreads `space-between`, so uncapped it flings them apart
  body: { ...column, flex: 1 },
  stage: { height: 368, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 40 },
  // round, and centred just above the icon's middle (the stage's alignItems
  // does the across): high enough that the light reads as coming from behind
  // the icon and that its foot stops short of the row of tiles, whose own gold
  // ring is then the only warm thing down there, low enough that it still
  // wraps the icon rather than hovering over it
  glow: { bottom: -20 },
  hero: { width: HERO, height: HERO, borderRadius: HERO_RADIUS },
  heroArt: { width: HERO, height: HERO, borderRadius: HERO_RADIUS },
  face: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  burst: { position: 'absolute', bottom: 40 + HERO / 2, left: '50%', width: 0, height: 0 },
  ring: {
    position: 'absolute',
    width: HERO,
    height: HERO,
    left: -HERO / 2,
    top: -HERO / 2,
    borderRadius: HERO / 2,
    borderWidth: 3
  },
  spark: { position: 'absolute', left: 0, top: 0, borderRadius: 999 },
  grid: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: 8 },
  cell: { flex: 1, alignItems: 'center' },
  option: { alignItems: 'center', gap: 8, paddingVertical: 8 },
  tile: {
    width: TILE,
    height: TILE,
    borderRadius: TILE_RADIUS,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center'
  },
  tileArt: { width: TILE, height: TILE, borderRadius: TILE_RADIUS },
  tileWrap: { width: TILE, height: TILE },
  tick: {
    position: 'absolute',
    zIndex: 1,
    right: -6,
    top: -6,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center'
  },
  name: { fontSize: 13, lineHeight: 18 },
  note: { fontSize: 12, lineHeight: 16, textAlign: 'center', paddingTop: 16 }
})
