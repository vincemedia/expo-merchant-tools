// Post-quantum Vault setup: read keys, then write them with a gate before every tap. The toolbox's setup is a
// stand-in that sends the same events in the same order (core/services/vaultPqc/setup.ts).
import { act, renderHook, waitFor } from '@testing-library/react-native'

const mockPreview = jest.fn()
const mockSetup = jest.fn()
jest.mock('@bsv/expo-wallet-toolbox', () => {
  class VaultError extends Error {
    code: string
    constructor(code: string) {
      super(code)
      this.code = code
    }
  }
  return {
    VAULT_PQC_MIN_KEYS: 2,
    VAULT_PQC_MAX_KEYS: 5,
    VaultError,
    previewVaultPqcKey: () => mockPreview(),
    setupVaultPqc: (...a: unknown[]) => mockSetup(...a)
  }
})
jest.mock('@bsv/expo-wallet-toolbox/ui', () => ({ vaultErrorCopy: (code?: string) => `copy:${code}` }))
jest.mock('../src/i18n', () => ({
  appT: (k: string, o?: { number?: number }) => (o?.number ? `${k}#${o.number}` : k)
}))
jest.mock('../src/vaultPqc/pqcVault', () => ({ pqcKeyLabel: (k: { serial: string }) => k.serial }))
import { VaultError } from '@bsv/expo-wallet-toolbox'
import { usePqcSetup } from '../src/vaultPqc/usePqcSetup'

const card = (serial: string, slot2 = false, registered = false) => ({
  serial,
  registered,
  slots: { slot1: { configured: true }, slot2: { configured: slot2 } }
})
const confirmSlot = jest.fn()
const confirmRisk = jest.fn()
const onDone = jest.fn()
const mount = () =>
  renderHook(() => usePqcSetup({ wallet: {} as never, admin: 'admin', confirmSlot, confirmRisk, onDone }))
type Hook = ReturnType<typeof mount>
const readKeys = async (h: Hook, ...cards: ReturnType<typeof card>[]) => {
  for (const c of cards) {
    mockPreview.mockResolvedValueOnce(c)
    await act(() => h.result.current.readKey())
  }
}
type Progress = (e: Record<string, unknown>) => Promise<unknown>
const tap = (written: number, pending: string[], attempt = 1) => ({ type: 'tap', written, total: 2, pending, attempt })

beforeEach(() => jest.resetAllMocks())

describe('reading keys', () => {
  test('lists each key once, with a name, and needs two to go on', async () => {
    const h = mount()
    await readKeys(h, card('A'))
    expect(h.result.current.canWrite).toBe(false)
    await readKeys(h, card('A'))
    expect(h.result.current.error).toBe('vaultPqc.setup.alreadyListed')
    await readKeys(h, card('B'))
    expect(h.result.current.keys.map(k => [k.serial, k.nickname])).toEqual([
      ['A', 'vaultPqc.setup.keyName#1'],
      ['B', 'vaultPqc.setup.keyName#2']
    ])
    expect(h.result.current.canWrite).toBe(true)
  })
  test('a key of another Post-quantum vault is refused', async () => {
    const h = mount()
    await readKeys(h, card('A', false, true))
    expect(h.result.current.keys).toEqual([])
    expect(h.result.current.error).toBe('vaultPqc.setup.inUse')
  })
  test('a second slot in use needs its own yes, and a no leaves the key out', async () => {
    const h = mount()
    confirmSlot.mockResolvedValueOnce(false)
    await readKeys(h, card('A', true))
    expect(h.result.current.keys).toEqual([])
    confirmSlot.mockResolvedValueOnce(true)
    await readKeys(h, card('A', true), card('B'))
    expect(h.result.current.keys.map(k => k.overwriteSlot2)).toEqual([true, false])
    expect(confirmSlot).toHaveBeenCalledTimes(2)
  })
})

