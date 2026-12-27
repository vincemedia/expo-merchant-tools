// Settings, as the prototype's app/(wallet)/settings/page.tsx in its Now
// state, each row on something real:
//   the profile and its @handle (the row leads to app/profile.tsx, where the
//   handle is changed and the wallet is forgotten), every wallet's handle
//   (app/handles.tsx) and the websites it's signed in to (app/sign-ins.tsx)
//   Backups: the phrase, slices and Sync (src/backup, src/sync)
//   Appearance: dark mode, the app icon, the display currency (the core's wallet setting),
//     hidden balances, the Vault button where Vault exists (mainnet only),
//     and whether Home's bar sits at the bottom
//   Notifications & sounds: payment alerts, the core's tones, the phone's own
//     notification permission when this build has push, and live payments
//     (the core's direct pay) where this build has them
//   Data: the core's CSV export
//   Support: help (quick answers), why BSV Wallet, paying from the phone's
//     browser (app/browser.tsx), the tour
//   Advanced, last: the network and the rest of the old developer tools
//     (src/settings/AdvancedSection.tsx)
// Not here: the demo's payment methods and subscriptions (no Now meaning), its own Face ID, passcode and auto-lock (the phone's lock guards
// the keys), product news and the scripted support chat (Later).
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Animated, { cubicBezier } from 'react-native-reanimated'
import {
  Bell,
  BellRing,
  ChevronRight,
  CircleHelp,
  Coins,
  Globe,
  Tags,
  Compass,
  EyeOff,
  FileDown,
  History,
  Info,
  HandCoins,
  Moon,
  Plug,
  Radio,
  Search,
  Sun,
  SunMoon,
  Vault,
  Volume2
} from 'lucide-react-native'
import { observer } from 'mobx-react-lite'
import { connectionStore, useDirectPay, useWallet } from '@bsv/expo-wallet-toolbox'
import { useVaultAvailable } from '../src/vault/useVaultAvailable'
import { showToast } from '../src/ui/Toast'
import { DISPLAY_NAME_KV_KEY, HANDLE_KV_KEY } from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/profileKeys'
import { font, radii, useLargeText, usePalette } from '../src/theme'
import { useAppT } from '../src/i18n'
import { COLUMN_MAX, column, useExpanded, useListPane } from '../src/ui/layout'
import { ColumnEdges, PAGE_LIFT } from '../src/ui/ColumnEdges'
import { usePageCard } from '../src/ui/pageCard'
import { PageHeader } from '../src/ui/PageHeader'
import { QuickTiles } from '../src/settings/QuickTiles'
import { ProfileBody } from './profile'
import { HandlesBody } from './handles'
import { SignInsBody } from './sign-ins'
import { ConnectedSitesBody } from './connected-sites'
import { AppIconBody } from './app-icon'
import { BrowserBody } from './browser'
import { ViewInfo } from '../src/ui/ViewInfo'
import { BottomSheet, afterSheetCloses } from '../src/ui/BottomSheet'
import { Flag } from '../src/ui/Flag'
import { BsvMark, SatsMark } from '../src/ui/BsvMark'
import { Avatar, type AvatarBg, type Portrait } from '../src/ui/Avatar'
import { PressRow, Section, SelectedTick, SettingsRow, SettingsSearch, SwitchRow } from '../src/settings/Rows'
import { CurrencySheet } from '../src/settings/CurrencySheet'
import { BrowserMark } from '../src/art/BrowserArt'
import { browserGuideTitle } from '../src/browser/name'
import { AboutSheet, APP_VERSION } from '../src/settings/AboutSheet'
import { HelpSheet } from '../src/settings/HelpSheet'
import { ExportSheet } from '../src/settings/ExportSheet'
import { AdvancedSection } from '../src/settings/AdvancedSection'
import { ROW_KEYS, ROW_SECTION, SECTION_KEYS } from '../src/settings/catalog'
import { APP_ICONS, ICON_IMAGES, useAppIcon } from '../src/settings/appIcons'
import { useWalletList } from '../src/home/useWalletList'
import { BackupSheet } from '../src/backup/BackupSheet'
import { ImportWalletSheet } from '../src/restore/ImportWalletSheet'
import { useSyncEnabled, useWalletHasSeed } from '../src/sync/SyncSheet'
import { setPref, usePrefs } from '../src/state/prefs'
import { useHomeData } from '../src/state/useHomeData'
import { useDisplayCurrency } from '../src/state/displayCurrency'
import { useDenomination } from '../src/state/denomination'
import { formatBsvAmount, formatSats, satsOf } from '../src/ui/moneyFormat'
import { usePushPermission } from '../src/notify/NotifyPrompt'
import { setShowAgain, useShowAgain } from '../src/tour/showAgain'
import { showTap } from '../src/ui/TapHint'

