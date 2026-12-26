// The wallet switcher (the prototype's components/wallet-switcher.tsx): the
// avatar in Home's top bar opens a card over it listing every wallet on this
// phone. Tap one to open it; at the bottom, bring a wallet you already have
// (decision 5: it takes this phone's place, after asking) or make a new one.
//
// The wallets are the shared core's profiles: one recovery phrase covers them
// all (decision 3), each a wallet of its own with its own @handle and history.
// Only the open wallet's balance can be read, so the others show their handle.
// Each row's pencil opens that wallet's profile (switching to it first). Import
// shows the older wallets it can bring over; Create, a face that keeps changing.
import React from 'react'
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { useRouter } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Check, Pencil, Plus } from 'lucide-react-native'
import { liveProfiles, useActiveProfileIndex, useProfiles, useWallet } from '@bsv/expo-wallet-toolbox'
import { SquareArrowUpEnter } from '../ui/icons'
import { showToast } from '../ui/Toast'
import { font, radii, usePalette } from '../theme'
import { useHomeGutter } from '../ui/layout'
import { enter, useReducedMotion } from '../ui/motion'
import { Avatar, CyclingAvatar, type AvatarBg, type Portrait } from '../ui/Avatar'
import { LegacyFacepile } from './LegacyFacepile'
import { Money } from '../ui/Money'
import { afterSheetCloses } from '../ui/BottomSheet'
import { usePrefs } from '../state/prefs'
import { useAssets } from '../state/useAssets'
import { useWalletList } from './useWalletList'
import { useAppT } from '../i18n'

export function WalletSwitcher({
  open,
  onOpenChange,
  onImport,
  onCreate,
  anchorBottom
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  onImport: () => void
  onCreate: () => void
  /**
   * How far above the bottom edge to sit, when Home's bar is down there
   * (Settings → Search at bottom). Without it the card opens from the top,
   * as it always has. A popover that does not follow the control that opened
   * it is a card floating in an empty corner.
   */
  anchorBottom?: number
}) {
  const insets = useSafeAreaInsets()
  const gutter = useHomeGutter()
  const t = useAppT()
  return (
    // the popover brings its own entrance (no Modal fade) and leaves at once
    <Modal
      transparent
      visible={open}
      animationType="none"
      statusBarTranslucent
      onRequestClose={() => onOpenChange(false)}
    >
      {/* nothing dims: a tap outside closes it, as a popover's does */}
      <Pressable
        style={StyleSheet.absoluteFill}
        onPress={() => onOpenChange(false)}
        accessibilityLabel={t('common.close')}
      />
      {/* over the avatar that opened it (align="start" alignOffset={-8}
          sideOffset={-44}: the bar sits 16pt down, the avatar 12pt into it) */}
      {/* beside the avatar, wherever the avatar is: Home's bar is centred on
          a roomy window, so the glass's left edge is no longer the content's
          (src/ui/layout.ts useHomeGutter), and it may be at the bottom */}
      <WalletCard
        {...(anchorBottom === undefined ? { top: insets.top + 20 } : { bottom: anchorBottom })}
        left={gutter + 8}
        onClose={() => onOpenChange(false)}
        onImport={onImport}
        onCreate={onCreate}
      />
    </Modal>
  )
}

/**
 * The switcher's card. `peek`: shown for the Home tour to point at, under its
 * dim, and not in use; `cardRef` measures the whole card, so the tour can light it.
 */
