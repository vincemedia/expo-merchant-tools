// Polyfill AbortSignal.timeout for Hermes.
if (typeof AbortSignal !== 'undefined' && !AbortSignal.timeout) {
  AbortSignal.timeout = (ms: number) => {
    const controller = new AbortController()
    setTimeout(() => controller.abort(new Error('TimeoutError')), ms)
    return controller.signal
  }
}

import React, { useEffect, useRef } from 'react'
import { Appearance, LogBox, View, useColorScheme } from 'react-native'
import { usePathname, type ScreenProps } from 'expo-router'
// The JavaScript stack, for transitions with a curve of their own
// (src/ui/screenTransition.ts); the native stack's are the platform's.
import { Stack, type StackNavigationOptions } from 'expo-router/js-stack'
import * as SplashScreen from 'expo-splash-screen'
import { hideSplash } from '../src/ui/splash'
import { StatusBar } from 'expo-status-bar'
import Constants from 'expo-constants'
import * as SystemUI from 'expo-system-ui'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import {
  UserContextProvider,
  type NativeHandlers,
  WalletContextProvider,
  useWallet,
  ExchangeRateContextProvider,
  LocalStorageProvider,
  VaultProvider,
  LanguageProvider,
  WalletConnectionProvider,
  DirectPayProvider,
  BrowserBridgeProvider,
  configureToolbox,
  loadUserAvatarIcon
} from '@bsv/expo-wallet-toolbox'
import { PermissionSheet, AlertHost, ToastHost, ErrorBoundary, VaultCeremonySheet } from '@bsv/expo-wallet-toolbox/ui'
// Host adapter shared with the existing app: it wraps React Native Firebase and
// holds no state, so reusing it shares code, not storage.
import { firebasePushAdapter } from '../src/push/firebasePushAdapter'
import { withAppRouting } from '../src/notify/pushRouting'
import { devPushAdapter } from '../src/notify/devPushAdapter'
import packageJson from '../package.json'
import { usePalette } from '../src/theme'
// The core's own screens and overlays, in this app's colours (src/theme/CoreTheme.tsx)
import { BrandCoreTheme } from '../src/theme/CoreTheme'
import { HardwareKeyArt } from '../src/vault/HardwareKeyArt'
import { TourVideoHost } from '../src/tour/TourVideo'
import { FeedbackHost } from '../src/feedback/FeedbackHost'
// the prototype's sonner toasts, Undo and money toasts in one stack; the
// core's ToastHost stays for the core's own screens
import { ToastHost as AppToastHost, showToast } from '../src/ui/Toast'
import { OfflineBar } from '../src/ui/OfflineBar'
import { usePrefs } from '../src/state/prefs'
import { useReducedMotion } from '../src/ui/motion'
import { fadeCard, fadeSpec, reducedSpec, screenCard, screenSpec } from '../src/ui/screenTransition'
import { cardFor } from '../src/ui/pageCard'
import { ColumnGlass } from '../src/ui/ColumnEdges'
import { COLUMN_MAX } from '../src/ui/layout'
import { WalletLooksSync } from '../src/state/walletLooks'
import { TapHost } from '../src/ui/TapHint'
import { BlurTargetView } from 'expo-blur'
import { appBlurTarget } from '../src/ui/blurTarget'
import { RequestsBridge } from '../src/requests/useRequests'
import { PaymentAlertsBridge, walletToast } from '../src/notify/PaymentAlerts'
import { livePeerConnection } from '../src/pay/livePay'
import { e2eLiveTestnet, e2eRailsAllowed, isE2E } from '../src/e2e/flags'
import { SafariBridge } from '../src/safariBridge/SafariBridge'
import { AndroidBridgeHost, AndroidBridgeSheetGate } from '@bsv/expo-android-wallet-bridge'

const APP_NAME = 'BSV Wallet'

// The JavaScript stack's own Screen type leaves off expo-router's router props,
// though the router reads them from any <Screen> alike (expo-router's
// useScreens): this says so, and types the stack's options while it's at it.
const StackScreen = Stack.Screen as (props: ScreenProps<StackNavigationOptions>) => null

/**
 * The screens that arrive as a page rather than as a window: every route
 * whose body keeps to the reading column, so giving its card the same
 * ceiling frames it rather than clipping it (src/ui/pageCard.ts). The list
 * is the one `__tests__/layout.test.tsx` already holds every screen to,
 * minus the three that are two columns when they have the room — those set
 * their own, because whether they are one column or two depends on what
 * they have to show (src/ui/pageCard.ts: usePageCard).
 *
 * A route left off this list keeps the whole window, which is what the
 * camera, onboarding and the screens whose bodies still span the glass
 * want. Nothing here changes a phone: a ceiling is inert below its width.
 */
