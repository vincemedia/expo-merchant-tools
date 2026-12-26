// LabelPrinterPanel: each captured label is moved into place with `moveSync`
// (expo-file-system's `move` is async, and a failure there was dropped). A
// failed move tells the person, and the button comes back to try again.
import React from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react-native'

const mockCapture = jest.fn()
const mockToast = jest.fn()
const mockMoveSync = jest.fn()
const mockMove = jest.fn()

jest.mock('react-native-view-shot', () => ({ captureRef: (...a: unknown[]) => mockCapture(...a) }))
jest.mock('expo-sharing', () => ({ shareAsync: jest.fn() }))
jest.mock('../src/ui/Toast', () => ({ showToast: (...a: unknown[]) => mockToast(...a) }))
jest.mock('../src/print/LabelView', () => ({ LabelView: () => null }))
jest.mock('../src/ui/GlassButton', () => {
  const { Pressable: P, Text: T } = jest.requireActual('react-native')
  return {
    GlassButton: ({ label, loading, onPress }: { label: string; loading?: boolean; onPress: () => void }) => (
      <P onPress={onPress}>
        <T>{loading ? 'loading' : label}</T>
      </P>
    )
  }
})
jest.mock('expo-file-system', () => {
  class File {
    uri: string
    exists = false
    constructor(...parts: unknown[]) {
      const [dir, name] = parts as [string | { uri: string }, string | undefined]
      this.uri = name ? `${typeof dir === 'string' ? dir : dir.uri}/${name}` : (dir as string)
    }
    moveSync(to: { uri: string }) {
      mockMoveSync(this.uri, to.uri)
    }
    // the async one must never be used: a failure in it went nowhere
    move() {
      mockMove()
      return Promise.resolve()
    }
    delete() {}
  }
  return { File, Paths: { cache: { uri: 'file:///cache' } } }
})

import { LabelPrinterPanel } from '../src/print/LabelPrinterPanel'

const label = { fileName: 'bsv-wallet-label-1.png', title: 'Label 1', spec: {} } as never

const settle = async (ms = 0) => {
  await act(async () => {
    await jest.advanceTimersByTimeAsync(ms)
  })
}

beforeEach(() => {
  jest.useFakeTimers()
  jest.clearAllMocks()
  mockCapture.mockResolvedValue('file:///tmp/ReactNative/shot.png')
})
afterEach(() => jest.useRealTimers())

const panel = () =>
  render(<LabelPrinterPanel previews={[]} intro="intro" showPreviews={false} makeLabels={async () => [label]} />, {
    createNodeMock: () => ({})
  })

it('moves each captured label into place synchronously', async () => {
  panel()
  fireEvent.press(screen.getByText('Make labels'))
  await settle(0) // the labels drawn out of sight
  await settle(500)
  expect(mockCapture).toHaveBeenCalledTimes(1)
  expect(mockMove).not.toHaveBeenCalled()
  expect(mockMoveSync).toHaveBeenCalledWith('file:///tmp/ReactNative/shot.png', 'file:///cache/bsv-wallet-label-1.png')
  expect(screen.getByText('Your labels')).toBeTruthy()
  expect(mockToast).not.toHaveBeenCalled()
})

it('tells the person when a label cannot be moved, and lets them try again', async () => {
  mockMoveSync.mockImplementationOnce(() => {
    throw new Error('Unable to move file')
  })
  panel()
  fireEvent.press(screen.getByText('Make labels'))
  await settle(0)
  await settle(500)
  expect(mockToast).toHaveBeenCalledWith(expect.any(String), { type: 'error' })
  expect(screen.getByText('Make labels')).toBeTruthy()
  fireEvent.press(screen.getByText('Make labels'))
  await settle(0)
  await settle(500)
  expect(screen.getByText('Your labels')).toBeTruthy()
})
