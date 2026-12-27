import { renderHook } from '@testing-library/react-native'
import { Linking } from 'react-native'
import { useShiftWidget } from '../src/pos/useShiftWidget'
import type { Till } from '../src/pos/useTill'

const mockPublish = jest.fn()
jest.mock('expo', () => ({ requireOptionalNativeModule: () => ({ publish: (data: string) => mockPublish(data) }) }))
jest.mock('../src/pos/gateway', () => ({ chain: 'test' }))

function till(overrides: Partial<Till> = {}) {
  return {
    s: { config: { currency: 'EUR' }, sales: [{ user: 'alice', shift: 'first', paid: true, total: 350 }] },
    shift: { id: 'first' },
    config: { user: 'alice' },
    user: 'alice',
    page: 'Today',
    b: { lines: [] },
    queue: [],
    layout: {},
    go: jest.fn(),
    ...overrides
  } as unknown as Till
}

beforeEach(() => mockPublish.mockClear())
afterEach(() => jest.restoreAllMocks())

it('publishes the minimum, coalesces unchanged refreshes and clears on lock or privacy change', () => {
  const { rerender } = renderHook((t: Till) => useShiftWidget(t), { initialProps: till() })
  const data = () => mockPublish.mock.calls.at(-1)?.[0]
  expect(JSON.parse(data())).toEqual({
    mode: 'Test',
    asOf: expect.any(Number),
    headline: '1 payment',
    detail: 'Shift open',
    action: 'New sale',
    urgent: false
  })
  rerender(till())
  expect(mockPublish).toHaveBeenCalledTimes(1)
  rerender(till({ layout: { widget: 'Count and total' } }))
  expect(JSON.parse(data()).headline).toBe('€3.50')
  rerender(till({ layout: { widget: 'Shortcut only' } }))
  expect(data()).toBe('')
  rerender(till())
  rerender(till({ user: '', config: undefined }))
  expect(data()).toBe('')
})

it('uses the current destination and leaves customer and payment screens alone', () => {
  const go = jest.fn()
  const handlers = new Set<(event: { url: string }) => void>()
  jest.spyOn(Linking, 'addEventListener').mockImplementation((_, handler) => {
    handlers.add(handler)
    return {
      remove() {
        handlers.delete(handler)
      }
    } as ReturnType<typeof Linking.addEventListener>
  })
  const tap = (url = 'merchanttools:///?widget=shift') => handlers.forEach(handle => handle({ url }))
  const { rerender } = renderHook((t: Till) => useShiftWidget(t), { initialProps: till({ go }) })
  tap('merchanttools:///?widget=shift&action=checkout')
  expect(go).not.toHaveBeenCalled()
  tap()
  expect(go).toHaveBeenCalledWith('Counter')
  rerender(till({ go, shift: undefined }))
  tap()
  expect(go).toHaveBeenLastCalledWith('Shift')
  for (const state of [
    { presenting: true },
    { busy: true },
    { page: 'Checkout' as const },
    { page: 'Receipt' as const },
    { config: undefined }
  ]) {
    rerender(till({ go, ...state }))
    tap()
  }
  expect(go).toHaveBeenCalledTimes(2)
})

it('keeps the till usable when native storage fails', () => {
  mockPublish.mockImplementationOnce(() => {
    throw Error('Unavailable')
  })
  const { rerender } = renderHook((t: Till) => useShiftWidget(t), { initialProps: till() })
  rerender(till())
  expect(mockPublish).toHaveBeenCalledTimes(2)
})
