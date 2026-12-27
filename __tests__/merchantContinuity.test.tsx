import { act, renderHook } from '@testing-library/react-native'
import { useTill } from '../src/pos/useTill'
import { apply, defaults, empty, fresh, menu } from '../src/pos/store'

jest.mock('../src/ui/haptics', () => ({ haptics: { success: jest.fn() } }))
const mockData = new Map<string, string>()
const mockStore = jest.fn(),
  mockCheck = jest.fn(),
  mockGateway = jest.fn()
jest.mock('expo-sqlite/kv-store', () => ({
  getItemSync: (k: string) => mockData.get(k),
  setItemSync: (k: string, v: string) => mockData.set(k, v)
}))
jest.mock('expo-local-authentication', () => ({ authenticateAsync: async () => ({ success: true }) }))
jest.mock('@react-native-community/netinfo', () => ({ useNetInfo: () => ({ isConnected: true }) }))
jest.mock('@bsv/expo-wallet-toolbox/core/context/WalletContext', () => ({ useWallet: () => ({ managers: {} }) }))
jest.mock('@bsv/expo-wallet-toolbox/core/pos/protocol', () => ({ randomId: () => 'device1' }))
jest.mock('../src/pos/gateway', () => ({
  chain: 'test',
  RejectedSale: class extends Error {},
  client: () => ({
    info: async () => ({ user: 'cashier', owner: 'merchant', cashier: { state: 'active' } }),
    store: mockStore,
    checkTicket: mockCheck,
    gateway: mockGateway
  })
}))
const cfg = {
  owner: 'merchant',
  user: 'cashier',
  api: 'https://shop.invalid',
  gateway: 'https://gateway.invalid',
  name: 'Alex'
}
const key = 'test.merchant.cashier'
const shop = { ...fresh(defaults, true), staff: { cashier: 'Alex' } }
const shift = apply(shop, cfg.owner, cfg.user, { id: 'shift', action: { type: 'open', float: 0 } }, 1)
const basket = { ...empty(), lines: [{ ...menu[0], qty: 1 }] }
const action = {
  type: 'checkout' as const,
  basket,
  tender: 'BSV' as const,
  cash: 100,
  quote: { rate: 5000, source: 'test', expires: 1000 },
  invoice: 'inv'
}
const pending = apply(shift, cfg.owner, cfg.user, { id: 'order', action }, 2)
const released = apply(
  pending,
  cfg.owner,
  cfg.owner,
  { id: 'release', action: { type: 'release', sale: 'order', invoice: 'inv', returned: 100, reason: 'Returned' } },
  3
)
beforeEach(() => {
  mockData.clear()
  mockStore.mockReset()
  mockCheck.mockReset()
  mockGateway.mockReset()
})
test('replacement cashier is directed to their pending payment without issuing another invoice', async () => {
  mockStore.mockResolvedValue(pending)
  const { result } = renderHook(useTill)
  await act(async () => result.current.connect(cfg))
  expect(result.current.page).toBe('Payments')
  expect(result.current.ticket).toBeFalsy()
  expect(mockGateway).not.toHaveBeenCalled()
})
test.each([true, false])(
  'audited release clears only the matching ticket, on startup or refresh (%s)',
  async startup => {
    mockData.set(key + '.payment', JSON.stringify({ id: 'order', action }))
    mockData.set(key + '.basket', JSON.stringify(basket))
    const cleaned = { ...released, audit: [], releases: [{ invoice: 'inv', order: 'order' }] }
    mockStore.mockResolvedValue(startup ? cleaned : pending)
    const { result } = renderHook(useTill)
    await act(async () => result.current.connect(cfg))
    if (!startup) {
      expect(result.current.page).toBe('Payment')
      mockStore.mockResolvedValue(cleaned)
      await act(async () => {
        expect(await result.current.checkOriginal()).toBe(true)
      })
    }
    expect(result.current.ticket).toBeUndefined()
    expect(result.current.b.lines).toHaveLength(0)
    expect(result.current.page).toBe('Payments')
    expect(result.current.releasedOrder).toBe('order')
    expect(mockData.get(key + '.payment')).toBe('null')
    expect(mockGateway).not.toHaveBeenCalled()
  }
)
test('a missing reservation without a matching owner release keeps the local ticket', async () => {
  mockData.set(key + '.payment', JSON.stringify({ id: 'order', action }))
  mockStore.mockResolvedValue({ ...shift, releases: [{ order: 'order', invoice: 'other' }] })
  const { result } = renderHook(useTill)
  await act(async () => result.current.connect(cfg))
  expect(result.current.page).toBe('Payment')
  expect(result.current.ticket?.id).toBe('order')
})
test('lost reply to a recorded cash return persists a cancellation through restart', async () => {
  const entry = {
    id: 'saved',
    device: 'device1',
    at: 10,
    rejected: true,
    action: { ...action, tender: 'Cash', cash: 350, offline: { shift: 'shift', at: 10, total: 350, tax: 29 } }
  }
  mockData.set(key + '.cashQueue', JSON.stringify([entry]))
  mockStore.mockResolvedValue(shift)
  const first = renderHook(useTill)
  await act(async () => first.result.current.connect(cfg))
  mockStore.mockRejectedValueOnce(Error('Timeout'))
  await act(async () => {
    await expect(first.result.current.returnRejected()).rejects.toThrow('Timeout')
  })
  first.unmount()
  const { result } = renderHook(useTill)
  await act(async () => result.current.connect(cfg))
  await act(async () => result.current.flush())
  expect(result.current.queue).toHaveLength(0)
  expect(mockStore.mock.calls.filter(call => call[1]).map(call => call[1].action.type)).toEqual([
    'returnOffline',
    'returnOffline'
  ])
})
