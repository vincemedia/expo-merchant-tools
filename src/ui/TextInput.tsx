// React Native's TextInput with the keyboard in the app's own light or dark.
// The app's theme setting overrides its windows' appearance
// (Appearance.setColorScheme in app/_layout.tsx), but iOS draws the default
// keyboard from the system's, so a light app on a dark phone got a dark
// keyboard. A field that says otherwise still wins.
//
// Inside a FieldBox it also tells the box where it is, so a tap anywhere in the
// box focuses it (./FieldBox).
import React, { forwardRef, useCallback } from 'react'
import { TextInput as RNTextInput, type TextInputProps } from 'react-native'
import { useIsDark } from '../theme'
import { useFieldBox } from './FieldBox'

export const TextInput = forwardRef<RNTextInput, TextInputProps>(function TextInput(props, ref) {
  const dark = useIsDark()
  const box = useFieldBox()
  if (box) {
    box.current.length = (props.value ?? props.defaultValue ?? '').length
    box.current.selectsOnFocus = !!props.selectTextOnFocus
  }
  const setRef = useCallback(
    (node: RNTextInput | null) => {
      if (box) box.current.input = node
      if (typeof ref === 'function') ref(node)
      else if (ref) ref.current = node
    },
    [box, ref]
  )
  return <RNTextInput keyboardAppearance={dark ? 'dark' : 'light'} {...props} ref={setRef} />
})
export type TextInput = RNTextInput
