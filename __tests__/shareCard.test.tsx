// useShareCard: the Send done screen's "Share" and the activity detail's
// "Share this payment". The card is captured once it's laid out and its images
// are in, moved into place (synchronously: `move` is async), named so no
// two pictures share a path, retried before the person is told, and the real
// error is kept in the log.
import React from 'react'
import { Image, Text } from 'react-native'
import { act, fireEvent, render, screen } from '@testing-library/react-native'

const mockCapture = jest.fn()
const mockShare = jest.fn()
const mockToast = jest.fn()
const mockMoveSync = jest.fn()
const mockDelete = jest.fn()
const mockMove = jest.fn()
const mockMade: string[] = []

jest.mock('react-native-view-shot', () => ({ captureRef: (...a: unknown[]) => mockCapture(...a) }))
jest.mock('expo-sharing', () => ({ shareAsync: (...a: unknown[]) => mockShare(...a) }))
jest.mock('../src/ui/Toast', () => ({ showToast: (...a: unknown[]) => mockToast(...a) }))
jest.mock('../src/activity/PaymentCard', () => ({ PaymentCard: () => null }))
jest.mock('expo-file-system', () => {
  class File {
    uri: string
    name: string
    constructor(...parts: unknown[]) {
      const [dir, name] = parts as [string | { uri: string }, string | undefined]
      this.uri = name ? `${typeof dir === 'string' ? dir : dir.uri}/${name}` : (dir as string)
      this.name = this.uri.split('/').pop() as string
    }
    moveSync(to: { uri: string }) {
      mockMoveSync(this.uri, to.uri)
      mockMade.push(to.uri)
    }
    // the async one must never be used: it's what the share sheet raced
    move() {
      mockMove()
      return Promise.resolve()
    }
    delete() {
      mockDelete(this.uri)
    }
  }
  return { File, Paths: { cache: { uri: 'file:///cache' } } }
})

import { cardFileName, useShareCard } from '../src/activity/shareCard'

const tx = { id: '2026-12-01T10:11:12.000Z', createdAt: '2026-12-01T10:11:12.000Z', title: 'Ana', sats: -1000 } as never
const card = { tx, who: 'Ana' } as never

let api: ReturnType<typeof useShareCard>
function Probe() {
  api = useShareCard()
  return (
    <>
      <Text>{api.sharing ? 'busy' : 'idle'}</Text>
      {api.offstage}
    </>
  )
}

// the card laid out, as the device reports it
const layOut = () => {
  const view = screen.UNSAFE_getByProps({ collapsable: false })
  fireEvent(view, 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 360, height: 360 } } })
}
const settle = async (ms = 0) => {
  await act(async () => {
    await jest.advanceTimersByTimeAsync(ms)
  })
}

let warn: jest.SpyInstance
beforeEach(() => {
  jest.useFakeTimers()
  jest.clearAllMocks()
  mockMade.length = 0
  let n = 0
  mockCapture.mockImplementation(async () => `/tmp/ReactNative/shot-${++n}.png`)
  mockShare.mockResolvedValue(undefined)
  warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
  ;(global as { requestAnimationFrame: unknown }).requestAnimationFrame = (cb: (t: number) => void) =>
    setTimeout(() => cb(0), 16) as unknown as number
})
afterEach(() => {
  warn.mockRestore()
  jest.useRealTimers()
})

describe('cardFileName', () => {
  it('differs for every capture of a payment whose row has no txid', () => {
    expect(cardFileName(tx, 'a1')).not.toBe(cardFileName(tx, 'b1'))
    expect(cardFileName(tx, 'a1')).toMatch(/^bitcoinsv-payment-2026-12-01-2026-12--a1\.png$/)
  })
})