/** transition: 150ms… 500ms, cubic-bezier(0.4, 0, 0.2, 1) */
const EASE = cubicBezier(0.4, 0, 0.2, 1)

/** The amount the denomination picker writes both ways: 0.0015 BSV is 150k sats. */
const SAMPLE_BSV = 0.0015

/**
 * Dark mode's three answers. `system` is the default and the only one a phone
 * can change under you; a two-state switch could write the other two and never
 * get back here, which is what this row replaced.
 */
const THEMES = [
  { id: 'system', key: 'screens.settings.theme.system', icon: SunMoon },
  { id: 'light', key: 'screens.settings.theme.light', icon: Sun },
  { id: 'dark', key: 'screens.settings.theme.dark', icon: Moon }
] as const

/**
 * The sub-screens Settings leads to.
 *
 * On a phone each is a route you push and come back from. On a window with
 * room they are a second column instead, beside the list — the arrangement
 * Home already uses for its dashboard and Activity and Contacts use for a
 * row and its detail. The rows do not know which it is: `openPane` below
 * decides, so one list of rows serves both.
 *
 * Only the sub-*screens* are here. The pickers and ceremonies Settings opens
 * — a currency, a denomination, a backup, an export — stay sheets, because
 * they are a decision you make and dismiss rather than a place you are, and
 * BottomSheet already makes them a centred panel on a roomy window.
 */
/**
 * One column or two.
 *
 * Below `expanded` this is a fragment: no wrapper view, no style, the same
 * tree Settings has always produced, so a phone's layout is not merely
 * unchanged but identical. Above it the list keeps a row's width and the
 * sub-screen opens beside it, which is what Activity and Contacts already do
 * with a payment and a person (app/activity/index.tsx).
 */
function Panes({ wide, detail, children }: { wide: boolean; detail: React.ReactNode; children: React.ReactNode }) {
  const palette = usePalette()
  const listPane = useListPane()
  if (!wide) return <>{children}</>
  return (
    <View style={styles.panes}>
      <View style={{ width: listPane }}>{children}</View>
      {/* The second column is the page and the first is the desk it lies
          on: the same lift ColumnEdges gives a column over its gutters,
          turned ninety degrees. A hairline alone left two columns
          reading as one screen with a scratch down it. */}
      <View
        style={[
          styles.detailPane,
          { borderLeftColor: palette.border, backgroundColor: palette.surfaceRaised + PAGE_LIFT }
        ]}
      >
        {detail}
      </View>
    </View>
  )
}

// each pane's title is a key, read when it is drawn (never at import, or it would be fixed in the
// language the app started in); the browser guide's is its own, from src/browser
const PANES = {
  profile: { titleKey: 'settings.panes.profile', href: '/profile', Body: ProfileBody },
  handles: { titleKey: 'settings.panes.handles', href: '/handles', Body: HandlesBody },
  'sign-ins': { titleKey: 'settings.panes.signIns', href: '/sign-ins', Body: SignInsBody },
  'connected-sites': { titleKey: 'settings.panes.connectedSites', href: '/connected-sites', Body: ConnectedSitesBody },
  'app-icon': { titleKey: 'settings.panes.appIcon', href: '/app-icon', Body: AppIconBody },
  browser: { titleKey: null, href: '/browser', Body: BrowserBody }
} as const

type PaneId = keyof typeof PANES

