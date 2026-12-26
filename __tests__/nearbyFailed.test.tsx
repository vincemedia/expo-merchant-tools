// The dead end of a nearby payment (src/pay/NearbyPayScreens
// NearbyFailedScreen): what it says, and which way on it offers.
//
// The core hands it only the actions the cause allows (NearbyFailed), so what
// this checks is that the screen shows exactly those and no others — above
// all that a payment this phone is holding offers saving it again and never a
// second payment.
import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react-native'
import type { NearbyFailed } from '@bsv/expo-wallet-toolbox/ui'
import { NearbyFailedScreen } from '../src/pay/NearbyPayScreens'

jest.mock('expo-router', () => ({ useRouter: () => ({ push: jest.fn(), back: jest.fn(), canGoBack: () => true, dismissTo: jest.fn() }) }))
jest.mock('@bsv/expo-wallet-toolbox', () => ({
  sounds: { paymentSend: jest.fn(), paymentReceive: jest.fn(), release: jest.fn() }
}))
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }))
jest.mock('../src/ui/BsvMark', () => ({ BsvMark: () => null }))
jest.mock('../src/ui/motion', () => ({ enter: () => null, useReducedMotion: () => true }))
jest.mock('../src/ui/haptics', () => ({ haptics: { error: jest.fn() } }))

const FUNDS =
  'Insufficient funds in the available inputs to cover the cost of the required outputs and the transaction fee (1420 more satoshis are needed, for a total of 102420).'

const failure = (over: Partial<NearbyFailed> = {}): NearbyFailed => ({
  detail: FUNDS,
  role: 'payer',
  amount: 100000,
  recipientName: 'Ana Silva',
  retry: jest.fn(),
  cancel: jest.fn(),
  ...over,
  cause: over.cause ?? 'insufficient-funds'
})

describe('what it says', () => {
  it('the cause in a few words, not the core’s sentence', () => {
    render(<NearbyFailedScreen f={failure()} />)
    expect(screen.getByText('Not enough BSV')).toBeTruthy()
    expect(screen.queryByText(/available inputs/)).toBeNull()
  })

  it('what the payment was for, and who it was for', () => {
    render(<NearbyFailedScreen f={failure()} />)
    expect(screen.getByText('0.001 BSV to Ana Silva')).toBeTruthy()
  })

  it('a token payment in its own figure', () => {
    render(<NearbyFailedScreen f={failure({ amount: 0, amountText: '25.00 USDX', asset: { ticker: 'USDX', decimals: 2 } })} />)
    expect(screen.getByText('25.00 USDX to Ana Silva')).toBeTruthy()
    expect(screen.getByText('Not enough USDX')).toBeTruthy()
  })

  it('follows the cause code, not the words of the core’s sentence', () => {
    // a German sentence that the old text match did not know
    render(<NearbyFailedScreen f={failure({ detail: 'Nicht genug Guthaben.' })} />)
    expect(screen.getByText('Not enough BSV')).toBeTruthy()
    screen.unmount()
    // a sentence that reads as a short balance, with a code that says otherwise
    render(<NearbyFailedScreen f={failure({ cause: 'too-large' })} />)
    expect(screen.getByText('Too big for a code')).toBeTruthy()
    expect(screen.queryByText('Not enough BSV')).toBeNull()
  })

  it('says a payee that could not save it refused it, and does not say this phone holds it', () => {
    render(
      <NearbyFailedScreen
        f={failure({ cause: 'declined', declineReason: 'save_failed', detail: 'The recipient couldn’t save the payment. Nothing was sent — try again.' })}
      />
    )
    expect(screen.getByText('They didn’t accept it')).toBeTruthy()
    expect(screen.queryByText('Not saved yet')).toBeNull()
  })

  it('says nothing about a figure where the payment never had one', () => {
    render(<NearbyFailedScreen f={failure({ amount: 0, recipientName: undefined })} />)
    expect(screen.queryByText(/BSV to/)).toBeNull()
  })
})

describe('the way on', () => {
  it('is trying again, and it is the one gold button', () => {
    const retry = jest.fn()
    render(<NearbyFailedScreen f={failure({ retry })} />)
    fireEvent.press(screen.getByTestId('nearby-failed-retry'))
    expect(retry).toHaveBeenCalled()
    expect(screen.getByLabelText('Try again')).toBeTruthy()
  })

  it('is saving again where a payment is in hand, and never a second payment', () => {
    const retrySave = jest.fn()
    render(<NearbyFailedScreen f={failure({ cause: 'unsaved', detail: 'The wallet isn’t ready yet.', retry: undefined, retrySave })} />)
    expect(screen.queryByLabelText('Try again')).toBeNull()
    fireEvent.press(screen.getByTestId('nearby-failed-retry'))
    expect(retrySave).toHaveBeenCalled()
  })

  it('offers Settings only where the fix is there', () => {
    render(<NearbyFailedScreen f={failure()} />)
    expect(screen.queryByLabelText('Open Settings')).toBeNull()
    screen.unmount()
    const openSettings = jest.fn()
    render(<NearbyFailedScreen f={failure({ cause: 'network-permission', detail: 'Local Network access is off.', openSettings })} />)
    fireEvent.press(screen.getByLabelText('Open Settings'))
    expect(openSettings).toHaveBeenCalled()
  })

  it('offers the code and the wallet check only where the core does', () => {
    const showCode = jest.fn()
    const checkWallet = jest.fn()
    render(<NearbyFailedScreen f={failure({ showCode, checkWallet })} />)
    fireEvent.press(screen.getByLabelText('Show a code instead'))
    fireEvent.press(screen.getByLabelText('Check your wallet'))
    expect(showCode).toHaveBeenCalled()
    expect(checkWallet).toHaveBeenCalled()
  })

  it('leaves without trying, from the button or the header', () => {
    const cancel = jest.fn()
    render(<NearbyFailedScreen f={failure({ cancel })} />)
    fireEvent.press(screen.getByLabelText('Not now'))
    expect(cancel).toHaveBeenCalledTimes(1)
    fireEvent.press(screen.getByLabelText('Back'))
    expect(cancel).toHaveBeenCalledTimes(2)
  })
})
