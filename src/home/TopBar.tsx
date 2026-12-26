// Home's top bar (app/(wallet)/page.tsx): wallets, scan to sign in, the
// search pill, help and settings. It stays put and gains a hairline once
// content scrolls under it.
import React, { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { MessageCircleQuestion, ScanQrCode, Search, Settings } from 'lucide-react-native'
import { CHROME_SCALE, font, radii, useIsDark, usePalette } from '../theme'
import { column } from '../ui/layout'
import { Avatar, type AvatarBg, type Portrait } from '../ui/Avatar'
import { tourTarget, type TourTarget } from '../tour/targets'
import Animated, { cubicBezier } from 'react-native-reanimated'
import { useReducedMotion } from '../ui/motion'
import { Glow } from '../ui/Glow'
import { useAppT } from '../i18n'

/** Tailwind's default transition curve */
const EASE = cubicBezier(0.4, 0, 0.2, 1)

function GhostIcon({
  label,
  onPress,
  round,
  tour,
  lit,
  testID,
  children
}: {
  label: string
  onPress: () => void
  round?: boolean
  tour: TourTarget
  /** lit up in gold, pulsing (where the tour lives, after it) */
  lit?: boolean
  testID?: string
  children: React.ReactNode
}) {
  const palette = usePalette()
  const still = useReducedMotion()
  const [pressed, setPressed] = useState(false)
  return (
    <Pressable
      ref={tourTarget(tour)}
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      accessibilityRole="button"
      accessibilityLabel={label}
      testID={testID}
      hitSlop={6}
    >
      <Animated.View
        style={[
          styles.ghost,
          round && styles.round,
          {
            backgroundColor: lit ? palette.gold + '26' : pressed ? palette.muted : 'transparent',
            // ring-2 ring-gold while lit
            boxShadow: lit ? `0 0 0 2px ${palette.gold}` : undefined,
            // the button's active:translate-y-px
            transform: [{ translateY: pressed ? 1 : 0 }]
          },
          // Settings: transition-colors duration-500 (its press moves at once);
          // the rest: transition-all, 150ms
          round
            ? { transitionProperty: 'backgroundColor', transitionDuration: 500, transitionTimingFunction: EASE }
            : {
                transitionProperty: ['backgroundColor', 'transform'],
                transitionDuration: 150,
                transitionTimingFunction: EASE
              }
        ]}
      >
        {lit && !still && <Glow radius={16} />}
        {children}
      </Animated.View>
    </Pressable>
  )
}

export function TopBar({
  avatarBg,
  avatarPortrait,
  avatarUri,
  scrolled,
  onWallets,
  onScan,
  onSearch,
  onHelp,
  onSettings,
  settingsLit,
  edge = 'top'
}: {
  avatarBg: AvatarBg
  avatarPortrait?: Portrait
  avatarUri?: string | null
  scrolled: boolean
  onWallets: () => void
  onScan: () => void
  onSearch: () => void
  onHelp: () => void
  onSettings: () => void
  /** after the tour: the Settings button glows where it lives */
  settingsLit?: boolean
  /**
   * Which edge it is pinned to (Settings → Search at bottom). The hairline
   * follows: a rule belongs between the bar and the content it is separating
   * from, which is underneath it at the top and above it at the bottom.
   */
  edge?: 'top' | 'bottom'
}) {
  const palette = usePalette()
  const dark = useIsDark()
  const t = useAppT()
  // The bar spans the glass so its hairline does; the controls inside it keep
  // to the same column as the content below, so they stay over what they open.
  //
  // It paints no background of its own. Home sits above it and paints the
  // same colour, so on a phone this was always a repeat — and on a tablet it
  // was a repeat that cut a band out of the page drawn under the column
  // (src/ui/ColumnEdges). Nothing scrolls under this bar: it is a sibling
  // above the list, not a layer over it.
  return (
    // transition-colors duration-200: the hairline fades in and out
    <Animated.View
      style={[
        styles.bar,
        edge === 'bottom' ? styles.ruleAbove : styles.ruleBelow,
        {
          [edge === 'bottom' ? 'borderTopColor' : 'borderBottomColor']: scrolled ? palette.border : 'transparent',
          transitionProperty: edge === 'bottom' ? 'borderTopColor' : 'borderBottomColor',
          transitionDuration: 200,
          transitionTimingFunction: EASE
        }
      ]}
    >
      <View style={[styles.inner, column]}>
        <Pressable
          ref={tourTarget('wallets')}
          onPress={onWallets}
          accessibilityRole="button"
          accessibilityLabel={t('home.topBar.wallets')}
          testID="home-wallets"
          style={styles.avatar}
        >
          <Avatar bg={avatarBg} portrait={avatarPortrait} uri={avatarUri} size={32} />
        </Pressable>
        <GhostIcon label={t('home.topBar.scan')} onPress={onScan} tour="signin" testID="home-scan">
          <ScanQrCode size={20} color={palette.foreground} />
        </GhostIcon>
        <Pressable
          ref={tourTarget('search')}
          onPress={onSearch}
          accessibilityRole="search"
          accessibilityLabel={t('home.topBar.searchLabel')}
          style={[
            styles.search,
            {
              backgroundColor: palette.card + 'b3',
              // ring-1 ring-border plus the soft lift
              boxShadow: `0 0 0 1px ${palette.border}, ${dark ? '0 2px 26px -2px rgba(255,255,255,0.10)' : '0 2px 22px -2px rgba(20,24,40,0.16)'}`
            }
          ]}
        >
          <Search size={16} color={palette.mutedForeground} />
          {/* short on purpose: the pill is what's left of the bar after five
              buttons, 138pt of it here and under 100 on a narrow phone */}
          <Text
            numberOfLines={1}
            maxFontSizeMultiplier={CHROME_SCALE}
            style={[font(400), styles.searchText, { color: palette.mutedForeground }]}
          >
            {t('home.topBar.search')}
          </Text>
        </Pressable>
        <GhostIcon label={t('home.topBar.help')} onPress={onHelp} tour="help" testID="home-help">
          <MessageCircleQuestion size={20} color={palette.foreground} />
        </GhostIcon>
        <GhostIcon
          label={t('common.settings')}
          onPress={onSettings}
          round
          tour="settings"
          lit={settingsLit}
          testID="home-settings"
        >
          <Settings size={20} color={settingsLit ? palette.goldDeep : palette.foreground} />
        </GhostIcon>
      </View>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  // full width, so the rule reaches both edges of the glass
  bar: { paddingVertical: 10 },
  ruleBelow: { borderBottomWidth: StyleSheet.hairlineWidth },
  ruleAbove: { borderTopWidth: StyleSheet.hairlineWidth },
  inner: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16 },
  avatar: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: 18 },
  ghost: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: radii.lg },
  round: { borderRadius: 16 },
  search: {
    flex: 1,
    minWidth: 0,
    minHeight: 40,
    marginHorizontal: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    borderRadius: 20
  },
  searchText: { flex: 1, fontSize: 14, lineHeight: 20 }
})
