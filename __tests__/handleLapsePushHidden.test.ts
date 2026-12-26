// handle_lapse pushes while paid handles are held back (src/handles/flags.ts):
// the status is still read again, but nothing about a subscription is said and
// a tap opens nothing (with paid handles on: handleLapsePush.test.ts).
import type { PushAdapter, PushOpenedEvent } from '@bsv/expo-wallet-toolbox'
import { takeHandlesRoute, withAppRouting } from '../src/notify/pushRouting'
import { refreshHandleStatusNow } from '../src/handles/useHandleStatus'
import { showToast } from '../src/ui/Toast'

// paid handles are on in the app now; this file keeps the held-back path covered
jest.mock('../src/handles/flags', () => ({ PAID_HANDLES: false }))
jest.mock('../src/handles/useHandleStatus', () => ({ refreshHandleStatusNow: jest.fn() }))
jest.mock('../src/requests/useRequests', () => ({ checkRequestsNow: jest.fn() }))
jest.mock('../src/ui/Toast', () => ({ showToast: jest.fn() }))

const lapse = { type: 'handle_lapse', stage: 'started', handle: 'r', releaseAt: '2026-12-20T00:00:00Z', reason: 'billing' }

function adapter() {
  let foreground: (e: PushOpenedEvent) => void = () => {}
  let opened: (e: PushOpenedEvent) => void = () => {}
  const base = {
    platform: 'ios',
    onNotificationOpened: (cb: (e: PushOpenedEvent) => void) => ((opened = cb), () => {}),
    getInitialNotification: async () => null,
    onForegroundMessage: (cb: (e: PushOpenedEvent) => void) => ((foreground = cb), () => {})
  } as unknown as PushAdapter
  return { routed: withAppRouting(base), foreground: (e: PushOpenedEvent) => foreground(e), opened: (e: PushOpenedEvent) => opened(e) }
}

beforeEach(() => jest.clearAllMocks())

it('in the foreground, reads the status again and says nothing', () => {
  const a = adapter()
  const cb = jest.fn()
  a.routed.onForegroundMessage(cb)
  a.foreground({ data: lapse })
  expect(refreshHandleStatusNow).toHaveBeenCalledTimes(1)
  expect(showToast).not.toHaveBeenCalled()
  expect(cb).toHaveBeenCalledTimes(1)
})

it('a tap does not route to Handles', () => {
  const a = adapter()
  a.routed.onNotificationOpened(jest.fn())
  a.opened({ data: lapse })
  expect(takeHandlesRoute()).toBe(false)
})
