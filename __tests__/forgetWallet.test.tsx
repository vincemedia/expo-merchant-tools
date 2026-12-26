import fs from 'fs'
import path from 'path'
import { renderHook, waitFor } from '@testing-library/react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import {
  FORGET_PENDING_KEY,
  clearForgetPending,
  isForgetPending,
  markForgetPending,
  relaunchForTests,
  useFinishForget,
} from '../src/settings/forgetWallet'
import { getPrefs, setPref } from '../src/state/prefs'
import type { WalletPresence } from '../src/state/useWalletPresence'

const root = path.join(__dirname, '..')

beforeEach(async () => {
  await AsyncStorage.clear()
  setPref('onboarded', true)
  setPref('phraseBackedUp', true)
})

describe('the forget marker', () => {
  test('is on disk once marked, and gone once cleared', async () => {
    expect(await isForgetPending()).toBe(false)
    await markForgetPending('id-A')
    expect(JSON.parse((await AsyncStorage.getItem(FORGET_PENDING_KEY)) ?? '')).toEqual({ identityKey: 'id-A' })
    expect(await isForgetPending()).toBe(true)
    await clearForgetPending()
    expect(await isForgetPending()).toBe(false)
  })
})

describe('a launch after a forget that was cut short', () => {
  const run = (presence: WalletPresence, logout: jest.Mock, onFailed = jest.fn(), identity = 'id-A') => {
    // the hook reads the marker once, when the module loads: read it as this launch would
    relaunchForTests()
    return renderHook(({ p }: { p: WalletPresence }) => useFinishForget(p, identity, logout, onFailed), {
      initialProps: { p: presence }
    })
  }

  test('no marker: nothing happens, and the wallet is drawn', async () => {
    const logout = jest.fn(async () => true)
    const { result } = run('ready', logout)
    await waitFor(() => expect(result.current).toBe(false))
    expect(logout).not.toHaveBeenCalled()
  })

  test('waits for the wallet to settle, then finishes the forget', async () => {
    await markForgetPending('id-A')
    const logout = jest.fn(async () => true)
    const { result, rerender } = run('loading', logout)
    // the marker is read, but a build may still be in flight: hold
    await new Promise(r => setTimeout(r, 20))
    expect(logout).not.toHaveBeenCalled()
    expect(result.current).toBe(true)

    rerender({ p: 'ready' })
    await waitFor(() => expect(result.current).toBe(false))
    expect(logout).toHaveBeenCalledTimes(1)
    expect(getPrefs().onboarded).toBe(false)
    expect(getPrefs().phraseBackedUp).toBe(false)
    expect(await isForgetPending()).toBe(false)
  })

  test('one attempt in all: the marker is gone before logout runs, so a second crash cannot loop', async () => {
    await markForgetPending('id-A')
    let pendingDuringLogout: boolean | undefined
    const logout = jest.fn(async () => {
      pendingDuringLogout = await isForgetPending()
      return true
    })
    const { result } = run('ready', logout)
    await waitFor(() => expect(result.current).toBe(false))
    expect(pendingDuringLogout).toBe(false)
  })

  test('a marker for another wallet leaves this one alone', async () => {
    await markForgetPending('id-A')
    const logout = jest.fn(async () => true)
    const { result } = run('ready', logout, jest.fn(), 'id-B')
    await waitFor(() => expect(result.current).toBe(false))
    expect(logout).not.toHaveBeenCalled()
    expect(getPrefs().onboarded).toBe(true)
    expect(await isForgetPending()).toBe(false)
  })

  test('the phrase is already gone: only the marker goes', async () => {
    await markForgetPending('id-A')
    const logout = jest.fn(async () => true)
    const { result } = run('none', logout)
    await waitFor(() => expect(result.current).toBe(false))
    expect(logout).not.toHaveBeenCalled()
    expect(await isForgetPending()).toBe(false)
  })

  test('a failed erasure says so once, and does not try again at every launch', async () => {
    await markForgetPending('id-A')
    const logout = jest.fn(async () => false)
    const onFailed = jest.fn()
    const { result } = run('failed', logout, onFailed)
    await waitFor(() => expect(result.current).toBe(false))
    expect(onFailed).toHaveBeenCalledTimes(1)
    expect(getPrefs().onboarded).toBe(true)
    expect(await isForgetPending()).toBe(false)
  })
})

describe('the Forget wallet sheet', () => {
  const src = fs.readFileSync(path.join(root, 'src/settings/ForgetWalletSheet.tsx'), 'utf8')

  test('writes the marker before logout starts, and removes it after', () => {
    const mark = src.indexOf('await markForgetPending(')
    const logout = src.indexOf('await logout()')
    const clear = src.indexOf('await clearForgetPending()')
    expect(mark).toBeGreaterThan(-1)
    expect(mark).toBeLessThan(logout)
    expect(clear).toBeGreaterThan(logout)
  })
})

describe('the installed core', () => {
  // Toolbox 1.0.0: logout() resets the config long before it erases the
  // phrase, and nothing may build the wallet again in between. A toolbox
  // without the guard fails here.
  const src = fs.readFileSync(
    path.join(root, 'node_modules/@bsv/expo-wallet-toolbox/core/context/WalletContext.tsx'),
    'utf8'
  )

  test('holds every build off while logout runs', () => {
    expect(src).toMatch(/loggingOutRef\.current = true/)
    expect(src.match(/if \(loggingOutRef\.current\) return/g)?.length).toBe(3)
    expect(src).toMatch(/loggingOutRef\.current = false\s+setAutoBuildRequest/)
  })
})
