// useWalletPresence: the wallet's key is asked for once per launch on its own,
// so "Try again" after a refused unlock must ask for it itself, and only build
// the wallet once it has it.
import { act, renderHook, waitFor } from '@testing-library/react-native'
import { useWalletPresence } from '../src/state/useWalletPresence'

const mockRebuild = jest.fn(async () => {})
const mockUnlock = jest.fn()
// one function for the whole run, as the provider's is: the hook reads it again when it changes
const mockStored = async () => true
let mockUnlockState: { status: string } | undefined = { status: 'locked' }
let mockProfiles: { active: number; profiles: unknown[] } = { active: 0, profiles: [] }
const mockOrder: string[] = []
let mockSwitching = false
const mockDisarm = jest.fn(async () => {
  mockOrder.push('disarm')
})

const mockArm = jest.fn(async () => {
  mockOrder.push('arm')
})

jest.mock('../src/restore/historyRestore', () => ({
  disarmHistoryRestore: () => mockDisarm(),
  armHistoryRestore: () => mockArm()
}))

jest.mock('@bsv/expo-wallet-toolbox', () => ({
  useWallet: () => ({ configStatus: 'configured', walletBuilt: false, walletBuilding: false, switchingProfile: mockSwitching, rebuildWallet: mockRebuild }),
  useLocalStorage: () => ({ secretsReady: true, hasStoredIdentity: mockStored, unlock: mockUnlock, unlockState: mockUnlockState }),
  useProfiles: () => mockProfiles
}))

async function failed() {
  const hook = renderHook(() => useWalletPresence())
  await waitFor(() => expect(hook.result.current.presence).toBe('failed'))
  return hook
}

beforeEach(() => {
  mockRebuild.mockClear()
  mockUnlock.mockReset()
  mockUnlockState = { status: 'locked' }
  mockProfiles = { active: 0, profiles: [] }
  mockOrder.length = 0
  mockSwitching = false
  mockDisarm.mockClear()
  mockArm.mockClear()
})

test('Try again asks to unlock, then opens the wallet', async () => {
  mockUnlock.mockResolvedValue({ status: 'unlocked', kekId: 'k', policy: 'biometric' })
  const { result } = await failed()
  await act(async () => result.current.retry())
  expect(mockUnlock).toHaveBeenCalledTimes(1)
  expect(mockRebuild).toHaveBeenCalledTimes(1)
})

test('an unlock refused again leaves the wallet as it was', async () => {
  mockUnlock.mockResolvedValue({ status: 'cancelled' })
  const { result } = await failed()
  await act(async () => result.current.retry())
  expect(mockUnlock).toHaveBeenCalledTimes(1)
  expect(mockRebuild).not.toHaveBeenCalled()
})

test('a second tap while the first is still going does nothing', async () => {
  let release: (s: unknown) => void = () => {}
  mockUnlock.mockReturnValue(new Promise(resolve => (release = resolve)))
  const { result } = await failed()
  await act(async () => {
    result.current.retry()
    result.current.retry()
    release({ status: 'unlocked', kekId: 'k', policy: 'biometric' })
  })
  expect(mockUnlock).toHaveBeenCalledTimes(1)
  expect(mockRebuild).toHaveBeenCalledTimes(1)
})

test('keyLost is true only for the lost state', async () => {
  for (const [status, lost] of [['lost', true], ['cancelled', false], ['unavailable', false], ['locked', false], ['absent', false]] as const) {
    mockUnlockState = { status }
    const { result, unmount } = await failed()
    expect([status, result.current.keyLost]).toEqual([status, lost])
    unmount()
  }
})

test('keyLost is false when the unlock state is missing', async () => {
  mockUnlockState = undefined
  const { result } = await failed()
  expect(result.current.keyLost).toBe(false)
})

test('keyLost stays true after a failed clear resets the state, while the wallet is still failed', async () => {
  mockUnlockState = { status: 'lost' }
  const { result, rerender } = await failed()
  expect(result.current.keyLost).toBe(true)
  // what the toolbox does inside deleteAllWalletKeys, even when it then returns false
  mockUnlockState = { status: 'absent' }
  rerender({})
  await waitFor(() => expect(result.current.presence).toBe('failed'))
  expect(result.current.keyLost).toBe(true)
})

