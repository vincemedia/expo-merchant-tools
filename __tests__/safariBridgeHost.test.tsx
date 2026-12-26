// The host's Safari bridge wiring (src/safariBridge/SafariBridge.tsx). The kit has its own tests; this pins
// what the host adds: that Delete Wallet reaches the kit's reset hook
// once, with the host calling no reset of its own.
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
const mockWallet = { getPublicKey: jest.fn(async () => ({ publicKey: '02' + 'ab'.repeat(32) })) }
jest.mock('@bsv/expo-wallet-toolbox', () => ({
  useWallet: () => ({ managers: { permissionsManager: mockWallet }, adminOriginator: 'admin.test' })
}))
// the kit's host reads the display currency and the sheet queue; the real modules pull in the whole app
jest.mock('@bsv/expo-wallet-toolbox/core/context/WalletContext', () => ({
  WalletContext: require('react').createContext({})
}))
jest.mock('@bsv/expo-wallet-toolbox/core/context/ExchangeRateContext', () => ({
  ExchangeRateContext: require('react').createContext({})
}))
jest.mock('@bsv/expo-wallet-toolbox/ui/components/ui/PermissionSheet', () => ({ usePermissionSheetBusy: () => false }))

import fs from 'fs'
import path from 'path'
import React from 'react'
import { act, create, type ReactTestRenderer } from 'react-test-renderer'
import { runSessionTeardown } from '@bsv/expo-wallet-toolbox/core/context/sessionTeardown'
import {
  attachBridgeHost,
  initBridgeRuntime,
  resetBridgeRuntimeForTests
} from '@bsv/expo-wallet-toolbox/core/bridge/runtime'
import { createFakeNative } from '@bsv/expo-safari-wallet-bridge/src/testing/fakeNative'
import { SafariBridge } from '../src/safariBridge/SafariBridge'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

const tick = () => new Promise(r => setTimeout(r, 0))
const settle = async (n = 8) => {
  for (let i = 0; i < n; i++) await act(async () => void (await tick()))
}

let tree: ReactTestRenderer | undefined
let detach: (() => void) | undefined

beforeEach(async () => {
  resetBridgeRuntimeForTests()
  await initBridgeRuntime()
  detach = attachBridgeHost({ withdrawPrompts: () => undefined })
})
afterEach(async () => {
  if (tree) await act(async () => tree!.unmount())
  tree = undefined
  detach?.()
})

describe('SafariBridge (host wiring)', () => {
  test('Delete Wallet reaches the reset hook once', async () => {
    const native = createFakeNative({ scheme: 'org.bsvblockchain.wallet' })
    const reset = jest.spyOn(native, 'reset')
    act(() => {
      tree = create(<SafariBridge native={native} />)
    })
    await settle()
    expect(reset).not.toHaveBeenCalled()
    // Forget wallet (Settings) and sign-out both run the core's logout, which fires this teardown
    await act(async () => runSessionTeardown('logout'))
    await settle()
    expect(reset).toHaveBeenCalledTimes(1)
  })

  test('the host calls no reset of its own: Forget wallet goes through logout only', () => {
    const root = path.resolve(__dirname, '..')
    const forget = fs.readFileSync(path.join(root, 'src/settings/ForgetWalletSheet.tsx'), 'utf8')
    expect(forget).toMatch(/await logout\(\)/)
    const walk = (dir: string): string[] =>
      fs
        .readdirSync(dir, { withFileTypes: true })
        .flatMap(e => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]))
    for (const file of [...walk(path.join(root, 'src')), ...walk(path.join(root, 'app'))].filter(f =>
      /\.tsx?$/.test(f)
    )) {
      expect(fs.readFileSync(file, 'utf8')).not.toMatch(/resetSafariBridge|\.reset\(\)/)
    }
  })

  test('renders nothing without the native module', () => {
    jest.isolateModules(() => {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { Platform } = require('react-native')
      const was = Platform.OS
      Platform.OS = 'android'
      try {
        act(() => {
          tree = create(<SafariBridge />)
        })
        expect(tree!.toJSON()).toBeNull()
      } finally {
        Platform.OS = was
      }
    })
  })
})