const COLUMN_SCREENS = [
  'activity/[id]',
  'app-icon',
  'browser',
  'coins/[id]',
  'connected-sites',
  'contacts/[key]',
  'contacts/add',
  'dev-push',
  'handles',
  'logs',
  'profile',
  'receive',
  'requests/[id]',
  'send',
  'sign-ins',
  'vault/index',
  'vault/keys',
  'vault/restore',
  'vault/pq',
  'vault/pq-keys',
  'vault/pq-restore'
] as const

// Development builds only: a rate refresh that fails is handled by the core
// (it keeps the last rate) but logged as an error, and LogBox's banner would
// sit over the screen's bottom buttons
LogBox.ignoreLogs(['Error refreshing exchange rate'])

void loadUserAvatarIcon()

// The native splash stays (iOS: Home's top; Android: the plain ground) until
// the first screen has drawn under it, then goes: no blank flash between them.
void SplashScreen.preventAutoHideAsync().catch(() => {})

/**
 * Toolbox runtime configuration, installed before anything builds a wallet.
 *
 * Same contract as the existing app's app/_layout.tsx: the EXPO_PUBLIC_* reads
 * live in host source because Expo only inlines them there. Values per build
 * profile are in this app's own eas.json.
 *
 * vaultEnabled: on in this app's development and preview profiles only, never
 * in production (decision of 2026-10-09; the demo is no authority to enable a
 * gated capability).
 *
 * vaultPqcEnabled: the Post-quantum Vault. On in development, preview and production from
 * toolbox 2.1.0. Off in e2e, where the toolbox refuses it (__tests__/vaultPqcRelease.test.ts).
 *
 * directPay: live payments, straight from wallet to wallet over WebRTC
 * (@bsv/webrtpay), with the message box as the fallback. On unless a profile
 * sets EXPO_PUBLIC_DIRECT_PAY_ENABLED=false, and only where this build has
 * WebRTC (src/pay/livePay.ts). The relay and STUN servers are the core's.
 *
 * push: needs both the profile flag and this app's own Firebase registration
 * (app.config.js extra.pushConfigured). Without the registration there is no
 * default Firebase app, so the adapter must not be wired in.
 */
const pushConfigured = Constants.expoConfig?.extra?.pushConfigured === true
const livePeer = process.env.EXPO_PUBLIC_DIRECT_PAY_ENABLED === 'false' ? undefined : livePeerConnection()

