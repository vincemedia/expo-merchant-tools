// The host's Android bridge wiring (index.js, app/_layout.tsx). The kit has its own tests; this pins what the host
// adds: the registration runs before the wallet is built, the host component sits beside the permission sheet,
// and Delete Wallet reaches the kit's reset hook once, with the host calling no reset of its own.
// the bridge runtime keeps a little state in the secure store and async storage
jest.mock('expo-secure-store', () => {
  const store = new Map<string, string>()
  return {
    getItemAsync: async (k: string) => store.get(k) ?? null,
    setItemAsync: async (k: string, v: string) => void store.set(k, v),
    deleteItemAsync: async (k: string) => void store.delete(k),
    AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY: 1,
    WHEN_UNLOCKED_THIS_DEVICE_ONLY: 2
  }
})
// the real WalletContext closure (the relay publishes it) pulls in native modules jest does not transform
jest.mock('expo-local-authentication', () => ({}))
jest.mock('@bsv/expo-android-wallet-bridge/src/native', () => ({
  getBsvAndroidBridge: () => (globalThis as any).__fakeAndroidNative
}))

import fs from 'fs'
import React from 'react'
import { act, create, type ReactTestRenderer } from 'react-test-renderer'
import path from 'path'
import { Platform } from 'react-native'
import { runSessionTeardown } from '@bsv/expo-wallet-toolbox/core/context/sessionTeardown'
import { resetBridgeRuntimeForTests } from '@bsv/expo-wallet-toolbox/core/bridge/runtime'
import { AndroidBridgeHost, getAndroidBridge, setupAndroidBridge } from '@bsv/expo-android-wallet-bridge'
import { __resetAndroidBridgeForTests } from '@bsv/expo-android-wallet-bridge/src/setup'
import { createFakeNative } from '@bsv/expo-android-wallet-bridge/src/testing/fakeNative'
import { ContextRelaySubscriber, resetContextRelay } from '@bsv/expo-wallet-toolbox/ui/bridgeSheet/ContextRelay'
import { RELAYED_CONTEXTS } from '@bsv/expo-wallet-toolbox/ui/bridgeSheet/relayedContexts'

jest.mock('react-i18next', () => ({
  ...jest.requireActual('react-i18next'),
  useTranslation: () => ({ t: (key: string) => key })
}))
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

const root = path.resolve(__dirname, '..')
const read = (f: string) => fs.readFileSync(path.join(root, f), 'utf8')
const originalOS = Platform.OS
const setOS = (os: string) => Object.defineProperty(Platform, 'OS', { value: os, configurable: true })

afterEach(() => {
  getAndroidBridge()?.dispose()
  __resetAndroidBridgeForTests()
  setOS(originalOS)
  delete (globalThis as any).__fakeAndroidNative
  resetBridgeRuntimeForTests()
  resetContextRelay()
})

