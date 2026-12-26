const mockItems = new Map<string, string>()
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: async (k: string) => mockItems.get(k) ?? null,
    setItem: async (k: string, v: string) => void mockItems.set(k, v),
    removeItem: async (k: string) => void mockItems.delete(k)
  }
}))

import { forgetKeptScan, keepScan, loadKeptScan } from '../src/vault/scanKeep'

const result = { found: 0, scanned: 20, status: 'complete' } as never

beforeEach(() => mockItems.clear())

test('a kept scan comes back for its wallet only', async () => {
  await keepScan('main:02aa', result, '2026-12-01T10:00:00.000Z')
  expect(await loadKeptScan('main:02aa')).toEqual({ at: '2026-12-01T10:00:00.000Z', result })
  expect(await loadKeptScan('main:02bb')).toBeNull()
})

test('nothing kept, a forgotten scan and unreadable data are all null', async () => {
  expect(await loadKeptScan('main:02aa')).toBeNull()
  await keepScan('main:02aa', result, '2026-12-01T10:00:00.000Z')
  await forgetKeptScan()
  expect(await loadKeptScan('main:02aa')).toBeNull()
  mockItems.set('bitcoinsv.vaultScan.v1', '{not json')
  expect(await loadKeptScan('main:02aa')).toBeNull()
})
