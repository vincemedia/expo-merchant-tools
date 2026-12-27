// Home, as the prototype's app/(wallet)/page.tsx in its Now state: top bar,
// total balance, quick actions, the BSV row, the first-run checklist and the
// first-steps card stack. Balances, backup state and the vault gate come from
// the shared wallet; a wallet with no activity yet is the new-wallet Home.
// The top bar's scan button signs in to websites (app/sign-in.tsx).
//
// On launch, Home is drawn at once under the native splash (on iOS, Home's top
// itself) while the wallet opens behind Face ID: the same layout as last time
// (prefs.homeShape: how many coins and payments, nothing more; a likely one
// before there's a last time), with pulsing placeholders where the figures and
// payments go. Taps made meanwhile happen once it's open.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent
} from 'react-native'
import { hideSplash } from '../src/ui/splash'
import { requestFeedback } from '../src/feedback/feedback'
import Animated from 'react-native-reanimated'
import { Redirect, useFocusEffect, useIsFocused, useLocalSearchParams, useRouter } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { font, usePalette } from '../src/theme'
import { column } from '../src/ui/layout'
import { ColumnEdges } from '../src/ui/ColumnEdges'
import { GlassButton } from '../src/ui/GlassButton'
import { setPref, usePrefs } from '../src/state/prefs'
import { useRateMemory } from '../src/state/useRateMemory'
import { useHomeData } from '../src/state/useHomeData'
import { useWalletPresence } from '../src/state/useWalletPresence'
import { useFinishForget } from '../src/settings/forgetWallet'
import { showToast } from '../src/ui/Toast'
import { usePendingSlice, useRefuseSliceLink } from '../src/restore/useSliceLink'
import { useProfiles, useWallet } from '@bsv/expo-wallet-toolbox'
import { isE2E } from '../src/e2e/flags'
import { usePendingHandleClaim } from '../src/state/useFirstWallet'
import { randomAvatarBg, type AvatarBg, type Portrait } from '../src/ui/Avatar'
import { EASE_OUT_QUINT, enter, enterRise, useReducedMotion } from '../src/ui/motion'
import { BalancedText } from '../src/ui/BalancedText'
import { appT, useAppT } from '../src/i18n'
import { useChainReady } from '../src/state/useChainReady'
import { TopBar } from '../src/home/TopBar'
import { BalanceHero } from '../src/home/BalanceHero'
import { ACTION_ICONS, QuickActions, type QuickAction } from '../src/home/QuickActions'
import { AssetRow, AssetRowSkeleton } from '../src/home/CoinRow'
import { useAssets } from '../src/state/useAssets'
import { SetupChecklist } from '../src/home/SetupChecklist'
import { HomeCards } from '../src/home/HomeCards'
import { SmallCards } from '../src/home/SmallCards'
import { SHOW_BROWSER_CARD } from '../src/home/flags'
import { BackupNudge } from '../src/home/BackupNudge'
import { WalletKeyLost } from '../src/home/WalletKeyLost'
import { useHandleStatus } from '../src/handles/useHandleStatus'
import { HandleCards } from '../src/handles/HandleCards'
import { PAID_HANDLES } from '../src/handles/flags'
import { BackupSheet } from '../src/backup/BackupSheet'
import { SyncSheet, useSyncEnabled, useWalletHasSeed } from '../src/sync/SyncSheet'
import { HomeTour } from '../src/tour/HomeTour'
import { Wallets } from '../src/home/Wallets'
import { setShowAgain, useShowAgain } from '../src/tour/showAgain'
import { HelpSheet } from '../src/settings/HelpSheet'
import { BrowserSheet } from '../src/browser/BrowserSheet'
import { tourTarget } from '../src/tour/targets'
import { TxRow, TxRowSkeleton } from '../src/activity/TxRow'
import { useOnline } from '@bsv/expo-wallet-toolbox/ui'
import { useActivity } from '../src/activity/useActivity'
import { stuckItems } from '../src/activity/stuck'
import { NeedsYou } from '../src/home/NeedsYou'
import { usePullToRefresh } from '../src/ui/usePullToRefresh'
import { ChevronRight, Users } from 'lucide-react-native'
import { setTourVideo } from '../src/tour/TourVideo'
import { useVaultAvailable } from '../src/vault/useVaultAvailable'
import { GLOW_MS } from '../src/ui/Glow'

