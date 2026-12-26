// What the app says about the Post-quantum Vault: whether it shows, how much is in it, and finishing a held move.
const mockGetMeta = jest.fn()
const mockDeposit = jest.fn()
const mockWithdrawal = jest.fn()
const mockOn = { r1: true, pqc: true }
jest.mock('@bsv/expo-wallet-toolbox', () => {
  class VaultError extends Error {
    code: string
    constructor(code: string) {
      super(code)
      this.code = code
    }
  }
  return {
    VAULT_PQC_BASKET: 'admin vault pqc',
    VaultError,
    isVaultAvailable: (chain: string, profile: number) => mockOn.r1 && chain === 'main' && profile === 0,
    isVaultPqcAvailable: (chain: string, profile: number) =>
      mockOn.r1 && mockOn.pqc && chain === 'main' && profile === 0,
    resolveHeldVaultPqcDeposit: (...a: unknown[]) => mockDeposit(...a),
    resolveHeldVaultPqcWithdrawal: (...a: unknown[]) => mockWithdrawal(...a),
    vaultPqcStoreReader: { getMeta: () => mockGetMeta() }
  }
})
import { VaultError } from '@bsv/expo-wallet-toolbox'
import { finishHeldPqc, pqcAccess, readPqcBalance, readPqcStored } from '../src/vaultPqc/pqcVault'

beforeEach(() => {
  jest.resetAllMocks()
  mockOn.r1 = mockOn.pqc = true
})

describe('pqcAccess', () => {
  test('offered on mainnet, first profile, with the switch on', () => {
    expect(pqcAccess('main', 0, 'none')).toEqual({ offered: true, holds: false })
    expect(pqcAccess('test', 0, 'ready')).toEqual({ offered: false, holds: false })
    expect(pqcAccess('main', 1, 'ready')).toEqual({ offered: false, holds: false })
  })
  test('switch off: no hint of it, except on a phone that already holds one', () => {
    mockOn.pqc = false
    expect(pqcAccess('main', 0, null)).toEqual({ offered: false, holds: false })
    expect(pqcAccess('main', 0, 'none')).toEqual({ offered: false, holds: false })
    expect(pqcAccess('main', 0, 'ready')).toEqual({ offered: false, holds: true })
    expect(pqcAccess('main', 0, 'damaged')).toEqual({ offered: false, holds: true })
  })
})

describe('readPqcStored', () => {
  test('none, ready, and a record that does not read', async () => {
    mockGetMeta.mockResolvedValueOnce(null)
    expect(await readPqcStored()).toEqual({ kind: 'none' })
    mockGetMeta.mockResolvedValueOnce({ v: 1 })
    expect(await readPqcStored()).toEqual({ kind: 'ready', meta: { v: 1 } })
    mockGetMeta.mockRejectedValueOnce(new VaultError('template-invalid'))
    expect(await readPqcStored()).toEqual({ kind: 'damaged' })
  })
  test('a wallet switch under the read is not damage', async () => {
    mockGetMeta.mockRejectedValueOnce(new VaultError('scope-changed'))
    expect(await readPqcStored()).toEqual({ kind: 'none' })
  })
})

describe('readPqcBalance', () => {
  test('adds up every page of the Post-quantum basket, as the admin', async () => {
    const listOutputs = jest
      .fn()
      .mockResolvedValueOnce({ totalOutputs: 3, outputs: [{ satoshis: 5 }, { satoshis: 7 }] })
      .mockResolvedValueOnce({ totalOutputs: 3, outputs: [{ satoshis: 11 }] })
    expect(await readPqcBalance({ listOutputs } as never, 'admin.app')).toBe(23)
    expect(listOutputs).toHaveBeenNthCalledWith(2, { basket: 'admin vault pqc', limit: 1000, offset: 2 }, 'admin.app')
  })
  test('a wallet that cannot list it throws: unknown is never 0', async () => {
    const listOutputs = jest.fn().mockRejectedValue(new Error('no storage'))
    await expect(readPqcBalance({ listOutputs } as never, 'a')).rejects.toThrow('no storage')
  })
})

describe('finishHeldPqc', () => {
  test('runs both, and says whether there was anything', async () => {
    mockDeposit.mockResolvedValue({ kind: 'nothing-held' })
    mockWithdrawal.mockResolvedValue({ kind: 'nothing-held' })
    expect(await finishHeldPqc({} as never, 'a')).toBe('nothing')
    mockWithdrawal.mockResolvedValue({ kind: 'broadcast' })
    expect(await finishHeldPqc({} as never, 'a')).toBe('finished')
  })
  test('a failure is thrown as it is', async () => {
    const error = new VaultError('action-pending')
    mockDeposit.mockResolvedValue({ kind: 'failed', error })
    await expect(finishHeldPqc({} as never, 'a')).rejects.toBe(error)
  })
})
