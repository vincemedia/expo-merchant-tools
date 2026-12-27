// The push simulator (app/dev-push.tsx) lists the three handle_lapse stages,
// each as "app open" and "tapped", and a press plays that stage through the
// real simulator adapter into the app's own push routing.
import React from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react-native'
import type { PushOpenedEvent } from '@bsv/expo-wallet-toolbox'
import { LAPSE_STAGES, lapseText, parseLapse } from '../src/handles/lapseText'
import { takeHandlesRoute, withAppRouting } from '../src/notify/pushRouting'
import { devPushAdapter } from '../src/notify/devPushAdapter'
import { refreshHandleStatusNow } from '../src/handles/useHandleStatus'
import { showToast } from '../src/ui/Toast'

// the screen reads this when it loads
process.env.EXPO_PUBLIC_PUSH_SIMULATE = 'true'
// eslint-disable-next-line @typescript-eslint/no-require-imports
const DevPush = require('../wallet-routes/dev-push').default as React.ComponentType

jest.mock('expo-router', () => ({ Redirect: () => null }))
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }))
const mockWallet = { managers: { permissionsManager: { getPublicKey: async () => ({ publicKey: '02aa' }) } }, adminOriginator: 'admin' }
jest.mock('@bsv/expo-wallet-toolbox', () => ({ useWallet: () => mockWallet }))
jest.mock('../src/ui/PageHeader', () => ({ PageHeader: () => null }))
jest.mock('../src/handles/useHandleStatus', () => ({ refreshHandleStatusNow: jest.fn() }))
jest.mock('../src/requests/useRequests', () => ({ checkRequestsNow: jest.fn() }))
jest.mock('../src/ui/Toast', () => ({ showToast: jest.fn() }))
// the lapse handling as it is with paid handles on (src/handles/flags.ts); off is in handleLapsePushHidden.test.ts
jest.mock('../src/handles/flags', () => ({ PAID_HANDLES: true }))

beforeEach(() => {
  jest.clearAllMocks()
  takeHandlesRoute()
})

const open = async () => {
  render(<DevPush />)
  await act(async () => void (await Promise.resolve()))
}

it('lists the three stages, each as app open and tapped', async () => {
  expect(LAPSE_STAGES).toEqual(['started', 'reminder', 'released'])
  await open()
  for (const stage of LAPSE_STAGES) {
    expect(screen.getByLabelText(`${stage}, app open`)).toBeTruthy()
    expect(screen.getByLabelText(`${stage}, tapped`)).toBeTruthy()
  }
})

it.each(LAPSE_STAGES)('%s, app open: reaches the foreground handler (status read again, stage said)', async stage => {
  const routed = withAppRouting(devPushAdapter)
  const seen: PushOpenedEvent[] = []
  const off = routed.onForegroundMessage(e => seen.push(e))
  await open()
  fireEvent.press(screen.getByLabelText(`${stage}, app open`))
  off()
  expect(seen).toHaveLength(1)
  expect(seen[0].data).toMatchObject({ type: 'handle_lapse', stage, handle: 'r' })
  expect(refreshHandleStatusNow).toHaveBeenCalledTimes(1)
  expect(showToast).toHaveBeenCalledWith(lapseText(parseLapse(seen[0].data as Record<string, unknown>)!), expect.any(Object))
})

it('tapped: lands on Settings → Handles', async () => {
  const routed = withAppRouting(devPushAdapter)
  const off = routed.onNotificationOpened(() => {})
  await open()
  fireEvent.press(screen.getByLabelText('released, tapped'))
  off()
  expect(takeHandlesRoute()).toBe(true)
})
