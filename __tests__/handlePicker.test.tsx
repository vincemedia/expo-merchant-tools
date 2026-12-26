// The handle field's state (src/handles/HandleField.tsx), shared by New wallet
// and Profile's Get / Change handle: a free generated handle to start, the
// registry asked after a pause, and the wallet's own handle never offered
// back to it.
import { act, renderHook } from '@testing-library/react-native'
import { useHandlePicker } from '../src/handles/HandleField'
import { isGeneratedPattern } from '../src/handles/generator'

// the field's own look isn't under test
jest.mock('../src/ui/motion', () => ({ enter: () => null, useReducedMotion: () => true }))
jest.mock('../src/ui/focusRing', () => ({ useFocusRing: () => ({ style: null, handlers: {} }) }))

beforeEach(() => jest.useFakeTimers())
afterEach(() => jest.useRealTimers())

const settle = () => act(async () => void jest.advanceTimersByTime(500))

it('starts on a free generated handle, ready once the registry says it’s free', async () => {
  const checkAvailability = jest.fn(async () => ({ kind: 'available' }))
  const { result } = renderHook(() => useHandlePicker({ checkAvailability }))
  expect(isGeneratedPattern(result.current.handle)).toBe(true)
  expect(result.current.ready).toBe(false)
  await settle()
  expect(checkAvailability).toHaveBeenCalledWith(result.current.handle)
  expect(result.current.check).toEqual({ ok: true, kind: 'generated' })
  expect(result.current.ready).toBe(true)
})

it('won’t offer the wallet’s own handle', async () => {
  const checkAvailability = jest.fn(async () => ({ kind: 'available' }))
  const { result } = renderHook(() => useHandlePicker({ checkAvailability, current: 'dave' }))
  act(() => result.current.setText('dave'))
  await settle()
  expect(result.current.isCurrent).toBe(true)
  expect(result.current.ready).toBe(false)
  expect(checkAvailability).not.toHaveBeenCalledWith('dave')
})

it('with paid handles held back, a custom handle is never ready', async () => {
  const checkAvailability = jest.fn(async () => ({ kind: 'available' }))
  const { result } = renderHook(() => useHandlePicker({ checkAvailability, paidHandles: false }))
  act(() => result.current.setText('daveo'))
  await settle()
  expect(result.current.check).toMatchObject({ ok: true, kind: 'custom' })
  expect(result.current.ready).toBe(false)
})

it('with paid handles held back, a taken generated handle offers no custom name', async () => {
  const checkAvailability = jest.fn(async () => ({ kind: 'unavailable', reason: 'taken' }))
  const { result } = renderHook(() => useHandlePicker({ checkAvailability, paidHandles: false }))
  await settle()
  expect(result.current.availability).toMatchObject({ state: 'taken' })
  expect(result.current.availability.suggestion).toBeUndefined()
})

it('prices a custom handle, and holds back a taken one (paid handles on)', async () => {
  const checkAvailability = jest.fn(async (h: string) => (h === 'dave' ? { kind: 'unavailable', reason: 'taken' } : { kind: 'available' }))
  const { result } = renderHook(() => useHandlePicker({ checkAvailability, current: 'sneakyotter07', paidHandles: true }))
  act(() => result.current.setText('dave'))
  await settle()
  expect(result.current.check).toMatchObject({ ok: true, kind: 'custom' })
  expect(result.current.availability).toMatchObject({ state: 'taken', suggestion: 'thedave' })
  expect(result.current.ready).toBe(false)
  act(() => result.current.setText('daveo'))
  await settle()
  expect(result.current.ready).toBe(true)
})

it('rerolls twice, never back to the handle the wallet has', () => {
  const onReroll = jest.fn()
  const { result } = renderHook(() => useHandlePicker({ checkAvailability: async () => null, current: 'sneakyotter07', onReroll }))
  const first = result.current.handle
  act(() => result.current.reroll())
  act(() => result.current.reroll())
  act(() => result.current.reroll())
  expect(onReroll).toHaveBeenCalledTimes(2)
  expect(result.current.rollsLeft).toBe(0)
  expect(result.current.handle).not.toBe(first)
  expect(result.current.handle).not.toBe('sneakyotter07')
})