export function WalletCard({
  top,
  bottom,
  left,
  onClose,
  onImport,
  onCreate,
  peek = false,
  cardRef
}: {
  top?: number
  bottom?: number
  left: number
  onClose: () => void
  onImport: () => void
  onCreate: () => void
  peek?: boolean
  cardRef?: React.Ref<View>
}) {
  const palette = usePalette()
  const t = useAppT()
  const router = useRouter()
  const prefs = usePrefs()
  const still = useReducedMotion()
  const profiles = liveProfiles(useProfiles())
  const active = useActiveProfileIndex()
  const { switchProfile, profilesSupported } = useWallet()
  const { totalFiat } = useAssets()

  const wallets = useWalletList()
  const name = (index: number) =>
    wallets.find(w => w.index === index)?.name ?? t('home.wallets.numbered', { n: index + 1 })

  return (
    <Animated.View
      accessibilityViewIsModal={!peek}
      accessibilityElementsHidden={peek}
      importantForAccessibility={peek ? 'no-hide-descendants' : 'auto'}
      pointerEvents={peek ? 'none' : 'auto'}
      style={[
        styles.card,
        {
          ...(bottom === undefined ? { top } : { bottom }),
          left,
          backgroundColor: palette.popover,
          // shadow-md, ring-1 ring-foreground/10
          boxShadow: `0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -2px rgba(0,0,0,0.1), 0 0 0 1px ${palette.foreground}1a`
        },
        // fade-in zoom-in-95 slide-in-from-top-2, 100ms, from the avatar's corner
        // it grows out of the avatar's own corner, whichever corner that is
        still
          ? null
          : [
              { transformOrigin: bottom === undefined ? 'top left' : 'bottom left' },
              enter({ opacity: 0, scale: 0.95, translateY: bottom === undefined ? -8 : 8, duration: 100 })
            ]
      ]}
    >
      {/* the card's own box, padding included, for the tour to measure */}
      {cardRef && <View ref={cardRef} collapsable={false} pointerEvents="none" style={StyleSheet.absoluteFill} />}
      {profiles.map(p => {
        const look =
          p.index === active
            ? { avatarBg: prefs.avatarBg, avatarPortrait: prefs.avatarPortrait, avatarUri: prefs.avatarUri }
            : prefs.looks[p.index]
        const on = p.index === active
        return (
          <View key={p.index} style={styles.rowWrap}>
            <Pressable
              onPress={async () => {
                onClose()
                if (on) return
                await switchProfile(p.index)
                showToast(t('home.wallets.switched', { name: name(p.index) }), { type: 'success' })
              }}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              accessibilityLabel={on ? t('home.wallets.open', { name: name(p.index) }) : name(p.index)}
              style={({ pressed }) => [
                styles.row,
                styles.flex,
                pressed && { backgroundColor: palette.secondary + '99' }
              ]}
            >
              <View>
                <Avatar
                  bg={(look?.avatarBg as AvatarBg) ?? 'mint'}
                  portrait={(look?.avatarPortrait as Portrait) ?? 'dragon'}
                  uri={look?.avatarUri}
                  size={36}
                />
                {on && (
                  <View
                    style={[styles.tick, { backgroundColor: palette.gold, boxShadow: `0 0 0 2px ${palette.popover}` }]}
                  >
                    <Check size={10} color={palette.goldForeground} strokeWidth={3.5} />
                  </View>
                )}
              </View>
              <View style={styles.flex}>
                {/* its handle alone ("@vince"), or "Wallet 2" before it has one */}
                <Text numberOfLines={1} style={[font(600), styles.small, { color: palette.foreground }]}>
                  {name(p.index)}
                </Text>
                {on && totalFiat != null ? (
                  <Money
                    amount={totalFiat}
                    unit="usd"
                    privacy={prefs.privacy}
                    style={[font(400), styles.xs, { color: palette.mutedForeground }]}
                  />
                ) : (
                  <Text style={[font(400), styles.xs, { color: palette.mutedForeground }]}>
                    {on ? ' ' : t('home.wallets.tapToOpen')}
                  </Text>
                )}
              </View>
            </Pressable>
            {/* that wallet's profile: opened, if it isn't already */}
            <Pressable
              onPress={async () => {
                onClose()
                if (!on) await switchProfile(p.index)
                router.push('/profile')
              }}
              accessibilityRole="button"
              accessibilityLabel={t('home.wallets.edit', { name: name(p.index) })}
              hitSlop={4}
              style={({ pressed }) => [styles.edit, pressed && { backgroundColor: palette.secondary + '99' }]}
            >
              <Pencil size={16} color={palette.mutedForeground} />
            </Pressable>
          </View>
        )
      })}
      <View style={[styles.actions, { borderTopColor: palette.border }]}>
        <Pressable
          onPress={() => {
            onClose()
            onImport()
          }}
          accessibilityRole="button"
          style={({ pressed }) => [styles.action, pressed && { backgroundColor: palette.secondary + '99' }]}
        >
          <SquareArrowUpEnter size={16} color={palette.foreground} style={styles.actionIcon} />
          <Text numberOfLines={1} style={[font(600), styles.small, styles.flex, { color: palette.foreground }]}>
            {t('home.wallets.import')}
          </Text>
          {/* the older wallets it can bring over, pinned right */}
          <View style={styles.actionRight}>
            <LegacyFacepile ring={palette.popover} />
          </View>
        </Pressable>
        {profilesSupported && (
          <Pressable
            onPress={() => {
              onClose()
              afterSheetCloses(onCreate)
            }}
            accessibilityRole="button"
            style={({ pressed }) => [styles.action, pressed && { backgroundColor: palette.secondary + '99' }]}
          >
            <Plus size={16} color={palette.foreground} style={styles.actionIcon} />
            <Text numberOfLines={1} style={[font(600), styles.small, styles.flex, { color: palette.foreground }]}>
              {t('home.wallets.create')}
            </Text>
            {/* a new face every moment, pinned right */}
            <View style={styles.actionRight}>
              <CyclingAvatar />
            </View>
          </Pressable>
        )}
      </View>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  card: { position: 'absolute', width: 320, maxWidth: '94%', borderRadius: radii['2xl'], padding: 8 },
  rowWrap: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  // 2pt in, so the pencil's own 16pt box ends where the marks pinned right of
  // Import and Create do (actionRight's 12, over the card's 8 of padding)
  edit: { width: 36, height: 36, marginRight: 2, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: radii.xl,
    paddingHorizontal: 8,
    paddingVertical: 8
  },
  tick: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center'
  },
  flex: { flex: 1, minWidth: 0 },
  small: { fontSize: 14, lineHeight: 20 },
  xs: { fontSize: 12, lineHeight: 16 },
  // the popover's gap-2.5, then mt-1 border-t pt-1
  actions: { marginTop: 14, paddingTop: 4, borderTopWidth: StyleSheet.hairlineWidth },
  // the label starts where a wallet's handle does (the row's 8 of padding,
  // its 36pt avatar and the 12 after it), and stops short of the marks right
  action: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radii.xl,
    paddingLeft: 56,
    paddingRight: 48
  },
  // on the avatar column's centre line, 16pt of glyph over 36 of avatar
  actionIcon: { position: 'absolute', left: 18 },
  actionRight: { position: 'absolute', right: 12 }
})