describe('writing keys', () => {
  test('waits for the person before every tap, then finishes', async () => {
    const h = mount()
    await readKeys(h, card('A'), card('B'))
    const taps: string[] = []
    mockSetup.mockImplementation(async (_w, _a, _k, progress: Progress) => {
      await progress(tap(0, ['A', 'B']))
      taps.push('first')
      await progress({ type: 'key-written', serial: 'B', written: 1, total: 2 })
      await progress(tap(1, ['A']))
      taps.push('second')
      await progress({ type: 'saving' })
    })
    act(() => void h.result.current.write())
    await waitFor(() => expect(h.result.current.step).toMatchObject({ kind: 'write', number: 1, waiting: false }))
    expect(taps).toEqual([])
    await act(async () => h.result.current.ready())
    expect(taps).toEqual(['first'])
    expect(h.result.current.step).toEqual({ kind: 'write', number: 2, total: 2, names: 'A', waiting: false })
    await act(async () => h.result.current.ready())
    expect(onDone).toHaveBeenCalledTimes(1)
  })

  test('a tap that failed says why and waits at the same key again', async () => {
    const h = mount()
    await readKeys(h, card('A'), card('B'))
    let again: unknown
    mockSetup.mockImplementation(async (_w, _a, _k, progress: Progress) => {
      await progress(tap(0, ['A', 'B']))
      again = await progress({ ...tap(0, ['A', 'B']), type: 'tap-failed', error: new VaultError('nfc-lost') })
      await progress(tap(0, ['A', 'B'], 2))
    })
    act(() => void h.result.current.write())
    await waitFor(() => expect(h.result.current.step.kind).toBe('write'))
    await act(async () => h.result.current.ready())
    expect(again).toBe(true)
    expect(h.result.current.error).toBe('copy:nfc-lost')
    expect(h.result.current.step).toMatchObject({ number: 1, waiting: false })
  })

  test('leaving at the gate ends the setup, so the toolbox wipes the secret', async () => {
    const h = mount()
    await readKeys(h, card('A'), card('B'))
    let ended: unknown
    mockSetup.mockImplementation((_w, _a, _k, progress: Progress) =>
      progress(tap(0, ['A', 'B'])).catch(e => {
        ended = e
        throw e
      })
    )
    act(() => void h.result.current.write())
    await waitFor(() => expect(h.result.current.step.kind).toBe('write'))
    h.unmount()
    await waitFor(() => expect(ended).toMatchObject({ code: 'user-cancelled' }))
    expect(onDone).not.toHaveBeenCalled()
  })

  test('leaving while a key is being written ends it at the next step', async () => {
    const h = mount()
    await readKeys(h, card('A'), card('B'))
    let finishTap!: () => void
    let ended: unknown
    mockSetup.mockImplementation(async (_w, _a, _k, progress: Progress) => {
      await progress(tap(0, ['A', 'B']))
      await new Promise<void>(r => (finishTap = r))
      await progress({ type: 'key-written', serial: 'A', written: 1, total: 2 }).catch(e => {
        ended = e
        throw e
      })
    })
    act(() => void h.result.current.write())
    await waitFor(() => expect(h.result.current.step.kind).toBe('write'))
    await act(async () => h.result.current.ready())
    h.unmount()
    finishTap()
    await waitFor(() => expect(ended).toMatchObject({ code: 'user-cancelled' }))
  })
})

describe('an earlier vault that may hold money', () => {
  test('is only given up on a yes, and the first try never gives it up', async () => {
    const h = mount()
    await readKeys(h, card('A'), card('B'))
    mockSetup.mockRejectedValueOnce(new VaultError('pqc-funds-at-risk')).mockResolvedValueOnce({})
    confirmRisk.mockResolvedValueOnce(true)
    await act(() => h.result.current.write())
    expect(mockSetup.mock.calls.map(c => c[4])).toEqual([undefined, { acknowledgeFundsLoss: true }])
    expect(onDone).toHaveBeenCalled()
  })
  test('a no writes nothing', async () => {
    const h = mount()
    await readKeys(h, card('A'), card('B'))
    mockSetup.mockRejectedValue(new VaultError('pqc-funds-at-risk'))
    confirmRisk.mockResolvedValueOnce(false)
    await act(() => h.result.current.write())
    expect(mockSetup).toHaveBeenCalledTimes(1)
    expect(h.result.current.step.kind).toBe('keys')
    expect(onDone).not.toHaveBeenCalled()
  })
})
