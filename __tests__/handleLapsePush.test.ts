// handle_lapse pushes (src/notify/pushRouting.ts): a data block becomes an
// event, an open app reads the status again and says the stage, a tap lands on
// Settings → Handles (the push simulator screen is in devPushSimulator.test.tsx).
import type { PushAdapter, PushOpenedEvent } from '@bsv/expo-wallet-toolbox'
import { takeHandlesRoute, withAppRouting } from '../src/notify/pushRouting'
import { lapseText, parseLapse } from '../src/handles/lapseText'
import { refreshHandleStatusNow } from '../src/handles/useHandleStatus'
import { showToast } from '../src/ui/Toast'

jest.mock('../src/handles/useHandleStatus', () => ({ refreshHandleStatusNow: jest.fn() }))
jest.mock('../src/requests/useRequests', () => ({ checkRequestsNow: jest.fn() }))
jest.mock('../src/ui/Toast', () => ({ showToast: jest.fn() }))
// the lapse handling as it is with paid handles on (src/handles/flags.ts); off is in handleLapsePushHidden.test.ts
jest.mock('../src/handles/flags', () => ({ PAID_HANDLES: true }))

const data = (stage: string, over: Record<string, string> = {}) => ({
  type: 'handle_lapse',
  stage,
  handle: 'r',
  releaseAt: '2026-12-20T00:00:00Z',
  fallback: 'ableotter07',
  reason: 'billing',
  recipient: '02aa',
  ...over
})

function adapter() {
  let foreground: (e: PushOpenedEvent) => void = () => {}
  let opened: (e: PushOpenedEvent) => void = () => {}
  const base = {
    platform: 'ios',
    getPermission: async () => 'granted',
    requestPermission: async () => 'granted',
    getToken: async () => 't',
    onTokenRefresh: () => () => {},
    onNotificationOpened: (cb: (e: PushOpenedEvent) => void) => ((opened = cb), () => {}),
    getInitialNotification: async () => null,
    onForegroundMessage: (cb: (e: PushOpenedEvent) => void) => ((foreground = cb), () => {}),
    openSettings: async () => {}
  } as unknown as PushAdapter
  return { routed: withAppRouting(base), foreground: (e: PushOpenedEvent) => foreground(e), opened: (e: PushOpenedEvent) => opened(e) }
}

beforeEach(() => {
  jest.clearAllMocks()
  takeHandlesRoute()
})

describe('parseLapse', () => {
  it('turns the data block into an event', () => {
    expect(parseLapse(data('started'))).toEqual({
      stage: 'started',
      handle: 'r',
      releaseAt: '2026-12-20T00:00:00Z',
      fallback: 'ableotter07',
      reason: 'billing'
    })
  })
  it('ignores an unknown stage, another kind of push, and no handle', () => {
    expect(parseLapse(data('exploded'))).toBeNull()
    expect(parseLapse({ messageBox: 'payment_inbox' })).toBeNull()
    expect(parseLapse(data('started', { handle: '' }))).toBeNull()
    expect(parseLapse(undefined)).toBeNull()
  })
  it('says each stage in words', () => {
    expect(lapseText(parseLapse(data('started'))!)).toMatch(/^@r needs a payment\. Update your payment details in .+ by .+ to keep it\.$/)
    expect(lapseText(parseLapse(data('started', { reason: 'canceled' }))!)).toMatch(/^@r is yours until .+\. Renew in .+ to keep it\.$/)
    expect(lapseText(parseLapse(data('reminder'))!)).toMatch(/^@r is released on .+\.$/)
    expect(lapseText(parseLapse(data('released'))!)).toMatch(/^@r was released\. This wallet is now @ableotter07\. You can buy @r back until .+\.$/)
  })
})

describe('routing', () => {
  it('in the foreground, reads the status again and says the stage', () => {
    const a = adapter()
    const cb = jest.fn()
    a.routed.onForegroundMessage(cb)
    a.foreground({ data: data('reminder') })
    expect(refreshHandleStatusNow).toHaveBeenCalledTimes(1)
    expect(showToast).toHaveBeenCalledWith(lapseText(parseLapse(data('reminder'))!), expect.any(Object))
    // and still reaches the core
    expect(cb).toHaveBeenCalledTimes(1)
  })

  it('ignores an unknown stage', () => {
    const a = adapter()
    a.routed.onForegroundMessage(jest.fn())
    a.foreground({ data: data('exploded') })
    expect(refreshHandleStatusNow).not.toHaveBeenCalled()
    expect(showToast).not.toHaveBeenCalled()
  })

  it('a tap routes to Handles, once', () => {
    const a = adapter()
    const cb = jest.fn()
    a.routed.onNotificationOpened(cb)
    a.opened({ data: data('released') })
    expect(cb).toHaveBeenCalledTimes(1)
    expect(takeHandlesRoute()).toBe(true)
    expect(takeHandlesRoute()).toBe(false)
  })

  it('a tap on another push leaves Handles alone', () => {
    const a = adapter()
    a.routed.onNotificationOpened(jest.fn())
    a.opened({ data: { messageBox: 'payment_inbox' } })
    expect(takeHandlesRoute()).toBe(false)
  })
})
