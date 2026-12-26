// The checkout holds from the tap until the handle is granted: once the store
// has taken the subscription, the registry still has to grant the handle, and
// without a held sheet the button went back to "Subscribe" and the sheet could
// be closed, so a person could subscribe again or leave before it was theirs.
import React from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react-native'
import type { ReactNode } from 'react'
import type { HandlePurchase, StoreState } from '../src/handles/useHandleStore'

const mockBuy = jest.fn()
const mockFinish = jest.fn(async () => {})
const mockRestore = jest.fn()
let mockState: StoreState
const mockSheet: { change: ((o: boolean) => void) | null; locked?: boolean } = { change: null }

jest.mock('../src/handles/useHandleStore', () => ({
  useHandleStore: () => ({ state: mockState, buying: false, buy: mockBuy, finish: mockFinish, restore: mockRestore })
}))
jest.mock('../src/ui/Toast', () => ({ showToast: jest.fn() }))
jest.mock('../src/ui/BottomSheet', () => ({
  BottomSheet: ({ children, onOpenChange, locked }: { children: ReactNode; onOpenChange: (o: boolean) => void; locked?: boolean }) => {
    mockSheet.change = onOpenChange
    mockSheet.locked = locked
    return children
  }
}))
jest.mock('../src/ui/GlassButton', () => {
  const { Pressable, Text } = jest.requireActual('react-native')
  return {
    GlassButton: ({ label, onPress, disabled, loading }: { label: string; onPress: () => void; disabled?: boolean; loading?: boolean }) => (
      <Pressable accessibilityRole="button" onPress={onPress} disabled={disabled || loading}>
        <Text>{label}</Text>
      </Pressable>
    )
  }
})

// eslint-disable-next-line import/first
import { HandleCheckout } from '../src/onboarding/HandleCheckout'

const purchase = { handle: 'rosa', billing: 'yearly', productId: 'p', transactionId: 't', token: 'k', store: 'app-store', raw: {} } as unknown as HandlePurchase
const plan = { billing: 'yearly' as const, price: '$10', amount: 10, currency: 'USD', sku: 'p' }

function deferred() {
  let resolve!: () => void
  const promise = new Promise<void>(r => (resolve = r))
  return { promise, resolve }
}

function show(onPurchased: (p: HandlePurchase) => Promise<void>) {
  const onOpenChange = jest.fn()
  const sheet = (open: boolean) => (
    <HandleCheckout open={open} onOpenChange={onOpenChange} handle="rosa" fallback="free-fox-12" onUseFree={jest.fn()} onPurchased={onPurchased} />
  )
  const { rerender } = render(sheet(true))
  return { onOpenChange, close: () => rerender(sheet(false)) }
}

beforeEach(() => {
  jest.clearAllMocks()
  mockState = { kind: 'ready', plans: { yearly: plan } }
})

it('says the handle is being set up, and holds, until the registry has granted it', async () => {
  const grant = deferred()
  const onPurchased = jest.fn(() => grant.promise)
  mockBuy.mockResolvedValue(purchase)
  const { onOpenChange, close } = show(onPurchased)

  await act(async () => {
    fireEvent.press(screen.getByText('Subscribe for $10 a year'))
  })
  expect(onPurchased).toHaveBeenCalledTimes(1)
  expect(screen.getByText('Setting up @rosa…')).toBeTruthy()
  expect(screen.getByText(/Subscription received\. Setting up @rosa now/)).toBeTruthy()
  expect(screen.queryByText('Subscribe for $10 a year')).toBeNull()
  expect(mockSheet.locked).toBe(true)

  // a second tap, a swipe down, or Restore does nothing while it is granted
  await act(async () => {
    fireEvent.press(screen.getByText('Setting up @rosa…'))
    fireEvent.press(screen.getByText('Restore purchases'))
    mockSheet.change?.(false)
  })
  expect(mockBuy).toHaveBeenCalledTimes(1)
  expect(mockRestore).not.toHaveBeenCalled()
  expect(onOpenChange).not.toHaveBeenCalled()

  // granted: still held, never back to Subscribe, until the caller closes it
  await act(async () => grant.resolve())
  expect(mockFinish).toHaveBeenCalledWith(purchase)
  expect(screen.getByText('Setting up @rosa…')).toBeTruthy()
  expect(screen.queryByText('Subscribe for $10 a year')).toBeNull()
  await act(async () => close())
  expect(mockSheet.locked).toBe(false)
})

it('lets go once a grant fails, with the reason, so it can be tried again', async () => {
  mockBuy.mockResolvedValue(purchase)
  show(jest.fn(async () => Promise.reject(new Error('@rosa wasn’t granted. Try again.'))))
  await act(async () => {
    fireEvent.press(screen.getByText('Subscribe for $10 a year'))
  })
  expect(screen.getByText('@rosa wasn’t granted. Try again.')).toBeTruthy()
  expect(screen.getByText('Subscribe for $10 a year')).toBeTruthy()
  expect(mockSheet.locked).toBe(false)
  expect(mockFinish).not.toHaveBeenCalled()
})

it('holds while a subscription the account already has is granted', async () => {
  mockState = { kind: 'owned', purchase }
  const grant = deferred()
  const { close } = show(jest.fn(() => grant.promise))
  await act(async () => {
    fireEvent.press(screen.getByText('Use my @rosa subscription'))
  })
  expect(screen.getByText('Setting up @rosa…')).toBeTruthy()
  // nothing was bought just now, so it doesn't say a subscription was received
  expect(screen.getByText(/^Setting up @rosa now/)).toBeTruthy()
  await act(async () => grant.resolve())
  expect(screen.getByText('Setting up @rosa…')).toBeTruthy()
  await act(async () => close())
  expect(screen.getByText('Use my @rosa subscription')).toBeTruthy()
})
