import React from 'react'
import { act, fireEvent, render, waitFor } from '@testing-library/react-native'
import { rewards } from '../src/pos/rewards/wallet'
import { Cards } from '../src/pos/rewards/Card'
import { apply, empty, fresh, type Action } from '../src/pos/store'
import { voucherID } from '../src/pos/rewards/program'
import type { Till } from '../src/pos/useTill'
const mockLedger = new Map<string, string>()
jest.mock('expo-sqlite/kv-store', () => ({
  getItemSync: (k: string) => mockLedger.get(k),
  setItemSync: (k: string, v: string) => mockLedger.set(k, v)
}))
jest.mock('expo-secure-store', () => ({}))
jest.mock('expo-file-system', () => ({}))
jest.mock('@bsv/message-box-client', () => ({}))
jest.mock('@bsv/expo-wallet-toolbox/core/context/WalletContext', () => ({ useWallet: () => ({ managers: {} }) }))
jest.mock('../src/pos/gateway', () => ({ chain: 'test' }))
const mockScan = jest.fn()
jest.mock('../src/pos/Counter', () => ({
  Scan: (props: unknown) => {
    mockScan(props)
    return null
  }
}))
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0 }) }))
jest.mock('../src/ui/haptics', () => ({ haptics: { tap: jest.fn() } }))
jest.mock('../src/ui/PayQr', () => ({ PayQr: () => null }))
function practice(lastGoal = 25, receipt = false) {
  mockLedger.clear()
  const failures: unknown[] = []
  let store = apply(
    fresh(undefined, true),
    'owner',
    'owner',
    { id: 'open', action: { type: 'open', float: 0 } },
    Date.now(),
    true
  )
  store.program.extras = store.program.extras?.map(tier => (tier.goal === 25 ? { ...tier, goal: lastGoal } : tier))
  const code = '11112222333344445555'
  store = apply(
    store,
    'owner',
    'owner',
    { id: 'issued', action: { type: 'issueVoucher', digest: voucherID(code), reward: 'p2', days: 1 } },
    Date.now(),
    true
  )
  if (receipt)
    store = apply(
      store,
      'owner',
      'owner',
      {
        id: 'cash',
        action: {
          type: 'checkout',
          basket: { ...empty(), lines: [{ id: 'custom', name: 'Custom', price: 1000, qty: 1 }] },
          tender: 'Cash',
          cash: 1000
        }
      },
      Date.now(),
      true
    )
  function Demo() {
    const [s, set] = React.useState(store)
    const t = {
      s,
      user: 'owner',
      config: { owner: 'owner' },
      owner: true,
      shift: s.shifts[0],
      queue: [],
      b: empty(),
      demo: true,
      from: receipt ? 'Receipt' : 'More',
      sale: receipt ? 'cash' : undefined,
      loyalty: () => rewards('owner', 'owner', true, {} as never, ''),
      fail: () => {},
      run: async (fn: () => unknown) => {
        try {
          await fn()
        } catch (err) {
          failures.push(err)
        }
      },
      submit: async (action: Action, id: string) => {
        store = apply(s, 'owner', 'owner', { action, id }, Date.now(), true)
        set(store)
        return store
      }
    } as unknown as Till
    return <Cards t={t} color="#145ae0" preview={() => null} />
  }
  const screen = render(<Demo />)
  return {
    screen,
    button: async (label: string) => {
      const b = await screen.findByRole('button', { name: label })
      await act(async () => {
        fireEvent.press(b)
      })
    },
    code,
    get store() {
      return store
    },
    failures
  }
}
test('the same identity QR joins on a receipt and reopens the practice balance with no second card', async () => {
  const p = practice(25, true)
  const id = '0279be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798'
  async function scan(qr: string) {
    await p.button('Try a wallet identity QR')
    await act(async () => mockScan.mock.calls.at(-1)![0].on(qr))
  }
  await scan('bsv-wallet://contact/add?identityKey=' + id)
  await p.screen.findByText(/New wallet/)
  await p.button('Create card and add points')
  await p.screen.findByText('Card updated · 2 points')
  await p.button('Done')
  await scan(id)
  await p.screen.findByText('8 more points')
  expect(p.screen.queryByText('Create card and add points')).toBeNull()
  expect(JSON.stringify([...mockLedger])).not.toContain(id)
  expect(p.failures).toEqual([])
})
test('compact costs announce full point counts and explain the remaining balance', async () => {
  const p = practice(99999)
  await p.button('Try a sample loyalty card')
  expect(p.screen.getAllByText('pts')).toHaveLength(3)
  expect(p.screen.getByLabelText('99999 points')).toBeTruthy()
  expect(p.screen.getByText('99984 more points')).toBeTruthy()
  const oneAway = practice(16)
  await oneAway.button('Try a sample loyalty card')
  expect(oneAway.screen.getByText('1 more point')).toBeTruthy()
})
test('practice member selects the second reward, checks history and closes the card', async () => {
  const p = practice()
  await p.button('Try a sample loyalty card')
  await p.button('Give free Croissant')
  await p.screen.findByText('Serve one free Croissant')
  expect(p.store.sales[0]).toMatchObject({ total: 0, paid: true, lines: [{ id: 'p8' }] })
  await p.button('History')
  expect(p.screen.getByText(/-15 points · Croissant · Balance 0/)).toBeTruthy()
  await p.button('Done')
  expect(p.screen.queryByText('History')).toBeNull()
  expect(p.failures).toEqual([])
})
test('profile and newsletter are optional, editable and cleared on exit', async () => {
  const p = practice()
  await p.button('Try a sample loyalty card')
  await p.button('Profile')
  await p.button('Open private profile')
  fireEvent.changeText(await p.screen.findByTestId('input-Email'), 'sample@example.org')
  await p.button('Save profile')
  await p.screen.findByText('Profile saved')
  await p.button('Newsletter')
  await p.button('Open private profile')
  await p.screen.findByText('sample@example.org')
  fireEvent(await p.screen.findByLabelText('Receive email offers'), 'valueChange', true)
  await p.button('Save preference')
  await waitFor(() => expect(p.screen.queryByLabelText('Receive email offers')).toBeNull())
  expect(p.screen.getByText('Subscribed')).toBeTruthy()
  await p.button('Done')
  expect(p.screen.queryByText('sample@example.org')).toBeNull()
  expect(p.failures).toEqual([])
})
test('manual voucher entry previews a product before one confirmed redemption', async () => {
  const p = practice()
  await p.button('Voucher')
  await p.button('Enter code manually')
  fireEvent.changeText(p.screen.getByDisplayValue(''), p.code)
  await p.button('Check voucher')
  expect(p.store.sales.length).toBe(0)
  await p.button('Redeem voucher · Espresso')
  await p.screen.findByText(/Serve one free Espresso/)
  expect(p.store.sales.length).toBe(1)
  expect(p.failures).toEqual([])
})