configureToolbox({
  backupUrl: process.env.EXPO_PUBLIC_BACKUP_URL ?? null,
  vaultEnabled: process.env.EXPO_PUBLIC_VAULT_ENABLED === 'true',
  vaultPqcEnabled: process.env.EXPO_PUBLIC_VAULT_PQC_ENABLED === 'true',
  // Development builds accept http://localhost origins from the Safari bridge (the kit's demo page). The
  // toolbox also requires __DEV__, so a release build never does.
  browserBridge: { allowLocalhostHttp: __DEV__ },
  mandala: {
    main: {
      overlayUrl: process.env.EXPO_PUBLIC_MANDALA_OVERLAY_URL ?? '',
      overlayIdentityKey: process.env.EXPO_PUBLIC_MANDALA_OVERLAY_IDENTITY_KEY ?? '',
      messageBoxUrl:
        process.env.EXPO_PUBLIC_MANDALA_MESSAGEBOX_URL ??
        process.env.EXPO_PUBLIC_DEFAULT_MESSAGEBOX_URL ??
        'https://messagebox.bsvblockchain.tech'
    },
    test: {
      overlayUrl: process.env.EXPO_PUBLIC_TEST_MANDALA_OVERLAY_URL ?? '',
      overlayIdentityKey: process.env.EXPO_PUBLIC_TEST_MANDALA_OVERLAY_IDENTITY_KEY ?? '',
      messageBoxUrl:
        process.env.EXPO_PUBLIC_TEST_MANDALA_MESSAGEBOX_URL ??
        process.env.EXPO_PUBLIC_DEFAULT_MESSAGEBOX_URL ??
        'https://messagebox.bsvblockchain.tech'
    }
  },
  handleRegistry: {
    main: {
      domain: process.env.EXPO_PUBLIC_HANDLE_REGISTRY_DOMAIN ?? '',
      url: process.env.EXPO_PUBLIC_HANDLE_REGISTRY_URL ?? ''
    },
    test: {
      domain: process.env.EXPO_PUBLIC_TEST_HANDLE_REGISTRY_DOMAIN ?? '',
      url: process.env.EXPO_PUBLIC_TEST_HANDLE_REGISTRY_URL ?? ''
    }
  },
  services: {
    main: {
      arcUrl: process.env.EXPO_PUBLIC_ARC_URL,
      arcApiKey: process.env.EXPO_PUBLIC_ARC_API_KEY,
      chaintracksUrl: process.env.EXPO_PUBLIC_CHAINTRACKS_URL,
      whatsOnChainApiKey: process.env.EXPO_PUBLIC_WOC_API_KEY
    },
    test: {
      arcUrl: process.env.EXPO_PUBLIC_TEST_ARC_URL,
      arcApiKey: process.env.EXPO_PUBLIC_TEST_ARC_API_KEY,
      chaintracksUrl: process.env.EXPO_PUBLIC_TEST_CHAINTRACKS_URL,
      whatsOnChainApiKey: process.env.EXPO_PUBLIC_TEST_WOC_API_KEY
    },
    teratest: {
      arcUrl: process.env.EXPO_PUBLIC_TERATEST_ARC_URL,
      arcApiKey: process.env.EXPO_PUBLIC_TERATEST_ARC_API_KEY,
      chaintracksUrl: process.env.EXPO_PUBLIC_TERATEST_CHAINTRACKS_URL,
      whatsOnChainApiKey: process.env.EXPO_PUBLIC_TERATEST_WOC_API_KEY
    }
  },
  // decision 7: handles from 1 character (the registry must accept them too)
  handleMinLength: 1,
  directPay: { enabled: !!livePeer, RTCPeerConnection: livePeer },
  // Firebase when this build has it (push/ in docs/backend-integration.md), with
  // the app's own routing for request pushes; in development, the simulator
  // (EXPO_PUBLIC_PUSH_SIMULATE=true) plays pushes into the same routing
  // E2E builds play pushes locally. Every other build keeps the previous
  // order: Firebase when this binary has it, otherwise the dev simulator.
  push:
    isE2E && process.env.EXPO_PUBLIC_PUSH_SIMULATE === 'true'
      ? withAppRouting(devPushAdapter)
      : process.env.EXPO_PUBLIC_PUSH_ENABLED === 'true' && pushConfigured
        ? withAppRouting(firebasePushAdapter)
        : __DEV__ && process.env.EXPO_PUBLIC_PUSH_SIMULATE === 'true'
          ? withAppRouting(devPushAdapter)
          : undefined
})

const nativeHandlers: NativeHandlers = {
  isFocused: async () => false,
  onFocusRequested: async () => {},
  onFocusRelinquished: async () => {}
}

/**
 * A stored profile that is still on mainnet (an e2e build installed over an
 * existing wallet) is moved to testnet once, after it has opened. A fresh
 * install is already on testnet. One attempt: a failure stays failed closed
 * in useSendPayment rather than flapping between networks.
 */
function E2ENetworkLock() {
  const { selectedNetwork, switchNetwork, walletBuilt } = useWallet()
  const tried = useRef(false)
  useEffect(() => {
    if (!isE2E || !walletBuilt || selectedNetwork === 'test' || tried.current) return
    // the live suite may sit on teratestnet, where the faucet has coins
    if (e2eRailsAllowed({ live: e2eLiveTestnet, network: selectedNetwork })) return
    tried.current = true
    void switchNetwork('test').catch(() => {
      tried.current = false
    })
  }, [selectedNetwork, switchNetwork, walletBuilt])
  return null
}

// Background local-payment results surface as a toast from any screen.
function LocalPayNotificationBridge() {
  const { localPayNotification, clearLocalPayNotification } = useWallet()

  useEffect(() => {
    if (!localPayNotification) return
    showToast(localPayNotification.message, { type: localPayNotification.type })
    clearLocalPayNotification()
  }, [localPayNotification, clearLocalPayNotification])

  return null
}

// Settings → Dark mode: the phone's own setting until it's switched there
function ThemeFromPrefs() {
  const { theme, loaded } = usePrefs()
  useEffect(() => {
    if (loaded) Appearance.setColorScheme(theme === 'system' ? 'unspecified' : theme)
  }, [theme, loaded])
  return null
}