/** Home has already made its entrance this session (survives navigation, not a restart). */
let entered = false
/**
 * The launch drew Home while its wallet was still opening (from prefs.homeShape):
 * the bar, total and buttons were already in place (on iOS, in the native
 * splash too), so they don't rise in. Set once, as Home first draws.
 */
const launch: { drewOpening: boolean | null } = { drewOpening: null }
/** When Home first drew, under the native splash */
let drawnAt = 0
/** Payments come a page at a time as Home scrolls (lazy-tx-list.tsx's PAGE) */
const ACTIVITY_PAGE = 10
/**
 * How each payment comes in, the first ones and each page after: up from a
 * little below as it fades in, easing out so it settles firmly into place,
 * one after another down the page
 */
const ROW_RISE = 12
const ROW_IN_MS = 520
const ROW_STAGGER_MS = 45
/** The layout to draw before Home has been seen with its wallet open: one coin, a few payments */
const FIRST_SHAPE = { coins: 1, rows: 3 }
/** How long the splash waits for a wallet that opens fast: its figures, not placeholders for an instant */
const SPLASH_HOLD = 150
/** A tap made while the wallet opens, done once it's open (the last one, if several). */
let queued: (() => void) | null = null

export default function Home() {
  const t = useAppT()
  const palette = usePalette()
  const { selectedNetwork, logout } = useWallet()
  const insets = useSafeAreaInsets()
  const prefs = usePrefs()
  const data = useHomeData()
  const vaultAvailable = useVaultAvailable()
  const { presence, retry, keyLost, historyPending, openWithoutHistory } = useWalletPresence()
  // a Forget wallet the app died in the middle of: finish it, and show none of the wallet meanwhile
  const finishingForget = useFinishForget(
    presence,
    useProfiles().profiles[0]?.identityKey,
    logout,
    useCallback(() => showToast(appT('prefs.forget.failed'), { type: 'error' }), [])
  )
  // still opening: Home as it was last time, figures to come
  const opening = presence === 'loading'
  const shape = prefs.homeShape
  const ready = presence === 'ready'
  // a key slice's QR code scanned with the phone's camera (src/restore/sliceLink.ts): with no wallet here it goes on
  // to the import sheet (below); a wallet here is never replaced, so the slice is said no to
  const sliceWaiting = usePendingSlice()
  useRefuseSliceLink(presence === 'ready' || presence === 'failed')
  const whenOpen = (run: () => void) => () => {
    if (ready) run()
    else queued = run
  }
  useEffect(() => {
    if (!ready || !queued) return
    const run = queued
    queued = null
    run()
  }, [ready])
  usePendingHandleClaim()
  // the registry's word on this wallet's handle: a lapse card, or the notice that one was released
  const { status: handleStatus, phase: handlePhase } = useHandleStatus()
  const still = useReducedMotion()
  const [entering] = useState(() => !entered)
  const [scrolled, setScrolled] = useState(false)
  const router = useRouter()
  const [browserOpen, setBrowserOpen] = useState(false)
  const [backupOpen, setBackupOpen] = useState(false)
  const [syncOpen, setSyncOpen] = useState(false)
  const [touring, setTouring] = useState(false)
  const [walletsOpen, setWalletsOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  // the tour starts at the top, so the bar and tiles are where its labels expect
  const scroller = useRef<ScrollView>(null)
  const scrollToTop = useCallback(() => scroller.current?.scrollTo({ y: 0, animated: false }), [])
  // the end of the walk to the tour: Settings, where it lives, lit up for a moment
  const again = useShowAgain()
  useEffect(() => {
    if (!again.settingsButton) return
    const t = setTimeout(() => setShowAgain({ settingsButton: false }), GLOW_MS)
    return () => clearTimeout(t)
  }, [again.settingsButton])
  // Sync is on by default: its card only asks when someone turned it off. A wallet
  // with no seed has no Sync to turn on, so the card never asks for it.
  const syncOn = useSyncEnabled()
  const seed = useWalletHasSeed()
  const askSync = !prefs.syncCardDismissed && syncOn === false && seed !== false
  // the payments, under the first steps: a page now, the next as the end nears
  // One page, and no more: Home is a dashboard, and the timeline it used to
  // page into for ever is a screen of its own with a button to it at the
  // bottom of this one. Paging here meant every row ever scrolled past stayed
  // mounted under the balance — this list is now ten rows, always.
  const { items: recentItems, reload: reloadActivity } = useActivity({ limit: ACTIVITY_PAGE })
  // what bitcoin was worth as each of them arrived, for the receipts and
  // statements written later (src/state/rateSnapshot.ts)
  useRateMemory(recentItems)
  // what a pull can actually reach: the payments. The balance figure keeps
  // its own clock (the core bumps txStatusVersion), so it is not this to refresh.
  const pull = usePullToRefresh(reloadActivity)
  // development builds only: /?backup=<briefing screen> opens the backup there (the simulator can't tap)
  const {
    backup: devBackup,
    tour,
    feedback: devFeedback
  } = useLocalSearchParams<{ backup?: string; tour?: string; feedback?: string }>()
  useEffect(() => {
    if (__DEV__ && devBackup !== undefined) setBackupOpen(true)
  }, [devBackup])
  // development builds only: /?feedback=1 asks "Enjoying BSV Wallet?" now
  useEffect(() => {
    if (__DEV__ && devFeedback !== undefined) requestFeedback('visits', true)
  }, [devFeedback])
  // Settings → Take the tour
  useEffect(() => {
    if (tour) {
      setTouring(true)
      router.setParams({ tour: undefined })
    }
  }, [tour, router])
  useEffect(() => {
    entered = true
  }, [])

  // a new wallet's avatar: the dragon on a colour picked once
  useEffect(() => {
    if (prefs.loaded && !prefs.avatarBg) setPref('avatarBg', randomAvatarBg())
  }, [prefs.loaded, prefs.avatarBg])

  // every coin held, and the total across them (src/state/useAssets)
  const { assets, totalFiat, totalBsv, loading: coinsLoading } = useAssets()
  const bsv = totalBsv
  const usd = totalFiat ?? 0
  const actions: QuickAction[] = [
    { key: 'pay', label: t('screens.home.pay'), icon: ACTION_ICONS.pay, onPress: whenOpen(() => router.push('/send')) },
    {
      key: 'receive',
      label: t('screens.home.getPaid'),
      icon: ACTION_ICONS.receive,
      onPress: whenOpen(() => router.push('/receive'))
    },
    // Vault where this build has it, on mainnet, once Settings' Vault button is on
    ...(vaultAvailable && (data.hasWallet || opening) && prefs.showVault
      ? [
          {
            key: 'vault',
            label: t('screens.home.vault'),
            icon: ACTION_ICONS.vault,
            onPress: whenOpen(() => router.push('/vault'))
          }
        ]
      : [])
  ]

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const y = e.nativeEvent.contentOffset.y
    if (y > 4 !== scrolled) setScrolled(y > 4)
  }

  // the first time in this session, each part rises in turn (.enter-stagger);
  // drawn while the wallet opened, the bar, total and buttons were in place already
  const rise = (i: number) =>
    entering && !still && !(launch.drewOpening && i < 3)
      ? {
          animationName: enterRise,
          animationDuration: 550,
          animationDelay: Math.min(i, 6) * 90,
          animationTimingFunction: EASE_OUT_QUINT,
          animationFillMode: 'both' as const
        }
      : null

  const recentLoading = opening || recentItems == null
  const recent = recentItems ?? []
  const online = useOnline()
  // Held until this wallet has been online once: with no headers it cannot
  // tell a real payment from an invented one. Lifts for good after that, so
  // nearby payments and parked sends keep working with no signal as before.
  const chainReady = useChainReady(data.hasWallet || opening)
  /**
   * Settings → Search at bottom: the same bar, pinned to the other edge
   * where a thumb reaches it. It overlays rather than sits in the column, so
   * the page runs under it; the scroll gets its height back as padding so
   * the last row is still reachable, and the height is measured rather than
   * guessed because the bar grows with the phone's font size.
   */
  const atBottom = prefs.searchAtBottom
  const [barH, setBarH] = useState(0)
  const bar = (
    // full width: TopBar centres its own controls (src/home/TopBar.tsx)
    <Animated.View
      key="home-bar"
      onLayout={atBottom ? e => setBarH(e.nativeEvent.layout.height) : undefined}
      style={[
        rise(0),
        atBottom && [styles.barBottom, { paddingBottom: insets.bottom, backgroundColor: palette.background }]
      ]}
    >
      <TopBar
        avatarBg={(prefs.avatarBg as AvatarBg) ?? 'mint'}
        avatarPortrait={(prefs.avatarPortrait as Portrait) ?? 'dragon'}
        avatarUri={prefs.avatarUri}
        scrolled={scrolled}
        edge={atBottom ? 'bottom' : 'top'}
        onWallets={whenOpen(() => setWalletsOpen(true))}
        onScan={whenOpen(() => router.push('/sign-in'))}
        onSearch={whenOpen(() => router.push({ pathname: '/activity', params: { search: '1' } }))}
        onHelp={() => setHelpOpen(true)}
        onSettings={whenOpen(() => router.push('/settings'))}
        settingsLit={again.settingsButton}
      />
    </Animated.View>
  )
  // room for two panes: the dashboard splits (src/ui/layout.ts)
  // Payments waiting on the person, not on the network (src/activity/stuck.ts).
  // Read off the page already loaded: a payment that never went anywhere is
  // almost always a recent one, and this is not worth a second query on the
  // path that draws the balance.
  // The grace period on a payment still on its way runs out on the clock, not
  // on a render: while one is waiting, look again each minute.
  const [stuckNow, setStuckNow] = useState(() => Date.now())
  const inFlight = recent.some(i => i.offlineStatus === 'queued' || i.offlineStatus === 'posting')
  useEffect(() => {
    if (!inFlight) return
    const timer = setInterval(() => setStuckNow(Date.now()), 60_000)
    return () => clearInterval(timer)
  }, [inFlight])
  const stuck = useMemo(() => stuckItems(recent, { online, now: stuckNow }), [recent, online, stuckNow])
  // what Home had last time, for the placeholders until it's read again
  const last = shape ?? FIRST_SHAPE
  const lastRows = last.rows
  const lastCoins = last.coins
  // the total's figure: once the balance is read, and every coin it adds up
  const balanceLoading = opening || data.bsv == null || (coinsLoading && lastCoins > 1)
  const missingCoins = opening || coinsLoading ? Math.max(0, lastCoins - assets.length) : 0

  // how Home looks, for the next launch to draw at once. Only the Home on
  // screen saves it: a second Home under it (src/nav/home.tsx) with other
  // counts would write it back each time, a loop React stops with an error.
  const focused = useIsFocused()
  const settled = ready && !recentLoading && !coinsLoading && focused
  useEffect(() => {
    if (!settled) return
    // a page at most: rows scrolled into view aren't drawn at the next launch
    const next = { coins: assets.length, rows: Math.min(recent.length, ACTIVITY_PAGE) }
    if (next.coins !== shape?.coins || next.rows !== shape?.rows) setPref('homeShape', next)
  }, [settled, assets.length, recent.length, shape])
  // no wallet any more: nothing to draw next time
  useEffect(() => {
    if (presence === 'none' && shape) setPref('homeShape', null)
  }, [presence, shape])

  // after a few visits, ask how it's going, once Home has settled (and with
  // nothing else up: the tour, a sheet)
  const calm = presence === 'ready' && !touring && !backupOpen && !syncOpen && !walletsOpen && !helpOpen
  useFocusEffect(
    useCallback(() => {
      if (!calm) return
      const t = setTimeout(() => requestFeedback('visits'), 2500)
      return () => clearTimeout(t)
    }, [calm])
  )

  // Home is drawn under the native splash, which goes once the figures are in,
  // or SPLASH_HOLD after it drew, whichever is first: a wallet that opens fast
  // shows its balance straight away; a slower one, its placeholders meanwhile
  const [drawn, setDrawn] = useState(false)
  const figuresIn = !balanceLoading && !recentLoading
  useEffect(() => {
    if (!drawn) return
    if (figuresIn) return hideSplash()
    const t = setTimeout(hideSplash, Math.max(0, drawnAt + SPLASH_HOLD - Date.now()))
    return () => clearTimeout(t)
  }, [drawn, figuresIn])
  const onDrawn = () => {
    drawnAt = Date.now()
    setDrawn(true)
  }

  // onboarding first: the Welcome screens until they're done or skipped (the
  // splash stays up until they draw)
  if (!prefs.loaded || finishingForget || (opening && !prefs.onboarded))
    return <View style={[styles.root, { backgroundColor: palette.background }]} />
  if (presence === 'none') {
    // onboarding first; seen it already: straight to making the wallet
    return (
      <Redirect
        href={sliceWaiting ? '/welcome?import=1' : prefs.onboarded ? '/welcome?create=1&screen=2' : '/welcome'}
      />
    )
  }
  if (presence === 'failed') {
    const failedProps = { onRetry: retry, historyPending, onOpenWithoutHistory: openWithoutHistory }
    return keyLost ? <WalletKeyLost /> : <OpenFailed {...failedProps} />
  }
  launch.drewOpening ??= opening

  // a first run: no payments yet (or none last time, while they're read)
  const firstRun = recentLoading ? lastRows === 0 : recent.length === 0
  // backed up: as last known while it opens
  const backedUp = opening ? prefs.phraseBackedUp : data.backedUp
  const steps = [
    // the prototype's "Add a payment method" has no Now meaning (cards and banks are Later)
    { label: t('screens.home.backUp'), done: backedUp, onPress: whenOpen(() => setBackupOpen(true)) },
    { label: t('screens.home.tour'), done: prefs.tourDone, onPress: () => setTouring(true), again: true }
  ]

  // The dashboard's three parts, named once and placed twice: on a window
  // with room they become two columns, and below that the single column this
  // screen has always been. Holding them in consts is what stops the two
  // arrangements drifting into two copies of the same screen.
  const heroBlocks = (
    <>
      <Animated.View style={rise(1)}>
        <BalanceHero
          bsv={bsv}
          usd={usd}
          privacy={prefs.privacy}
          loading={balanceLoading}
          onTogglePrivacy={() => setPref('privacy', !prefs.privacy)}
        />
      </Animated.View>
      <Animated.View style={rise(2)}>
        <QuickActions actions={actions} held={!chainReady} />
      </Animated.View>
      {/* A wallet that has never reached the network has no block headers, so
          it cannot check that a payment is real. Said once, above the buttons
          it explains, and never again after the first time online
          (src/state/useChainReady.ts). */}
      {!chainReady && (
        <Animated.View style={[styles.needsYou, rise(2)]}>
          <BalancedText style={[font(400), styles.chainHeld, { color: palette.mutedForeground }]}>
            {appT('firstWallet.homeBlocked')}
          </BalancedText>
        </Animated.View>
      )}
      {/* under the balance and the four buttons, above everything else: the
          one question the offline promise owes an answer to */}
      {stuck.length > 0 && (
        <Animated.View style={[styles.needsYou, rise(2)]}>
          <NeedsYou stuck={stuck} />
        </Animated.View>
      )}
    </>
  )
  const moneyLeft = (
    <>
      <View style={styles.assets}>
        {/* BitcoinSV always; other coins once they hold something */}
        {assets.map(a => (
          <AssetRow
            key={a.id}
            asset={a}
            privacy={prefs.privacy}
            loading={a.id === 'bsv' && (opening || data.bsv == null)}
            onPress={whenOpen(() => router.push({ pathname: '/coins/[id]', params: { id: a.id } }))}
          />
        ))}
        {Array.from({ length: missingCoins }, (_, i) => (
          <AssetRowSkeleton key={i} />
        ))}
      </View>
      {/* a paid handle that is ending, or was released: said here, with what to do */}
      {PAID_HANDLES && <HandleCards status={handleStatus} phase={handlePhase} />}
      {/* the few steps to get going, ticked off as they're done (with
          payments or without, as the prototype's: until done or hidden) */}
      {!prefs.setupHidden && (
        <View style={styles.setup}>
          <SetupChecklist steps={steps} onHide={() => setPref('setupHidden', true)} />
        </View>
      )}
      {/* a wallet with history: the same first steps, as small cards */}
      {!firstRun && (
        <View style={styles.smallCards}>
          <SmallCards
            showTour={!prefs.tourDone}
            showSeed={!backedUp}
            showSync={askSync}
            onTour={() => setTouring(true)}
            onTourDismiss={() => setPref('tourDone', true)}
            onBackup={whenOpen(() => setBackupOpen(true))}
            onSync={whenOpen(() => setSyncOpen(true))}
            onSyncDismiss={() => setPref('syncCardDismissed', true)}
            showBrowser={SHOW_BROWSER_CARD && !prefs.browserCardDismissed}
            onBrowser={() => setBrowserOpen(true)}
            onBrowserDismiss={() => setPref('browserCardDismissed', true)}
          />
        </View>
      )}
    </>
  )
  const moneyRight = (
    <>
      {/* shown during the tour too, so it has something to point at */}
      {(!firstRun || touring) && (
        <View style={styles.recentHead}>
          <Pressable
            ref={tourTarget('activity')}
            onPress={whenOpen(() => router.push('/activity'))}
            accessibilityRole="button"
            style={styles.recentLink}
          >
            <Text style={[font(600), styles.recentTitle, { color: palette.foreground }]}>
              {t('screens.home.recentActivity')}
            </Text>
            <ChevronRight size={16} color={palette.mutedForeground} />
          </Pressable>
          <Pressable
            ref={tourTarget('contacts')}
            onPress={whenOpen(() => router.push('/contacts'))}
            accessibilityRole="button"
            style={[styles.contactsPill, { backgroundColor: palette.secondary }]}
          >
            <Users size={14} color={palette.foreground} />
            <Text style={[font(600), styles.pillText, { color: palette.foreground }]}>
              {t('screens.home.contacts')}
            </Text>
          </Pressable>
        </View>
      )}
      {/* a new wallet's first steps, under the activity heading while the
          tour shows it; a wallet with history has the small cards above */}
      {firstRun && (
        <HomeCards
          showTour={!prefs.tourDone}
          showSeed={!backedUp}
          showSync={askSync}
          onTour={() => setTouring(true)}
          onBackup={whenOpen(() => setBackupOpen(true))}
          onSync={whenOpen(() => setSyncOpen(true))}
          onSyncLater={() => setPref('syncCardDismissed', true)}
          showBrowser={SHOW_BROWSER_CARD && !prefs.browserCardDismissed}
          onBrowser={() => setBrowserOpen(true)}
          onBrowserLater={() => setPref('browserCardDismissed', true)}
        />
      )}
      <View style={styles.recentList}>
        {recentLoading && lastRows > 0 && <TxRowSkeleton count={lastRows} />}
        {/* each comes in, a row at a time (lazy-tx-list.tsx) */}
        {recent.map((tx, i) => (
          <Animated.View
            key={tx.id}
            style={
              still
                ? null
                : enter({
                    translateY: ROW_RISE,
                    duration: ROW_IN_MS,
                    delay: (i % ACTIVITY_PAGE) * ROW_STAGGER_MS,
                    easing: EASE_OUT_QUINT
                  })
            }
          >
            <TxRow tx={tx} />
          </Animated.View>
        ))}
      </View>
    </>
  )

  return (
    // the layout's pt-4 above the bar
    // drawn: the native splash goes soon after (see SPLASH_HOLD)
    <View
      testID={isE2E ? `e2e-network-${selectedNetwork}` : undefined}
      style={[styles.root, { backgroundColor: palette.background, paddingTop: insets.top + 16 }]}
      onLayout={onDrawn}
    >
      {/* the glass either side of the column, given an edge (src/ui/ColumnEdges) */}
      <ColumnEdges />
      {!atBottom && bar}
      <ScrollView
        ref={scroller}
        onScroll={onScroll}
        scrollEventThrottle={16}
        // two columns need two columns' worth of room (src/ui/layout.ts)
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 20 + (atBottom ? barH : 0) }]}
        refreshControl={
          <RefreshControl
            refreshing={pull.refreshing}
            onRefresh={pull.onRefresh}
            tintColor={palette.mutedForeground}
            colors={[palette.gold]}
            progressBackgroundColor={palette.card}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* One column, at every width. A tablet gets a wider margin, not a
            second column: the dashboard reads top to bottom — balance, then
            what you own, then what has happened — and splitting it put the
            timeline level with the balance, where it competes with it. The
            margins are given an edge of their own instead, so the column
            does not read as floating in dead space (src/ui/ColumnEdges). */}
        {heroBlocks}
        <Animated.View style={[styles.money, rise(3)]}>
          {moneyLeft}
          {moneyRight}
        </Animated.View>
      </ScrollView>
      {atBottom && bar}
      {/* floats over the list, near the bottom, once there's activity to see */}
      {!firstRun && (
        <View
          pointerEvents="box-none"
          style={[styles.seeAllWrap, { bottom: Math.max(12, insets.bottom) + (atBottom ? barH : 0) }]}
        >
          <Pressable
            onPress={whenOpen(() => router.push('/activity'))}
            accessibilityRole="button"
            style={[
              styles.seeAll,
              {
                backgroundColor: palette.background + 'e6',
                boxShadow: `0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -4px rgba(0,0,0,0.1), 0 0 0 1px ${palette.border}`
              }
            ]}
          >
            <Text style={[font(600), styles.pillText14, { color: palette.foreground }]}>
              {t('screens.home.seeAll')}
            </Text>
            <ChevronRight size={16} color={palette.foreground} />
          </Pressable>
        </View>
      )}
      <HomeTour
        open={touring}
        scrollToTop={scrollToTop}
        onSkip={() => {
          setTouring(false)
          setPref('tourDone', true)
          // and where to take it again: Settings, its row lit up (as after the video)
          setShowAgain({ tourRow: true })
          router.push('/settings')
        }}
        onLearnMore={() => {
          setTouring(false)
          setTourVideo('full')
        }}
      />
      <Wallets
        open={walletsOpen}
        onOpenChange={setWalletsOpen}
        anchorBottom={atBottom ? insets.bottom + barH + 8 : undefined}
      />
      <BackupNudge backedUp={backedUp} onBackUp={() => setBackupOpen(true)} />
      <HelpSheet open={helpOpen} onOpenChange={setHelpOpen} />
      <BrowserSheet open={browserOpen} onOpenChange={setBrowserOpen} />
      <SyncSheet open={syncOpen} onOpenChange={setSyncOpen} />
      <BackupSheet
        open={backupOpen}
        onOpenChange={setBackupOpen}
        devBrief={__DEV__ && devBackup ? Number(devBackup) : undefined}
      />
    </View>
  )
}

