// Settings' rows (the prototype's app/(wallet)/settings/page.tsx): an icon in
// a rounded tile, the label, a value and a chevron; or a switch with a line
// under its label. Sections have a small spaced-out heading.
//
// A search that lands on a row (Activity's "Settings" results): the screen
// says which row, through SettingsSearch; each section reports where it sits,
// and the row with that label lights up.
import React, { createContext, useContext, useEffect, useState } from 'react'
import { Pressable, StyleSheet, Text, View, type PressableProps, type StyleProp, type ViewStyle } from 'react-native'
import Animated, { Easing, cubicBezier, interpolateColor, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { Check, ChevronRight, type LucideIcon } from 'lucide-react-native'
import { font, radii, useIsDark, useLargeText, usePalette } from '../theme'
import { CoinName } from '../ui/CoinName'
import { Switch } from '../ui/Switch'
import { useReducedMotion } from '../ui/motion'

export const SettingsSearch = createContext<{ lit?: string; onSection?: (title: string, y: number) => void }>({})

/** Tailwind's transition-colors: 150ms cubic-bezier(0.4, 0, 0.2, 1). */
const EASE = cubicBezier(0.4, 0, 0.2, 1)
/** the same curve, for a value animated by hand rather than by a transition */
const EASE_IN_TIME = Easing.bezier(0.4, 0, 0.2, 1)
// colours ease; a ring (lit, or the tour row's) fades over 500ms
const FADE = {
  transitionProperty: ['backgroundColor', 'boxShadow'] as ('backgroundColor' | 'boxShadow')[],
  transitionDuration: [150, 500],
  transitionTimingFunction: EASE
}

/** A row's fill: lit by a search, greyed while held (secondary/60), or clear. */
function useRowFill(label: string | undefined, pressed: boolean) {
  const palette = usePalette()
  const { lit } = useContext(SettingsSearch)
  const on = !!label && lit === label
  return {
    // clear is the same colour at nothing, so it eases without going dark
    backgroundColor: pressed ? palette.secondary + '99' : on ? palette.gold + '1a' : palette.secondary + '00',
    boxShadow: `0 0 0 2px ${palette.gold}${on ? '' : '00'}`
  }
}

/**
 * A row that greys while it's held (hover:bg-secondary/60
 * active:bg-secondary/60 transition-colors), easing in and out.
 */
export function PressRow({
  style,
  outerStyle,
  label,
  children,
  onPressIn,
  onPressOut,
  ...rest
}: Omit<PressableProps, 'style' | 'children'> & {
  style?: StyleProp<ViewStyle>
  /** the touch area's own style (its margins) */
  outerStyle?: StyleProp<ViewStyle>
  /** the settings row this is, for a search to light up */
  label?: string
  children: React.ReactNode | ((pressed: boolean) => React.ReactNode)
}) {
  const [pressed, setPressed] = useState(false)
  const fill = useRowFill(label, pressed)
  return (
    <Pressable
      {...rest}
      style={outerStyle}
      onPressIn={e => {
        setPressed(true)
        onPressIn?.(e)
      }}
      onPressOut={e => {
        setPressed(false)
        onPressOut?.(e)
      }}
    >
      <Animated.View style={[style, fill, FADE]}>{typeof children === 'function' ? children(pressed) : children}</Animated.View>
    </Pressable>
  )
}

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const palette = usePalette()
  const { onSection } = useContext(SettingsSearch)
  return (
    <View onLayout={onSection ? e => onSection(title, e.nativeEvent.layout.y) : undefined}>
      <Text accessibilityRole="header" style={[font(600), styles.heading, { color: palette.mutedForeground }]}>
        {title.toUpperCase()}
      </Text>
      <View style={styles.rows}>{children}</View>
    </View>
  )
}

export function Tile({ Icon, lifted, color }: { Icon: LucideIcon; lifted?: boolean; color?: string }) {
  const palette = usePalette()
  const dark = useIsDark()
  const still = useReducedMotion()
  // The tile lifts to white (black in dark) as the row greys, so it keeps its
  // shape. The lift runs off its own value rather than a transition on
  // backgroundColor: a transition fires on any change to that colour, a change
  // of theme included, and then the tile takes the new theme a good quarter of
  // a second before the screen behind it does -- a dark circle sitting on a
  // light page, its icon invisible until the rest catches up. Interpolating
  // instead leaves the resting colour plain, so it lands with everything else.
  const up = useSharedValue(lifted ? 1 : 0)
  useEffect(() => {
    up.value = withTiming(lifted ? 1 : 0, { duration: still ? 0 : 150, easing: EASE_IN_TIME })
  }, [lifted, up, still])
  const rest = palette.secondary
  const raised = dark ? '#000000' : '#ffffff'
  const fill = useAnimatedStyle(() => ({ backgroundColor: interpolateColor(up.value, [0, 1], [rest, raised]) }))
  return (
    <Animated.View style={[styles.tile, fill]}>
      <Icon size={16} color={color ?? palette.foreground} />
    </Animated.View>
  )
}

