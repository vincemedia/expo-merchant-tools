// The lapse screens: Home's card for an ending or troubled paid handle, the
// once-only notice after a release, and Settings → Handles' pill.
import React from 'react'
import { Linking } from 'react-native'
import { act, fireEvent, render, screen } from '@testing-library/react-native'
import { LapseCard } from '../src/handles/LapseCard'
import { ReleasedNotice } from '../src/handles/ReleasedNotice'
import { MANAGE_URL } from '../src/handles/store'
import { dayOf, phaseOf, pillFor, type HandleStatus } from '../src/handles/status'
import { getPrefs, setPref } from '../src/state/prefs'

const NOW = new Date('2026-12-01T12:00:00Z')
const sub = (state: string, reason: 'billing' | 'canceled' = 'billing') => ({
  state,
  expiresAt: '2026-12-20T00:00:00Z',
  releaseAt: '2026-12-20T00:00:00Z',
  reason,
  store: 'app-store'
})
const status = (state: string, reason: 'billing' | 'canceled' = 'billing'): HandleStatus => ({
  handle: 'r',
  paid: true,
  fallback: 'ableotter07',
  subscription: sub(state, reason)
})
const lapsed = { handle: 'r', releasedAt: '2026-11-25T00:00:00Z', heldUntil: '2026-12-09T00:00:00Z' }
const released: HandleStatus = { handle: 'ableotter07', paid: false, fallback: 'ableotter07', lapsed }

const card = (s: HandleStatus, onClaimAgain = jest.fn()) => render(<LapseCard status={s} phase={phaseOf(s, NOW)} onClaimAgain={onClaimAgain} />)

beforeEach(() => {
  jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined as never)
  setPref('lapseSeen', [])
})
afterEach(() => jest.restoreAllMocks())

describe('Home card', () => {
  it('payment problem: the handle, the release date and a button to the store', () => {
    card(status('grace'))
    expect(screen.getByText('@r needs a payment')).toBeTruthy()
    expect(screen.getByText(new RegExp(`by ${dayOf('2026-12-20T00:00:00Z')}`))).toBeTruthy()
    fireEvent.press(screen.getByLabelText('Update payment'))
    expect(Linking.openURL).toHaveBeenCalledWith(MANAGE_URL)
  })

  it.each(['revoked', 'wrong_tier'])('%s: the same card as a payment problem', state => {
    card(status(state))
    expect(screen.getByText('@r needs a payment')).toBeTruthy()
    fireEvent.press(screen.getByLabelText('Update payment'))
    expect(Linking.openURL).toHaveBeenCalledWith(MANAGE_URL)
  })

  it('ending: the handle, the date and a button to the store', () => {
    card(status('canceled', 'canceled'))
    expect(screen.getByText(`@r ends on ${dayOf('2026-12-20T00:00:00Z')}`)).toBeTruthy()
    fireEvent.press(screen.getByLabelText('Renew subscription'))
    expect(Linking.openURL).toHaveBeenCalledWith(MANAGE_URL)
  })

  it('shows no card for a subscription the store has not confirmed yet', () => {
    card(status('pending'))
    expect(screen.queryByTestId('lapse-card')).toBeNull()
    screen.unmount()
    card({ handle: null, paid: false, subscription: sub('pending') })
    expect(screen.queryByTestId('lapse-card')).toBeNull()
  })

  it('shows no card for a free or a paid handle', () => {
    card({ handle: 'sneakyotter07', paid: false })
    expect(screen.queryByTestId('lapse-card')).toBeNull()
    screen.unmount()
    card(status('active'))
    expect(screen.queryByTestId('lapse-card')).toBeNull()
  })

  it('paid, no handle: claim it again when it was released, the store link otherwise', () => {
    const onClaimAgain = jest.fn()
    const again: HandleStatus = { handle: 'ableotter07', paid: false, subscription: sub('active'), lapsed }
    card(again, onClaimAgain)
    fireEvent.press(screen.getByLabelText('Claim @r again'))
    expect(onClaimAgain).toHaveBeenCalledWith('r')
    screen.unmount()

    card({ handle: null, paid: false, subscription: sub('active') })
    fireEvent.press(screen.getByLabelText('Manage subscription'))
    expect(Linking.openURL).toHaveBeenCalledWith(MANAGE_URL)
  })
})

describe('Released notice', () => {
  it('says what happened with the old handle, the present one and the end of the hold, and buys it back', () => {
    const onBuyBack = jest.fn()
    render(<ReleasedNotice status={released} phase={phaseOf(released, NOW)} onBuyBack={onBuyBack} />)
    expect(screen.getByText('@r was released')).toBeTruthy()
    expect(screen.getByText(/now @ableotter07/)).toBeTruthy()
    expect(screen.getByText(new RegExp(`Until ${dayOf(lapsed.heldUntil)}`))).toBeTruthy()
    fireEvent.press(screen.getByLabelText('Buy @r back'))
    expect(onBuyBack).toHaveBeenCalledWith('r')
  })

  it('shows once per release, keyed by releasedAt', () => {
    const view = render(<ReleasedNotice status={released} phase="released" onBuyBack={jest.fn()} />)
    fireEvent.press(screen.getByLabelText('Got it'))
    expect(getPrefs().lapseSeen).toEqual([lapsed.releasedAt])
    expect(screen.queryByTestId('released-notice')).toBeNull()
    view.unmount()
    // opened again: still not shown
    render(<ReleasedNotice status={released} phase="released" onBuyBack={jest.fn()} />)
    expect(screen.queryByTestId('released-notice')).toBeNull()
  })

  it('shows again for a later release', () => {
    act(() => setPref('lapseSeen', [lapsed.releasedAt]))
    const later: HandleStatus = { ...released, lapsed: { ...lapsed, releasedAt: '2027-02-01T00:00:00Z', heldUntil: '2027-02-15T00:00:00Z' } }
    render(<ReleasedNotice status={later} phase="released" onBuyBack={jest.fn()} />)
    expect(screen.getByTestId('released-notice')).toBeTruthy()
  })

  it('shows nothing outside the released phase', () => {
    render(<ReleasedNotice status={status('active')} phase="paid" onBuyBack={jest.fn()} />)
    expect(screen.queryByTestId('released-notice')).toBeNull()
  })
})

describe('Settings → Handles pill', () => {
  it('reads Free, Paid with the renewal date, Ends on a date, Payment problem', () => {
    const word = (s: HandleStatus) => pillFor(s, phaseOf(s, NOW))
    expect(word({ handle: 'sneakyotter07', paid: false })).toBe('Free')
    expect(word(status('active'))).toBe(`Paid, renews ${dayOf('2026-12-20T00:00:00Z')}`)
    expect(word(status('canceled', 'canceled'))).toBe(`Ends ${dayOf('2026-12-20T00:00:00Z')}`)
    expect(word(status('grace'))).toBe('Payment problem')
    expect(word(status('revoked'))).toBe('Payment problem')
    expect(word(status('wrong_tier'))).toBe('Payment problem')
    expect(word(status('pending'))).toBe('Free')
  })
})