describe('useShareCard', () => {
  it('captures only after the card is laid out and painted, not on a fixed timer', async () => {
    render(<Probe />)
    act(() => api.share(card))
    await settle(1000)
    expect(mockCapture).not.toHaveBeenCalled()
    layOut()
    await settle(0)
    expect(mockCapture).not.toHaveBeenCalled() // the paint frame
    await settle(40)
    expect(mockCapture).not.toHaveBeenCalled() // the images' floor
    await settle(300)
    expect(mockCapture).toHaveBeenCalledTimes(1)
  })

  it('fetches the avatar before capturing, and never waits past the cap for it', async () => {
    let done: (v: boolean) => void = () => {}
    const spy = jest.spyOn(Image, 'prefetch').mockImplementation(() => new Promise<boolean>(r => (done = r)))
    render(<Probe />)
    act(() => api.share({ tx, who: 'Ana', avatarUrl: 'https://x/a.png' } as never))
    layOut()
    await settle(1000)
    expect(spy).toHaveBeenCalledWith('https://x/a.png')
    expect(mockCapture).not.toHaveBeenCalled()
    done(true)
    await settle(10)
    expect(mockCapture).toHaveBeenCalledTimes(1)
    spy.mockImplementation(() => new Promise<boolean>(() => {}))
    await settle(1000)
    act(() => api.share({ tx, who: 'Ana', avatarUrl: 'https://x/b.png' } as never))
    layOut()
    await settle(3000)
    expect(mockCapture).toHaveBeenCalledTimes(2)
    spy.mockRestore()
  })

  it('moves the file in place before the share sheet is handed its path', async () => {
    render(<Probe />)
    act(() => api.share(card))
    layOut()
    await settle(400)
    expect(mockMove).not.toHaveBeenCalled()
    expect(mockMoveSync).toHaveBeenCalledTimes(1)
    expect(mockShare).toHaveBeenCalledTimes(1)
    expect(mockShare.mock.calls[0][0]).toBe(mockMade[0])
    expect(mockMoveSync.mock.invocationCallOrder[0]).toBeLessThan(mockShare.mock.invocationCallOrder[0])
    expect(mockToast).not.toHaveBeenCalled()
    expect(screen.getByText('idle')).toBeTruthy()
  })

  it('gives each capture its own file name, and puts the previous picture away', async () => {
    render(<Probe />)
    for (let i = 0; i < 3; i++) {
      act(() => api.share(card))
      layOut()
      await settle(400)
      await settle(5) // distinct Date.now() between shares
    }
    expect(mockShare).toHaveBeenCalledTimes(3)
    expect(new Set(mockMade).size).toBe(3)
    expect(mockDelete).toHaveBeenCalledTimes(2)
    expect(mockDelete).toHaveBeenNthCalledWith(1, mockMade[0])
    expect(mockToast).not.toHaveBeenCalled()
  })

  it('retries a failed capture before telling the person, and keeps the real error', async () => {
    const boom = new Error('drawViewHierarchyInRect was not successful')
    mockCapture.mockRejectedValueOnce(boom).mockRejectedValueOnce(boom)
    render(<Probe />)
    act(() => api.share(card))
    layOut()
    await settle(1500)
    expect(mockCapture).toHaveBeenCalledTimes(3)
    expect(mockShare).toHaveBeenCalledTimes(1)
    expect(mockToast).not.toHaveBeenCalled()
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('capture 1'), boom)
  })

  it('toasts after the last try fails, with the real error in the log, and can be tried again', async () => {
    const boom = new Error('viewshot unknown error')
    mockCapture.mockRejectedValue(boom)
    render(<Probe />)
    act(() => api.share(card))
    layOut()
    await settle(2500)
    expect(mockCapture).toHaveBeenCalledTimes(3)
    expect(mockShare).not.toHaveBeenCalled()
    expect(mockToast).toHaveBeenCalledWith('The picture couldn’t be made. Try again.', { type: 'error' })
    expect(warn).toHaveBeenCalledWith(expect.any(String), boom)
    expect(screen.getByText('idle')).toBeTruthy()
    mockCapture.mockReset().mockResolvedValue('/tmp/ReactNative/ok.png')
    act(() => api.share(card))
    layOut()
    await settle(400)
    expect(mockShare).toHaveBeenCalledTimes(1)
  })

  it('still captures if the layout never reports', async () => {
    render(<Probe />)
    act(() => api.share(card))
    await settle(2000)
    expect(mockCapture).toHaveBeenCalledTimes(1)
    expect(mockShare).toHaveBeenCalledTimes(1)
  })

  it('shares once when the layout reports after the fallback has started', async () => {
    let release: (v: string) => void = () => {}
    mockCapture.mockImplementationOnce(() => new Promise<string>(r => (release = r)))
    render(<Probe />)
    act(() => api.share(card))
    await settle(1600)
    layOut()
    await settle(400)
    release('/tmp/ReactNative/slow.png')
    await settle(400)
    expect(mockCapture).toHaveBeenCalledTimes(1)
    expect(mockShare).toHaveBeenCalledTimes(1)
  })
})