/**
 * "This is the one", at the end of a row in a picker.
 *
 * A ring around the whole row said the same thing, but it drew a second
 * rounded rectangle inside a sheet already full of them, and it had to be read
 * as an outline rather than as a mark. The tick is the one the rest of the app
 * already uses for a thing that is set -- gold, as on the setup checklist and
 * the open wallet in the switcher.
 */
export function SelectedTick() {
  const palette = usePalette()
  return (
    <View style={[styles.tick, { backgroundColor: palette.gold }]}>
      <Check size={13} color={palette.goldForeground} strokeWidth={3} />
    </View>
  )
}

export function SettingsRow({
  icon,
  tile,
  label,
  value,
  onPress,
  tone
}: {
  /** the tile's icon; or `tile`, for a row that puts something of its own there */
  icon?: LucideIcon
  tile?: React.ReactNode
  label: string
  value?: string
  onPress: () => void
  /** 'good' ticks the value green: something is set up and nothing need be read */
  tone?: 'warning' | 'good'
}) {
  const palette = usePalette()
  // at large text the value goes under the label: side by side they run out of width
  const large = useLargeText()
  const valueBox = value ? (
    <View style={large ? styles.valueUnder : styles.valueWrap}>
      {tone === 'good' && <Check size={14} color={palette.positive} strokeWidth={2.5} />}
      <CoinName
        name={value}
        numberOfLines={large ? undefined : 2}
        style={[
          font(tone ? 600 : 400),
          styles.value,
          { color: tone === 'warning' ? palette.warning : tone === 'good' ? palette.positive : palette.mutedForeground }
        ]}
      />
    </View>
  ) : null
  return (
    <PressRow
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={value ? `${label}, ${value}` : label}
      label={label}
      style={styles.row}
    >
      {pressed => (
        <>
          {tile ?? (icon ? <Tile Icon={icon} lifted={pressed} /> : null)}
          {large ? (
            <View style={styles.middle}>
              <Text style={[font(500), styles.label14, { color: palette.foreground }]}>{label}</Text>
              {valueBox}
            </View>
          ) : (
            <>
              <Text style={[font(500), styles.label, { color: palette.foreground }]}>{label}</Text>
              {/* through CoinName, so a value that happens to be the coin's name is
                  written the way the app writes it; anything else is plain text */}
              {valueBox}
            </>
          )}
          <ChevronRight size={16} color={palette.mutedForeground} />
        </>
      )}
    </PressRow>
  )
}

export function SwitchRow({
  icon,
  label,
  description,
  value,
  onValueChange
}: {
  icon: LucideIcon
  label: string
  description?: string
  value: boolean
  onValueChange: (v: boolean) => void
}) {
  const palette = usePalette()
  const fill = useRowFill(label, false)
  // the whole row toggles, not just the switch
  return (
    <Pressable
      onPress={() => onValueChange(!value)}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={label}
      accessibilityHint={description}
    >
      <Animated.View style={[styles.row, fill, FADE]}>
      <Tile Icon={icon} />
      <View style={styles.middle}>
        <Text style={[font(500), styles.label14, { color: palette.foreground }]}>{label}</Text>
        {description ? (
          <Text style={[font(400), styles.description, { color: palette.mutedForeground }]}>
            {description}
          </Text>
        ) : null}
      </View>
      <Switch value={value} onValueChange={onValueChange} label={label} />
      </Animated.View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  // text-[11px] uppercase tracking-widest (0.1em)
  heading: { fontSize: 11, lineHeight: 16, letterSpacing: 1.1, paddingBottom: 6, paddingLeft: 4 },
  rows: { marginHorizontal: -8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: radii.xl, paddingHorizontal: 12, paddingVertical: 12 },
  tile: { width: 36, height: 36, borderRadius: radii.xl, alignItems: 'center', justifyContent: 'center' },
  tick: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  label: { flex: 1, minWidth: 0, flexShrink: 1, fontSize: 14, lineHeight: 20 },
  label14: { fontSize: 14, lineHeight: 20 },
  middle: { flex: 1, minWidth: 0 },
  value: { fontSize: 13, lineHeight: 18, flexShrink: 1 },
  // the value sits to the label's right, and gives way to it rather than squeezing it
  valueWrap: { flexDirection: 'row', alignItems: 'center', gap: 4, flexShrink: 1, maxWidth: '45%' },
  valueUnder: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  description: { fontSize: 12, lineHeight: 16 }
})