export default function RootLayout() {
  // The prototype's page background: warm paper in light mode, near-black in dark.
  const backgroundColor = usePalette().background
  const isDark = useColorScheme() === 'dark'
  // "Reduce motion" takes the travel out of screen changes, leaving a plain fade
  const reducedMotion = useReducedMotion()
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(backgroundColor).catch(() => {})
  }, [backgroundColor])
  // The native splash stays until prefs are read, and then goes once the first
  // thing is drawn: Home in its own time (app/index.tsx), anything else that
  // opened first (a link, Welcome) at once; and, in case nothing ever says so,
  // everything after a few seconds.
  const { loaded } = usePrefs()
  const path = usePathname()
  useEffect(() => {
    if (!loaded || path === '/') return
    const t = setTimeout(hideSplash, 150)
    return () => clearTimeout(t)
  }, [loaded, path])
  useEffect(() => {
    const t = setTimeout(hideSplash, 4000)
    return () => clearTimeout(t)
  }, [])

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ErrorBoundary>
        <LanguageProvider>
          <LocalStorageProvider>
            <UserContextProvider nativeHandlers={nativeHandlers} appVersion={packageJson.version} appName={APP_NAME}>
              <ExchangeRateContextProvider>
                {/* "Payment received" becomes the money toast (src/notify/PaymentAlerts) */}
                <WalletContextProvider onToast={walletToast}>
                  {/* live payments, in and out; "Payment received" is the same money toast */}
                  <DirectPayProvider onToast={walletToast}>
                    <BrandCoreTheme>
                      <WalletConnectionProvider walletName={APP_NAME}>
                        <VaultProvider onToast={showToast}>
                          {/* a page in Safari asking this wallet (BRC-185): the core publishes the open wallet to the bridge */}
                          <BrowserBridgeProvider>
                            {/* what a sheet's frosted overlay blurs on Android (src/ui/blurTarget) */}
                            <BlurTargetView ref={appBlurTarget} collapsable={false} style={{ flex: 1, backgroundColor }}>
                              {/* Dark icons on paper, light icons on the dark canvas. */}
                              <StatusBar style={isDark ? 'light' : 'dark'} />
                              {/* while the Android bridge's overlay window owns the sheet this renders nothing, so only one PermissionSheet exists across the two React roots */}
                              <AndroidBridgeSheetGate>
                                <PermissionSheet />
                              </AndroidBridgeSheetGate>
                              {/* the Safari extension's requests, answered through the permission sheet; iOS only */}
                              <SafariBridge />
                              {/* a page in Android Chrome asking this wallet (BRC-185): renders nothing off Android or before setup. Inside the theme, wallet, exchange-rate and user providers: it publishes them to the overlay sheet's React root */}
                              <AndroidBridgeHost />
                              <VaultCeremonySheet keyArt={HardwareKeyArt} />
                              <LocalPayNotificationBridge />
                              <PaymentAlertsBridge />
                              <E2ENetworkLock />
                              <ThemeFromPrefs />
                              <WalletLooksSync />
                              <RequestsBridge />
                              <AlertHost />
                              {/* the desk the column's card lies on: behind the stack, because
                                  a card capped to COLUMN_MAX cannot reach its own margins */}
                              <ColumnGlass />
                              {/* Orientation is the app's own (app.config.js: phones portrait,
                                  an iPad any way round); the stack no longer overrides it. */}
                              <Stack
                                screenOptions={{
                                  headerShown: false,
                                  cardStyle: { backgroundColor },
                                  // the shade the leaving screen goes under
                                  cardOverlayEnabled: true,
                                  cardStyleInterpolator: reducedMotion ? fadeCard : screenCard,
                                  transitionSpec: reducedMotion ? reducedSpec : screenSpec
                                }}
                              >
                                <StackScreen name="index" dangerouslySingular options={{ cardStyle: cardFor(backgroundColor, COLUMN_MAX) }} />
                                <StackScreen name="welcome" options={{ cardStyleInterpolator: fadeCard, transitionSpec: fadeSpec }} />
                                {/* Scan & pay is the camera, full screen: it fades up over Pay rather than coming in beside it */}
                                <StackScreen name="pay" options={{ cardStyleInterpolator: fadeCard, transitionSpec: fadeSpec }} />
                                {COLUMN_SCREENS.map(name => (
                                  <StackScreen key={name} name={name} options={{ cardStyle: cardFor(backgroundColor, COLUMN_MAX) }} />
                                ))}
                              </Stack>
                              <TourVideoHost />
                              {/* "Enjoying BSV Wallet?" and notes to the team */}
                              <FeedbackHost />
                              {/* says so for as long as there is no connection */}
                              <OfflineBar />
                              <AppToastHost />
                              <ToastHost />
                              <TapHost />
                            </BlurTargetView>
                          </BrowserBridgeProvider>
                        </VaultProvider>
                      </WalletConnectionProvider>
                    </BrandCoreTheme>
                  </DirectPayProvider>
                </WalletContextProvider>
              </ExchangeRateContextProvider>
            </UserContextProvider>
          </LocalStorageProvider>
        </LanguageProvider>
      </ErrorBoundary>
    </GestureHandlerRootView>
  )
}

