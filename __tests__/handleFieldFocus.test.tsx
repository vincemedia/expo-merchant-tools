// New wallet opens with the handle ready to type over (src/handles/HandleField
// .tsx): the keyboard comes up with the sheet, and the generated handle is
// taken whole, so the first keystroke replaces it instead of landing in the
// middle of it.
import React from 'react'
import { act, render, screen } from '@testing-library/react-native'

const mockFocus = jest.fn()

jest.mock('../src/handles/flags', () => ({ PAID_HANDLES: true }))
jest.mock('../src/ui/motion', () => ({ enter: () => null, useReducedMotion: () => true }))
jest.mock('../src/ui/focusRing', () => ({ useFocusRing: () => ({ style: null, handlers: {} }) }))
jest.mock('../src/ui/TextInput', () => {
  const react = require('react')
  const { TextInput: Native } = require('react-native')
  return {
    TextInput: react.forwardRef((props: Record<string, unknown>, ref: unknown) => {
      react.useImperativeHandle(ref, () => ({ focus: mockFocus }))
      return react.createElement(Native, props)
    })
  }
})

// eslint-disable-next-line import/first
import { HandleField, useHandlePicker } from '../src/handles/HandleField'
import { inlineEnglish } from './support/inlineEnglish'

// Paid handles are held back today, which is what makes the field read-only
// (src/handles/flags.ts). Both states matter here, so the flag is the mocked
// module's own property and each test says which one it wants.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const flags: { PAID_HANDLES: boolean } = require('../src/handles/flags')

const Field = ({ autoFocus }: { autoFocus?: boolean }) => {
  const picker = useHandlePicker({ checkAvailability: async () => null })
  return <HandleField picker={picker} onSubmit={() => {}} autoFocus={autoFocus} />
}

beforeEach(() => {
  jest.useFakeTimers()
  mockFocus.mockReset()
  flags.PAID_HANDLES = true
})
afterEach(() => jest.useRealTimers())

/** Past the field's focus delay, and past the registry check the field also starts. */
const settle = async () => {
  await act(async () => void jest.advanceTimersByTime(400))
}

it('raises the keyboard once the sheet is on screen, not at mount', async () => {
  render(<Field autoFocus />)
  // the sheet is laid out off screen first and then slides up, so asking at
  // mount is asking the window that isn't there yet (src/ui/BottomSheet)
  expect(mockFocus).not.toHaveBeenCalled()
  await settle()
  expect(mockFocus).toHaveBeenCalledTimes(1)
})

it('takes the generated handle whole, so typing replaces it', async () => {
  render(<Field autoFocus />)
  expect(screen.getByLabelText('Handle').props.selectTextOnFocus).toBe(true)
  await settle()
})

it('leaves the field alone where it was not asked to focus', async () => {
  render(<Field />)
  await settle()
  expect(mockFocus).not.toHaveBeenCalled()
})

it('asks for no keyboard while the field cannot be typed in', async () => {
  flags.PAID_HANDLES = false
  render(<Field autoFocus />)
  await settle()
  expect(mockFocus).not.toHaveBeenCalled()
  expect(screen.getByLabelText('Handle').props.editable).toBe(false)
})

/**
 * The same timing workaround is now one hook (src/ui/useSheetFocus.ts),
 * because it was written twice before it was written once: a field in a
 * sheet cannot rely on `autoFocus`, and a copy of that knowledge in each
 * sheet is a copy that gets fixed in one place and not the others.
 */
describe('the sheets that need the keyboard use the one hook', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const read = (rel: string) =>
    inlineEnglish(require('fs').readFileSync(require('path').join(__dirname, '..', rel), 'utf8'))

  it.each(['src/handles/HandleField.tsx', 'wallet-routes/activity/[id].tsx'])('%s asks through useSheetFocus', file => {
    expect(read(file)).toContain('useSheetFocus(')
  })

  it('and no longer leans on autoFocus, which a Modal drops', () => {
    // prose about autoFocus is not a use of it
    const code = read('wallet-routes/activity/[id].tsx').replace(/^\s*\/\/.*$/gm, '')
    expect(code).not.toContain('autoFocus')
    expect(read('src/handles/HandleField.tsx')).not.toMatch(/\bautoFocus=\{/)
  })

  it('Add to contacts no longer calls a key an identity key at the reader', () => {
    const sheet =
      /title="Add to contacts"[\s\S]{0,400}?description="([^"]*)"/.exec(read('wallet-routes/activity/[id].tsx'))?.[1] ?? ''
    expect(sheet).toContain('recognise them next time')
    expect(sheet).not.toMatch(/identity key/i)
  })
})
