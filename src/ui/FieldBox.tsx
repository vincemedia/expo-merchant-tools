// The box a text field is drawn in. A field's visible box is a wrapper (the
// rounded card, its padding, its minimum height, a search icon beside it)
// around an input that is only as tall as its text, so on a phone a tap on the
// box but off the text landed on nothing, and the keyboard stayed down. The
// wrapper now takes the tap and hands it to the field inside, with the caret
// after the last character, as a tap past the end of the text would put it.
// Taps on the text itself, and on buttons inside the box, are theirs as before.
//
// `TextInput` (./TextInput) finds its box through the context here; a field
// outside a FieldBox is untouched.
import React, { createContext, useContext, useRef, type ReactNode } from 'react'
import { Pressable, type StyleProp, type ViewStyle, type TextInput as RNTextInput } from 'react-native'
import Animated from 'react-native-reanimated'

/** What the box needs of the field inside it; the field keeps this current. */
export interface FieldHandle {
  input: RNTextInput | null
  /** length of the text in the field, for the caret */
  length: number
  /** the field takes its text whole on focus (a handle to type over): leave that selection alone */
  selectsOnFocus: boolean
}

export const FieldBoxContext = createContext<{ current: FieldHandle } | null>(null)

/** Focus the field, caret at the end of its text. */
export function focusField(field: FieldHandle) {
  const input = field.input
  if (!input) return
  input.focus()
  if (!field.selectsOnFocus) input.setSelection?.(field.length, field.length)
}

const Box = Animated.createAnimatedComponent(Pressable)

export function FieldBox({ style, children, testID }: { style?: StyleProp<ViewStyle>; children: ReactNode; testID?: string }) {
  const field = useRef<FieldHandle>({ input: null, length: 0, selectsOnFocus: false })
  return (
    <FieldBoxContext.Provider value={field}>
      {/* not its own stop for a screen reader: the field inside is the control, with its own label */}
      <Box testID={testID} accessible={false} focusable={false} style={style} onPress={() => focusField(field.current)}>
        {children}
      </Box>
    </FieldBoxContext.Provider>
  )
}

/** For `TextInput`: the box's handle, if the field is in one. */
export function useFieldBox() {
  return useContext(FieldBoxContext)
}