export default function Settings() {
  const t = useAppT()
  const palette = usePalette()
  // at a large font size one line holds a few letters of a name: give it two
  const nameLines = useLargeText() ? 2 : 1
  const insets = useSafeAreaInsets()
  const router = useRouter()
  const prefs = usePrefs()
  const data = useHomeData()
  const syncOn = useSyncEnabled()
  // a wallet with no seed has no Sync at all: neither "on" nor "off" is true of it
  const seed = useWalletHasSeed()
  const display = useDisplayCurrency()
  const denom = useDenomination()
  const push = usePushPermission()
  const directPay = useDirectPay()
  const vaultAvailable = useVaultAvailable()
  const { storage, switchingProfile, selectedNetwork, activeProfile } = useWallet()
  const [handle, setHandle] = useState<string | null>(null)
  const [name, setName] = useState<string | null>(null)
  const wide = useExpanded()
  // One column or two decides how wide the page that slides in is, and it is
  // not known until the list is read, so this screen tells the stack rather
  // than the other way round (src/ui/pageCard.ts).
  usePageCard(palette.background, wide ? undefined : COLUMN_MAX)
  // which sub-screen the second column is showing, on a window wide enough to
  // have one. Null until something is chosen, and null again the moment the
  // window narrows — a pane with nowhere to be drawn is a pane that has
  // quietly swallowed a tap (app/activity/index.tsx does the same).
  const [pane, setPane] = useState<PaneId | null>(null)
  useEffect(() => {
    if (!wide) setPane(null)
  }, [wide])
  /** A row that leads to a sub-screen: a column here, or a push on a phone. */
  const openPane = (id: PaneId) => () => (wide ? setPane(id) : router.push(PANES[id].href))
  // the row and the quick tile both lead here, so they cannot drift apart
  const chooseCurrency = () =>
    selectedNetwork === 'test'
      ? showToast(t('screens.settings.testnetNoPrice'), { type: 'info' })
      : setCurrencyOpen(true)
  const [currencyOpen, setCurrencyOpen] = useState(false)
  const [denomOpen, setDenomOpen] = useState(false)
  const [themeOpen, setThemeOpen] = useState(false)
  const [backupOpen, setBackupOpen] = useState(false)
  const [oldCoinsOpen, setOldCoinsOpen] = useState(false)
  // /settings?backup=1 (from the core's screens): the backup, open
  // ?row=<label>: a search's landing, that row lit up
  const { backup, row } = useLocalSearchParams<{ backup?: string; row?: string }>()
  useEffect(() => {
    if (backup) setBackupOpen(true)
  }, [backup])
  const [aboutOpen, setAboutOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [exportOpen, setExportOpen] = useState(false)
  const appIcon = useAppIcon()
  // every wallet's handle (app/handles.tsx)
  const walletCount = useWalletList().filter(w => w.handle).length
  // after the tour video: here's "Take the tour", lit up; then back to the
  // top, a tap on Back, and Home shows the Settings button it's under
  const again = useShowAgain()
  const scroller = useRef<ScrollView>(null)
  const backButton = useRef<View>(null)
  const [tourRowY, setTourRowY] = useState<number | null>(null)
  const [lit, setLit] = useState(false)
  // where each section sits, and the row a search landed on
  const sectionYs = useRef(new Map<string, number>())
  const [searchLit, setSearchLit] = useState<string | undefined>(undefined)
  const [measured, setMeasured] = useState(0)
  const search = useMemo(
    () => ({
      lit: searchLit,
      onSection: (title: string, y: number) => {
        sectionYs.current.set(title, y)
        setMeasured(n => n + 1)
      }
    }),
    [searchLit]
  )
  const landed = useRef<string | null>(null)
  // searched for something that lives under Advanced: open it, or the search
  // lands on the switch with the row it promised nowhere to be seen
  useEffect(() => {
    if (row && ROW_SECTION[row] === 'Advanced') setPref('advancedOpen', true)
  }, [row])
  const rowLabel = (english: string) => (ROW_KEYS[english] ? t(ROW_KEYS[english]) : english)
  const sectionTitle = (english: string) => (SECTION_KEYS[english] ? t(SECTION_KEYS[english]) : english)
  useEffect(() => {
    if (!row || landed.current === row) return
    const section = ROW_SECTION[row] ?? ''
    const y = sectionYs.current.get(sectionTitle(section)) ?? sectionYs.current.get(section)
    if (y === undefined) return
    landed.current = row
    scroller.current?.scrollTo({ y: Math.max(0, y - 80), animated: true })
    setSearchLit(rowLabel(row))
    const t = setTimeout(() => setSearchLit(undefined), 2600)
    return () => clearTimeout(t)
  }, [row, measured])
  useEffect(() => {
    if (!again.tourRow || tourRowY === null) return
    let gone = false
    scroller.current?.scrollTo({ y: Math.max(0, tourRowY - 240), animated: true })
    setLit(true)
    const up = setTimeout(() => {
      setLit(false)
      scroller.current?.scrollTo({ y: 0, animated: true })
    }, 2600)
    const tap = setTimeout(async () => {
      await showTap(backButton.current)
      if (gone) return
      setShowAgain({ tourRow: false, settingsButton: true })
      router.back()
    }, 3400)
    return () => {
      gone = true
      clearTimeout(up)
      clearTimeout(tap)
    }
  }, [again.tourRow, tourRowY, router])

  useEffect(() => {
    let alive = true
    if (switchingProfile) return
    storage
      ?.getKeyValue(HANDLE_KV_KEY)
      .then(v => alive && setHandle(v ?? null))
      .catch(() => {})
    storage
      ?.getKeyValue(DISPLAY_NAME_KV_KEY)
      .then(v => alive && setName(v ?? null))
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [storage, switchingProfile])

  // the registry keeps "name@domain"; it's shown as @name, as the prototype does
  // the profile row shows the handle under the name; Change handle is on the profile itself
  const shownHandle = (handle ?? prefs.pendingHandle)?.split('@')[0] ?? null
  const backupsSummary = t('screens.settings.rows.backupsSummary', {
    sync:
      seed === false
        ? t('screens.settings.rows.syncNoSeed')
        : syncOn === false
          ? t('screens.settings.rows.syncOff')
          : t('screens.settings.rows.syncOn'),
    backup: data.backedUp ? t('screens.settings.rows.backedUp') : t('screens.settings.rows.notBackedUp')
  })

  const themeKey = THEMES.find(th => th.id === prefs.theme)?.key
  const notifyValue =
    push.permission === 'granted'
      ? t('screens.settings.rows.notifyOn')
      : push.permission === 'denied'
        ? t('screens.settings.rows.notifyOff')
        : push.permission === 'undetermined'
          ? t('screens.settings.rows.notifyNotSet')
          : undefined

  // The second column: the chosen sub-screen, or the invitation to choose one.
  // Its title is drawn here rather than by a PageHeader, because a column you
  // never left needs no way back out of it.
  const detail = pane ? (
    <>
      <View style={styles.paneHead}>
        <Text accessibilityRole="header" style={[font(700), styles.paneTitle, { color: palette.foreground }]}>
          {PANES[pane].titleKey ? t(PANES[pane].titleKey) : browserGuideTitle()}
        </Text>
      </View>
      {React.createElement(PANES[pane].Body)}
    </>
  ) : (
    // Nothing chosen yet: the tiles sit in the middle of the column, as the
    // empty states of Activity and Contacts do in theirs. A portrait iPad
    // gives this column 1300pt, and a grid pinned to the top of that reads
    // as a toolbar with a void under it.
    <View style={styles.paneEmpty}>
      <QuickTiles
        backedUp={data.backedUp}
        onBackUp={() => setBackupOpen(true)}
        onCurrency={chooseCurrency}
        onTheme={() => setThemeOpen(true)}
        onExport={() => setExportOpen(true)}
      />
    </View>
  )

  return (
    <View style={[styles.root, { backgroundColor: palette.background, paddingTop: insets.top }]}>
      {/* One column and no divider: the glass either side of it gets the same
          page treatment as Home, so a tablet too narrow for two panes does
          not look like a phone screenshot pasted onto it. With two panes
          there is no glass to dress (src/ui/ColumnEdges.tsx). */}
      {!wide && <ColumnEdges />}
      <SettingsSearch.Provider value={search}>
        {/* The header goes inside the list rather than above both columns: it
          is the list's header, and centring it over the glass would put the
          back button a long way from the thing it goes back from — the same
          mistake the bodies below used to make. Activity and Contacts put
          theirs in the list pane for the same reason. */}
        <Panes wide={wide} detail={detail}>
          <View style={styles.headerPad}>
            <PageHeader
              title={t('common.settings')}
              backRef={backButton}
              action={<ViewInfo about={t('common.settings')} text={t('screens.settings.info')} />}
            />
          </View>
          <ScrollView
            ref={scroller}
            contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}
            showsVerticalScrollIndicator={false}
          >
            {/* the profile: name, then the handle under it */}
            <PressRow
              onPress={openPane('profile')}
              accessibilityRole="button"
              accessibilityLabel={[
                name ?? t('screens.settings.yourWallet'),
                shownHandle && `@${shownHandle}`,
                t('settings.panes.profile')
              ]
                .filter(Boolean)
                .join(', ')}
              outerStyle={styles.bleed}
              style={styles.profile}
            >
              <Avatar
                bg={(prefs.avatarBg as AvatarBg) ?? 'mint'}
                portrait={(prefs.avatarPortrait as Portrait) ?? 'dragon'}
                uri={prefs.avatarUri}
                size={56}
              />
              <View style={styles.flex}>
                <Text numberOfLines={nameLines} style={[font(600), styles.name, { color: palette.foreground }]}>
                  {name ?? prefs.pendingDisplayName ?? t('screens.settings.yourWallet')}
                </Text>
                {shownHandle ? (
                  <Text numberOfLines={nameLines} style={[font(400), styles.small, { color: palette.mutedForeground }]}>
                    @{shownHandle}
                  </Text>
                ) : null}
              </View>
              {/* the rows below carry a 16pt chevron beside a 36pt tile; this row's
              avatar is 56, so its own keeps that proportion rather than the number */}
              <ChevronRight size={24} color={palette.mutedForeground} />
            </PressRow>

            <Section title={t('screens.settings.sections.account')}>
              <SettingsRow
                icon={Tags}
                label={t('settings.panes.handles')}
                value={t('screens.settings.rows.handlesValue', { count: walletCount })}
                onPress={openPane('handles')}
              />
              <SignInsRow onPress={openPane('sign-ins')} />
              <SettingsRow
                icon={Plug}
                label={t('settings.panes.connectedSites')}
                value={t('screens.settings.rows.connectedSitesValue')}
                onPress={openPane('connected-sites')}
              />
            </Section>

            <Section title={t('screens.settings.sections.backups')}>
              <SettingsRow
                icon={History}
                label={t('screens.settings.rows.backups')}
                value={backupsSummary}
                tone={data.backedUp ? undefined : 'warning'}
                onPress={() => setBackupOpen(true)}
              />
              {/* words kept from another wallet: its coins a restore doesn't reach (src/restore/importRoute.ts) */}
              <SettingsRow
                icon={HandCoins}
                label={t('screens.settings.rows.sweep')}
                onPress={() => setOldCoinsOpen(true)}
              />
            </Section>

            <Section title={t('screens.settings.sections.appearance')}>
              {/* three ways, not two: the phone's own setting is the default, and a
              switch could only ever leave it (src/state/prefs.ts `theme`) */}
              <SettingsRow
                icon={THEMES.find(th => th.id === prefs.theme)?.icon ?? SunMoon}
                label={t('screens.settings.rows.darkMode')}
                value={themeKey ? t(themeKey) : undefined}
                onPress={() => setThemeOpen(true)}
              />
              {/* the icon the phone is wearing, round, rather than a drawing of a phone */}
              <SettingsRow
                tile={<Image source={ICON_IMAGES[appIcon]} style={styles.appIcon} accessible={false} />}
                label={t('settings.panes.appIcon')}
                value={APP_ICONS.find(i => i.id === appIcon)?.name}
                onPress={openPane('app-icon')}
              />
              {/* the currency's own mark, as the picker below draws it: its flag, or
              the coin's for BSV (testnet included, where totals stay in BSV) */}
              <SettingsRow
                tile={
                  selectedNetwork !== 'test' && display.currency.flag ? (
                    <Flag country={display.currency.flag} size={36} />
                  ) : (
                    <BsvMark size={36} />
                  )
                }
                label={t('screens.settings.rows.displayCurrency')}
                // testnet coins have no price: totals stay in BSV there
                value={selectedNetwork === 'test' ? t('screens.settings.rows.testnetValue') : display.currency.code}
                onPress={chooseCurrency}
              />
              {/* how bitcoin itself is written, whatever it is converted to above */}
              <SettingsRow
                icon={Coins}
                label={t('screens.settings.rows.denomination')}
                value={denom.sats ? 'Satoshis' : 'BSV'}
                onPress={() => setDenomOpen(true)}
              />
              <SwitchRow
                icon={EyeOff}
                label={t('screens.settings.rows.hideBalances')}
                description={t('screens.settings.rows.hideBalancesHint')}
                value={prefs.privacy}
                onValueChange={v => {
                  setPref('privacy', v)
                  showToast(
                    v ? t('screens.settings.toast.balancesHidden') : t('screens.settings.toast.balancesVisible'),
                    {
                      type: 'info',
                      description: v
                        ? t('screens.settings.toast.balancesHiddenBody')
                        : t('screens.settings.toast.balancesVisibleBody')
                    }
                  )
                }}
              />
              {vaultAvailable && (
                <SwitchRow
                  icon={Vault}
                  label={t('screens.settings.rows.vaultButton')}
                  description={t('screens.settings.rows.vaultButtonHint')}
                  value={prefs.showVault}
                  onValueChange={v => setPref('showVault', v)}
                />
              )}
              <SwitchRow
                icon={Search}
                label={t('settings.searchAtBottom.label')}
                description={t('settings.searchAtBottom.description')}
                value={prefs.searchAtBottom}
                onValueChange={v => setPref('searchAtBottom', v)}
              />
            </Section>

            <Section title={t('screens.settings.sections.notifications')}>
              <SwitchRow
                icon={Bell}
                label={t('screens.settings.rows.paymentAlerts')}
                description={t('screens.settings.rows.paymentAlertsHint')}
                value={prefs.paymentAlerts}
                onValueChange={v => {
                  setPref('paymentAlerts', v)
                  // the alerts are for money arriving (src/notify/PaymentAlerts.tsx)
                  showToast(v ? t('screens.settings.toast.alertsOn') : t('screens.settings.toast.alertsOff'), {
                    type: 'info',
                    description: v
                      ? t('screens.settings.toast.alertsOnBody')
                      : t('screens.settings.toast.alertsOffBody')
                  })
                }}
              />
              <SwitchRow
                icon={Volume2}
                label={t('screens.settings.rows.sounds')}
                description={t('screens.settings.rows.soundsHint')}
                value={prefs.sounds}
                onValueChange={v => setPref('sounds', v)}
              />
              {push.available && (
                <SettingsRow
                  icon={BellRing}
                  label={t('screens.settings.rows.phoneNotifications')}
                  value={notifyValue}
                  onPress={() => (push.permission === 'undetermined' ? void push.request() : push.openSettings())}
                />
              )}
              {directPay.available && directPay.settings && (
                <SwitchRow
                  icon={Radio}
                  label={t('screens.settings.rows.livePayments')}
                  description={t('screens.settings.rows.livePaymentsHint')}
                  value={directPay.settings.receiveEnabled}
                  onValueChange={v => {
                    directPay
                      .saveSettings({ receiveEnabled: v })
                      .then(() =>
                        showToast(v ? t('screens.settings.toast.liveOn') : t('screens.settings.toast.liveOff'), {
                          type: 'info',
                          description: v
                            ? t('screens.settings.toast.liveOnBody')
                            : t('screens.settings.toast.liveOffBody')
                        })
                      )
                      .catch(() => showToast(t('screens.settings.saveFailed'), { type: 'error' }))
                  }}
                />
              )}
            </Section>

            <Section title={t('screens.settings.sections.data')}>
              <SettingsRow
                icon={FileDown}
                label={t('screens.settings.rows.export')}
                value={t('screens.settings.rows.exportValue')}
                onPress={() => setExportOpen(true)}
              />
            </Section>

            <View onLayout={e => setTourRowY(e.nativeEvent.layout.y)}>
              <Section title={t('screens.settings.sections.support')}>
                <SettingsRow
                  icon={CircleHelp}
                  label={t('screens.settings.rows.help')}
                  onPress={() => setHelpOpen(true)}
                />
                <SettingsRow icon={Info} label={t('screens.settings.rows.why')} onPress={() => setAboutOpen(true)} />
                {/* how a page in the phone's browser pays from this wallet; the steps
              are a screen of their own (app/browser.tsx), not a slab of text
              held open in a list of rows */}
                <SettingsRow
                  tile={<BrowserMark size={36} />}
                  label={browserGuideTitle()}
                  onPress={openPane('browser')}
                />
                {/* transition-shadow duration-500: the ring fades in and out */}
                <Animated.View
                  style={[
                    styles.tourRow,
                    lit && { backgroundColor: palette.gold + '1a' },
                    {
                      boxShadow: `0 0 0 2px ${palette.gold}${lit ? '' : '00'}`,
                      transitionProperty: 'boxShadow',
                      transitionDuration: 500,
                      transitionTimingFunction: EASE
                    }
                  ]}
                >
                  <SettingsRow
                    icon={Compass}
                    label={t('screens.settings.rows.tour')}
                    onPress={() => router.dismissTo({ pathname: '/', params: { tour: '1' } })}
                  />
                </Animated.View>
              </Section>

              {/* last: the network, and the developer tools that live nowhere else */}
              {/* keyed on the profile: its ARC, message box and limit are per profile */}
              <AdvancedSection key={activeProfile} />
            </View>

            <Text style={[font(400), styles.version, { color: palette.mutedForeground }]}>
              BSV Wallet {APP_VERSION}
            </Text>
          </ScrollView>
        </Panes>
      </SettingsSearch.Provider>

      <CurrencySheet open={currencyOpen} onOpenChange={setCurrencyOpen} />

      {/* denomination picker: the one amount written both ways, so the choice shows itself */}
      <BottomSheet
        open={denomOpen}
        onOpenChange={setDenomOpen}
        title={t('screens.settings.rows.denomination')}
        description={t('screens.settings.denomination.description')}
      >
        <View style={styles.list}>
          {(
            [
              { id: 'bsv', name: 'BSV', spoken: 'BSV' },
              { id: 'sats', name: 'Satoshis', spoken: 'satoshis' }
            ] as const
          ).map(d => {
            const on = denom.denomination === d.id
            return (
              <Pressable
                key={d.id}
                onPress={() => {
                  setDenomOpen(false)
                  if (!on) {
                    denom.set(d.id)
                    showToast(t('screens.settings.toast.amountsIn', { unit: d.spoken }), { type: 'success' })
                  }
                }}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                accessibilityLabel={d.name}
                style={({ pressed }) => [styles.currency, pressed && { backgroundColor: palette.secondary + '99' }]}
              >
                {d.id === 'bsv' ? <BsvMark size={34} /> : <SatsMark size={34} />}
                <Text style={[font(500), styles.small, styles.flex, { color: palette.foreground }]}>{d.name}</Text>
                <View style={styles.sample}>
                  <Text style={[font(600), styles.small, { color: palette.mutedForeground }]}>
                    {d.id === 'bsv' ? formatBsvAmount(SAMPLE_BSV) : formatSats(satsOf(SAMPLE_BSV))}
                  </Text>
                  {d.id === 'bsv' ? (
                    <BsvMark size={13} ink />
                  ) : (
                    <Text style={[font(400), styles.xs, { color: palette.mutedForeground }]}>sats</Text>
                  )}
                </View>
                {on && <SelectedTick />}
              </Pressable>
            )
          })}
        </View>
      </BottomSheet>

      {/* dark mode: on, off, or whatever the phone is doing */}
      <BottomSheet open={themeOpen} onOpenChange={setThemeOpen} title={t('screens.settings.rows.darkMode')}>
        <View style={styles.list}>
          {THEMES.map(th => {
            const on = prefs.theme === th.id
            const Icon = th.icon
            return (
              <Pressable
                key={th.id}
                onPress={() => {
                  setThemeOpen(false)
                  if (!on) setPref('theme', th.id)
                }}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                accessibilityLabel={t(th.key)}
                // "Dark" also matches the row that opened this sheet, and
                // "Automatic" matches that row's own value: e2e taps the id
                testID={`theme-${th.id}`}
                style={({ pressed }) => [styles.currency, pressed && { backgroundColor: palette.secondary + '99' }]}
              >
                <Icon size={24} color={palette.foreground} />
                <Text style={[font(500), styles.small, styles.flex, { color: palette.foreground }]}>{t(th.key)}</Text>
                {on && <SelectedTick />}
              </Pressable>
            )
          })}
        </View>
      </BottomSheet>

      <BackupSheet open={backupOpen} onOpenChange={setBackupOpen} />
      <ImportWalletSheet oldCoins open={oldCoinsOpen} onOpenChange={setOldCoinsOpen} onDone={() => {}} />
      <AboutSheet open={aboutOpen} onOpenChange={setAboutOpen} />
      <HelpSheet open={helpOpen} onOpenChange={setHelpOpen} />
      <ExportSheet open={exportOpen} onOpenChange={setExportOpen} />
    </View>
  )
}

const styles = StyleSheet.create({
  // the app icon as the home screen wears it, cut round to the tile's size
  appIcon: { width: 36, height: 36, borderRadius: 18 },
  root: { flex: 1 },
  // the other pages' px-4 around their header
  headerPad: { paddingHorizontal: 16 },
  content: { ...column, paddingHorizontal: 16, gap: 16, paddingTop: 8 },
  // two columns, on a window with room; never reached on a phone, which
  // cannot be 840pt wide and cannot rotate to try
  panes: { flex: 1, flexDirection: 'row' },
  // the second column before a row is tapped: its contents sit in the middle
  paneEmpty: { flex: 1, justifyContent: 'center' },
  detailPane: { flex: 1, minWidth: 0, borderLeftWidth: StyleSheet.hairlineWidth },
  // PageHeader puts its title in a 36pt row inside 12pt of padding, so its
  // centre line is 30 from the top of the bar. This one has no buttons to
  // make room for, so it pads to the same 30 and to the same 60 overall —
  // the pane's first line then starts level with the list's.
  paneHead: { ...column, paddingHorizontal: 16, paddingTop: 16, paddingBottom: 16 },
  paneTitle: { fontSize: 20, lineHeight: 28, letterSpacing: -0.5 },
  bleed: { marginHorizontal: -8 },
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: radii.xl
  },
  flex: { flex: 1, minWidth: 0 },
  name: { fontSize: 16, lineHeight: 24 },
  small: { fontSize: 14, lineHeight: 20 },
  xs: { fontSize: 12, lineHeight: 16 },
  forget: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 999
  },
  tourRow: { borderRadius: radii.xl },
  version: { fontSize: 12, lineHeight: 16, textAlign: 'center', paddingBottom: 8 },
  list: { gap: 6 },
  currency: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: radii['2xl'],
    paddingHorizontal: 12,
    paddingVertical: 10
  },
  // the worked example on a denomination row: figure and its unit, kept together
  sample: { flexDirection: 'row', alignItems: 'center', gap: 4 }
})

/** Websites signed in to with this wallet (app/sign-in.tsx), counted live. */
const SignInsRow = observer(function SignInsRow({ onPress }: { onPress: () => void }) {
  const t = useAppT()
  const n = connectionStore.connections.length
  return (
    <SettingsRow
      icon={Globe}
      label={t('settings.panes.signIns')}
      value={n ? t('screens.settings.signIns.count', { count: n }) : t('screens.settings.signIns.none')}
      onPress={onPress}
    />
  )
})

/** Which section each searchable row is in (Activity's search lands on it). */