test('keyLost is not remembered for a different failure that never saw lost', async () => {
  mockUnlockState = { status: 'cancelled' }
  const { result, rerender } = await failed()
  rerender({})
  expect(result.current.keyLost).toBe(false)
})

test('historyPending is true when the active profile has its network pending', async () => {
  mockProfiles = { active: 0, profiles: [{ index: 0, network: 'main', restorePending: ['main'] }] }
  const { result } = await failed()
  expect(result.current.historyPending).toBe(true)
})

test('historyPending is false when it does not', async () => {
  mockProfiles = { active: 0, profiles: [{ index: 0, network: 'main', restorePending: ['test'] }] }
  const { result, rerender } = await failed()
  expect(result.current.historyPending).toBe(false)
  mockProfiles = { active: 0, profiles: [{ index: 0, network: 'main' }] }
  rerender({})
  expect(result.current.historyPending).toBe(false)
})

test('openWithoutHistory disarms, unlocks, then rebuilds with restoreFromBackup false', async () => {
  mockUnlock.mockImplementation(async () => {
    mockOrder.push('unlock')
    return { status: 'unlocked', kekId: 'k', policy: 'biometric' }
  })
  const { result } = await failed()
  await act(async () => result.current.openWithoutHistory())
  expect(mockOrder).toEqual(['disarm', 'unlock'])
  expect(mockRebuild).toHaveBeenCalledWith({ restoreFromBackup: false })
})

test('openWithoutHistory with an unlock refused leaves the wallet as it was', async () => {
  mockUnlock.mockResolvedValue({ status: 'cancelled' })
  const { result } = await failed()
  await act(async () => result.current.openWithoutHistory())
  expect(mockDisarm).toHaveBeenCalledTimes(1)
  expect(mockRebuild).not.toHaveBeenCalled()
  // the user never reached the wallet: the restore request is put back, so the screen keeps its choice
  expect(mockOrder).toEqual(['disarm', 'arm'])
})

test('openWithoutHistory with an unlock that throws puts the restore request back', async () => {
  mockUnlock.mockRejectedValue(new Error('prompt failed'))
  const { result } = await failed()
  await act(async () => result.current.openWithoutHistory())
  expect(mockArm).toHaveBeenCalledTimes(1)
  expect(mockRebuild).not.toHaveBeenCalled()
})

test('openWithoutHistory does not re-arm after a successful unlock', async () => {
  mockUnlock.mockResolvedValue({ status: 'unlocked', kekId: 'k', policy: 'biometric' })
  const { result } = await failed()
  await act(async () => result.current.openWithoutHistory())
  expect(mockArm).not.toHaveBeenCalled()
})

test('openWithoutHistory swallows a failed disarm and stays on the screen', async () => {
  mockDisarm.mockRejectedValueOnce(new Error('disk'))
  const { result } = await failed()
  await act(async () => result.current.openWithoutHistory())
  expect(mockUnlock).not.toHaveBeenCalled()
  expect(mockRebuild).not.toHaveBeenCalled()
})

test('a second tap on Continue without history while the first is going does nothing', async () => {
  let release: (s: unknown) => void = () => {}
  mockUnlock.mockReturnValue(new Promise(resolve => (release = resolve)))
  const { result } = await failed()
  await act(async () => {
    result.current.openWithoutHistory()
    result.current.openWithoutHistory()
    result.current.retry()
    await Promise.resolve()
    release({ status: 'unlocked', kekId: 'k', policy: 'biometric' })
  })
  expect(mockDisarm).toHaveBeenCalledTimes(1)
  expect(mockUnlock).toHaveBeenCalledTimes(1)
  expect(mockRebuild).toHaveBeenCalledTimes(1)
})

test('a wallet switch between teardown and the next build is loading, not a failed open', async () => {
  mockSwitching = true
  const hook = renderHook(() => useWalletPresence())
  // give the stored-identity check every chance to land
  await act(async () => {})
  expect(hook.result.current.presence).toBe('loading')
  // the switch ends with no wallet built: that is a real failure, and it shows
  mockSwitching = false
  hook.rerender({})
  await waitFor(() => expect(hook.result.current.presence).toBe('failed'))
})
