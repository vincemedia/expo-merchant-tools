// "Send all" on a nearby payment. Pay has an underlined balance that sends
// everything (app/send.tsx); the nearby confirm only printed the balance, so a
// tester could not send a whole wallet to the phone beside them. The balance
// is now a button on an open BSV request. It hands the core its send-max
// amount, which the core turns into "everything, less the network fee" and
// reads back off the transaction (core/localpay/build.ts).
//
// Until the payment is built nobody knows the exact figure, so the screens in
// between show the balance that was offered, never the send-max amount itself.
import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react-native'
import { setPref } from '../src/state/prefs'

const SATS_PER_BSV = 100_000_000
// half a BSV to spend
const mockSpendable = SATS_PER_BSV / 2

jest.mock('expo-router', () => ({ useRouter: () => ({ push: jest.fn(), back: jest.fn(), canGoBack: () => true, dismissTo: jest.fn() }) }))
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }))
jest.mock('@bsv/expo-wallet-toolbox', () => ({ sounds: { paymentSend: jest.fn(), paymentReceive: jest.fn(), release: jest.fn() } }))
jest.mock('@bsv/expo-wallet-toolbox/ui', () => ({ useSpendableBalance: () => mockSpendable }))
jest.mock('@bsv/expo-wallet-toolbox/ui/tokenFormat', () => ({
  parseTokenAmount: (v: string) => (v ? BigInt(Math.round(Number(v) * 100)) : null)
}))
jest.mock('../src/state/displayCurrency', () => {
  const currency = { code: 'USD', name: 'US Dollar', symbol: '$', decimals: 2, flag: 'us' }
  return { useDisplayCurrency: () => ({ currency, set: jest.fn(), fromSats: (sats: number) => (sats / 100_000_000) * 50 }) }
})
jest.mock('../src/ui/BsvMark', () => ({ BsvMark: () => null }))
jest.mock('../src/ui/motion', () => ({ enter: () => null, useReducedMotion: () => true }))
jest.mock('../src/ui/haptics', () => ({ haptics: { error: jest.fn(), success: jest.fn(), tap: jest.fn() } }))
jest.mock('../src/ui/Face', () => ({ Face: () => null }))

// eslint-disable-next-line import/first
import { NearbyConfirm } from '../src/pay/NearbyConfirm'
// eslint-disable-next-line import/first
import { NearbyFailedScreen, NearbySendingScreen, NearbyShowCodeScreen } from '../src/pay/NearbyPayScreens'
// eslint-disable-next-line import/first
import { SEND_ALL_SATS } from '../src/pay/sendAll'

type Confirm = Parameters<typeof NearbyConfirm>[0]['c']
const confirm = (over: Partial<Confirm> = {}): Confirm =>
  ({
    session: {},
    amount: 0,
    setAmount: jest.fn(),
    note: '',
    setNote: jest.fn(),
    recipient: { name: 'Rosa' },
    presence: null,
    advisories: [],
    canSend: false,
    send: jest.fn(),
    cancel: jest.fn(),
    ...over
  }) as unknown as Confirm

const all = () => screen.getByLabelText(/Send it all/)

beforeEach(() => setPref('amountUnit', 'coin'))

describe('the nearby confirm', () => {
  it('the balance sends it all: the core gets its send-max amount, the field the balance', () => {
    const c = confirm()
    render(<NearbyConfirm c={c} />)
    fireEvent.press(all())
    expect(c.setAmount).toHaveBeenLastCalledWith(SEND_ALL_SATS)
    expect(screen.getByLabelText('Amount in BSV').props.value).toBe('0.5')
  })

  it('in money, the field takes the balance in money', () => {
    setPref('amountUnit', 'fiat')
    const c = confirm()
    render(<NearbyConfirm c={c} />)
    fireEvent.press(all())
    expect(c.setAmount).toHaveBeenLastCalledWith(SEND_ALL_SATS)
    expect(screen.getByLabelText('Amount in USD').props.value).toBe('25')
  })

  it('the total is the balance, never the send-max amount', () => {
    const c = confirm()
    const view = render(<NearbyConfirm c={c} />)
    fireEvent.press(all())
    // the core hands the amount back
    view.rerender(<NearbyConfirm c={{ ...c, amount: SEND_ALL_SATS, canSend: true }} />)
    expect(screen.getByText('0.5 BSV')).toBeTruthy()
    expect(screen.queryByText(/20999999/)).toBeNull()
  })

  it('a figure typed afterwards is a figure again', () => {
    const c = confirm()
    render(<NearbyConfirm c={c} />)
    fireEvent.press(all())
    fireEvent.changeText(screen.getByLabelText('Amount in BSV'), '0.1')
    expect(c.setAmount).toHaveBeenLastCalledWith(10_000_000)
  })

  it('a figure they named is theirs: no way to send it all instead', () => {
    render(<NearbyConfirm c={confirm({ fixedAmount: 5000, amount: 5000, canSend: true })} />)
    expect(screen.queryByLabelText(/Send it all/)).toBeNull()
  })

  it('a token request has no send-max amount', () => {
    const c = confirm({ asset: { ticker: 'USDX', decimals: 2 }, holding: 2500n, units: 0n })
    render(<NearbyConfirm c={c} />)
    expect(screen.queryByLabelText(/Send it all/)).toBeNull()
  })
})

describe('the screens after it', () => {
  const sendItAll = () => {
    const c = confirm()
    const view = render(<NearbyConfirm c={c} />)
    fireEvent.press(all())
    view.unmount()
  }

  it('sending shows the balance on its way', () => {
    sendItAll()
    render(<NearbySendingScreen s={{ amount: SEND_ALL_SATS, recipient: { name: 'Rosa' }, presence: null }} />)
    expect(screen.queryByText(/20999999/)).toBeNull()
  })

  it('the code to scan names the balance', () => {
    sendItAll()
    render(
      <NearbyShowCodeScreen
        q={{ amount: SEND_ALL_SATS, recipient: { name: 'Rosa' }, presence: null, code: () => null, animated: false, done: jest.fn(), back: jest.fn() }}
      />
    )
    expect(screen.getByText(/0\.5 BSV/)).toBeTruthy()
    expect(screen.queryByText(/20999999/)).toBeNull()
  })

  it('a payment that failed names the balance too', () => {
    sendItAll()
    render(<NearbyFailedScreen f={{ amount: SEND_ALL_SATS, recipientName: 'Rosa', detail: 'x', retry: jest.fn(), dismiss: jest.fn() } as never} />)
    expect(screen.queryByText(/20999999/)).toBeNull()
  })
})
