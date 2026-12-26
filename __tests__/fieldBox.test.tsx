// A text field's box takes the tap (src/ui/FieldBox.tsx). On Android a field
// only took focus when the tap hit the text itself: the visible box is a
// wrapper with padding and a minimum height around an input as tall as its
// text, so a tap on the rest of the box landed on nothing.
import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react-native'
import { Pressable, Text } from 'react-native'

const mockFocus = jest.fn()
const mockSetSelection = jest.fn()

jest.mock('react-native/Libraries/Components/TextInput/TextInput', () => {
  const react = require('react')
  const { View } = require('react-native')
  const Mock = react.forwardRef((props: Record<string, unknown>, ref: unknown) => {
    react.useImperativeHandle(ref, () => ({ focus: mockFocus, setSelection: mockSetSelection }))
    return react.createElement(View, props)
  })
  return { __esModule: true, default: Mock }
})

// eslint-disable-next-line import/first
import { FieldBox } from '../src/ui/FieldBox'
// eslint-disable-next-line import/first
import { TextInput } from '../src/ui/TextInput'

beforeEach(() => {
  mockFocus.mockReset()
  mockSetSelection.mockReset()
})

it('a tap on the box, off the text, focuses the field', () => {
  render(
    <FieldBox testID="box" style={{ minHeight: 56, paddingLeft: 20 }}>
      <TextInput value="hello" onChangeText={() => {}} />
    </FieldBox>
  )
  fireEvent.press(screen.getByTestId('box'))
  expect(mockFocus).toHaveBeenCalledTimes(1)
})

it('puts the caret after the last character, not in the middle', () => {
  render(
    <FieldBox testID="box">
      <TextInput value="hello there" onChangeText={() => {}} />
    </FieldBox>
  )
  fireEvent.press(screen.getByTestId('box'))
  expect(mockSetSelection).toHaveBeenCalledWith(11, 11)
})

it('follows the text as it changes', () => {
  const { rerender } = render(
    <FieldBox testID="box">
      <TextInput value="ab" onChangeText={() => {}} />
    </FieldBox>
  )
  rerender(
    <FieldBox testID="box">
      <TextInput value="abcd" onChangeText={() => {}} />
    </FieldBox>
  )
  fireEvent.press(screen.getByTestId('box'))
  expect(mockSetSelection).toHaveBeenCalledWith(4, 4)
})

it('leaves a field that selects its text on focus selected', () => {
  render(
    <FieldBox testID="box">
      <TextInput value="generated" selectTextOnFocus onChangeText={() => {}} />
    </FieldBox>
  )
  fireEvent.press(screen.getByTestId('box'))
  expect(mockFocus).toHaveBeenCalledTimes(1)
  expect(mockSetSelection).not.toHaveBeenCalled()
})

it('is not a stop of its own for a screen reader', () => {
  render(
    <FieldBox testID="box">
      <TextInput value="" onChangeText={() => {}} accessibilityLabel="Name" />
    </FieldBox>
  )
  expect(screen.getByTestId('box').props.accessible).toBe(false)
})

it('a button inside the box keeps its own tap', () => {
  const onPaste = jest.fn()
  render(
    <FieldBox testID="box">
      <TextInput value="" onChangeText={() => {}} />
      <Pressable onPress={onPaste} accessibilityLabel="Paste">
        <Text>Paste</Text>
      </Pressable>
    </FieldBox>
  )
  fireEvent.press(screen.getByLabelText('Paste'))
  expect(onPaste).toHaveBeenCalledTimes(1)
})

it('a field outside a box is as it was', () => {
  render(<TextInput value="x" onChangeText={() => {}} />)
  expect(mockFocus).not.toHaveBeenCalled()
})

// A big amount (the vault move sheet, the contact request sheet) has no
// drawn box: a bare row of a narrow input and a unit mark. The row is the
// target, so a tap beside the figure, or on the unit, still raises the keyboard.
it('a bare amount row takes a tap beside the figure, with the caret in an empty field at 0', () => {
  render(
    <FieldBox testID="row" style={{ flexDirection: 'row', justifyContent: 'center', gap: 10 }}>
      <TextInput value="" onChangeText={() => {}} style={{ minWidth: 40, padding: 0 }} />
      <Text>BSV</Text>
    </FieldBox>
  )
  fireEvent.press(screen.getByTestId('row'))
  expect(mockFocus).toHaveBeenCalledTimes(1)
  expect(mockSetSelection).toHaveBeenCalledWith(0, 0)
})