/** A wallet is stored on this phone but couldn't be opened (e.g. biometrics were refused). */
export function OpenFailed({
  onRetry,
  historyPending,
  onOpenWithoutHistory
}: {
  onRetry: () => void
  historyPending?: boolean
  onOpenWithoutHistory?: () => void
}) {
  const t = useAppT()
  const palette = usePalette()
  return (
    <View style={[styles.root, styles.failed, { backgroundColor: palette.background }]} onLayout={hideSplash}>
      <Text style={[font(700), { fontSize: 20, lineHeight: 28, color: palette.foreground }]}>
        {t('screens.home.openFailed.title')}
      </Text>
      <BalancedText
        style={[font(400), { fontSize: 15, lineHeight: 22, textAlign: 'center', color: palette.mutedForeground }]}
      >
        {t('screens.home.openFailed.body')}
      </BalancedText>
      <GlassButton label={t('common.tryAgain')} onPress={onRetry} />
      {historyPending ? (
        <>
          <BalancedText
            style={[font(400), { fontSize: 15, lineHeight: 22, textAlign: 'center', color: palette.mutedForeground }]}
          >
            {t('screens.home.openFailed.historyPending')}
          </BalancedText>
          <GlassButton
            variant="outline"
            label={t('screens.home.openFailed.withoutHistory')}
            onPress={onOpenWithoutHistory ?? (() => {})}
          />
        </>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  failed: { alignItems: 'center', justifyContent: 'center', gap: 12, paddingHorizontal: 32 },
  root: { flex: 1 },
  // the page's gap-6 between the bar and the hero
  content: { ...column, paddingHorizontal: 16, gap: 24, paddingTop: 24 },
  money: { gap: 12 },
  // it sits in the hero's rhythm, not the money block's
  chainHeld: { fontSize: 13, lineHeight: 18, textAlign: 'center' },
  needsYou: { marginTop: -8 },
  // both sit a little further down than the gap alone would put them
  setup: { marginTop: 8 },
  smallCards: { marginTop: 4 },
  // the heading gives way to the pill: at a large font size it wraps rather
  // than running under it
  recentHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingTop: 12 },
  recentLink: { flexDirection: 'row', alignItems: 'center', gap: 4, flexShrink: 1 },
  recentTitle: { fontSize: 16, lineHeight: 24, flexShrink: 1 },
  contactsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 6
  },
  pillText: { fontSize: 13, lineHeight: 18 },
  pillText14: { fontSize: 14, lineHeight: 20 },
  recentList: { marginHorizontal: -8, marginTop: -8, paddingBottom: 56 },
  seeAllWrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  // an overlay, so the page runs under it rather than stopping at it
  barBottom: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  seeAll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 10
  },
  assets: { marginHorizontal: -8 }
})