describe('Android bridge (host wiring)', () => {
  test('the Android registration runs before the wallet build', () => {
    const entry = read('index.js')
    const at = (needle: string) => {
      const i = entry.indexOf(needle)
      expect(i).toBeGreaterThan(-1)
      return i
    }
    const crypto = at('globalThis.__bsvNativeCrypto = QuickCrypto')
    const setup = at('setupAndroidBridge(')
    const prewarm = at('prewarmStartup()')
    const router = at("require('expo-router/entry')")
    expect(crypto).toBeLessThan(setup)
    expect(setup).toBeLessThan(router)
    // the wallet build is kicked off by the prewarm; the transport must be registered first (kit spec 6.13 step 3)
    expect(setup).toBeLessThan(prewarm)
    // Android only, and the app's own name and vendor
    expect(entry).toMatch(/Platform\.OS === 'android'/)
    expect(entry).toMatch(/appName: 'BSV Wallet'/)
    expect(entry).toMatch(/vendor: 'org\.bsvblockchain\.wallet'/)
    expect(entry).toMatch(/allowLocalhostHttp: __DEV__/)
  })

  test('<AndroidBridgeHost /> is mounted inside BrowserBridgeProvider beside PermissionSheet', () => {
    const layout = read('app/_layout.tsx')
    const open = layout.indexOf('<BrowserBridgeProvider>')
    const close = layout.indexOf('</BrowserBridgeProvider>')
    const host = layout.indexOf('<AndroidBridgeHost />')
    const sheet = layout.indexOf('<PermissionSheet />')
    expect(open).toBeGreaterThan(-1)
    expect(host).toBeGreaterThan(open)
    expect(host).toBeLessThan(close)
    expect(Math.abs(host - sheet)).toBeLessThan(600)
    expect(layout).toMatch(/from '@bsv\/expo-android-wallet-bridge'/)
  })

  test('the main tree wraps PermissionSheet in AndroidBridgeSheetGate', () => {
    const layout = read('app/_layout.tsx')
    expect(layout).toMatch(/import \{[^}]*\bAndroidBridgeSheetGate\b[^}]*\} from '@bsv\/expo-android-wallet-bridge'/)
    const open = layout.indexOf('<AndroidBridgeSheetGate>')
    const sheet = layout.indexOf('<PermissionSheet />')
    const close = layout.indexOf('</AndroidBridgeSheetGate>')
    expect(open).toBeGreaterThan(-1)
    expect(sheet).toBeGreaterThan(open)
    expect(close).toBeGreaterThan(sheet)
    // the gate wraps that one element and nothing else (no second PermissionSheet outside it)
    expect(layout.slice(open, close)).not.toMatch(/<(?!\/?AndroidBridgeSheetGate|PermissionSheet)[A-Z]/)
    expect(layout.match(/<PermissionSheet\b/g)).toHaveLength(1)
  })

  test('<AndroidBridgeHost /> sits inside all four relayed providers', () => {
    const layout = read('app/_layout.tsx')
    // ThemeContext comes from BrandCoreTheme (the app's palette on the core's ThemeContext)
    const providers = {
      ThemeContext: 'BrandCoreTheme',
      WalletContext: 'WalletContextProvider',
      ExchangeRateContext: 'ExchangeRateContextProvider',
      UserContext: 'UserContextProvider'
    } as const
    const host = layout.indexOf('<AndroidBridgeHost />')
    expect(host).toBeGreaterThan(-1)
    const opens: Array<{ name: string; at: number }> = []
    for (const [name, tag] of Object.entries(providers)) {
      const o = layout.indexOf(`<${tag}`)
      const c = layout.indexOf(`</${tag}>`)
      expect(o).toBeGreaterThan(-1)
      expect(o).toBeLessThan(host)
      expect(c).toBeGreaterThan(host)
      opens.push({ name, at: o })
    }
    // render the host inside sentinel providers nested in the layout's own order: the published values are the
    // sentinels, not the contexts' defaults
    const order = opens.sort((a, b) => a.at - b.at).map(o => o.name)
    const sentinel = (name: string) => ({ sentinel: name })
    const seen: Record<string, unknown> = {}
    const Probe = () => {
      for (const e of RELAYED_CONTEXTS) seen[e.name] = React.useContext(e.context)
      return null
    }
    const host_ = <AndroidBridgeHost />
    const main = order.reduceRight<React.ReactElement>((inner, name) => {
      const ctx = RELAYED_CONTEXTS.find(e => e.name === name)!.context
      return <ctx.Provider value={sentinel(name)}>{inner}</ctx.Provider>
    }, host_)
    let tree: ReactTestRenderer | undefined
    let second: ReactTestRenderer | undefined
    act(() => {
      tree = create(main)
    })
    act(() => {
      second = create(
        <ContextRelaySubscriber>
          <Probe />
        </ContextRelaySubscriber>
      )
    })
    for (const e of RELAYED_CONTEXTS) expect(seen[e.name]).toEqual(sentinel(e.name))
    act(() => {
      second!.unmount()
      tree!.unmount()
    })
  })

  test('renders nothing when no bridge was set up (iOS, or a build without the module)', () => {
    expect(getAndroidBridge()).toBeUndefined()
    let tree: ReactTestRenderer | undefined
    act(() => {
      tree = create(<AndroidBridgeHost />)
    })
    expect(tree!.toJSON()).toBeNull()
    act(() => tree!.unmount())
  })

  test('Delete Wallet reaches resetAndroidBridge once', async () => {
    setOS('android')
    ;(globalThis as any).__fakeAndroidNative = createFakeNative()
    setupAndroidBridge({ appName: 'BSV Wallet', vendor: 'org.bsvblockchain.wallet' })
    const reset = jest.spyOn(getAndroidBridge()!, 'reset')
    expect(reset).not.toHaveBeenCalled()
    // Forget wallet (Settings) and sign-out both run the core's logout, which fires this teardown
    runSessionTeardown('logout')
    await new Promise(r => setTimeout(r, 0))
    expect(reset).toHaveBeenCalledTimes(1)
  })

  test('the host calls no reset of its own: Forget wallet goes through logout only', () => {
    const walk = (dir: string): string[] =>
      fs
        .readdirSync(dir, { withFileTypes: true })
        .flatMap(e => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]))
    for (const file of [...walk(path.join(root, 'src')), ...walk(path.join(root, 'app'))].filter(f =>
      /\.tsx?$/.test(f)
    )) {
      expect(fs.readFileSync(file, 'utf8')).not.toMatch(/resetAndroidBridge/)
    }
  })

  test('the jest allow-list transforms the kit', () => {
    expect(JSON.parse(read('package.json')).jest.transformIgnorePatterns[0]).toContain(
      '@bsv/expo-android-wallet-bridge'
    )
  })
})
