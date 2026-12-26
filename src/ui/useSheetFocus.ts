// Getting the keyboard up with a sheet.
//
// A TextInput's own `autoFocus` is asked for the moment it mounts, and inside
// a Modal that can be before the window holding it is on screen — iOS drops
// the request when that happens. src/ui/BottomSheet compounds it: the sheet
// is laid out off screen at opacity 0 and only then slides up, so at mount
// there is nothing for the keyboard to rise against.
//
// So the field asks for itself, once the sheet is really there. Early in the
// slide rather than after it, so the keyboard comes up with the sheet instead
// of shoving a settled one upwards.
//
// One hook rather than one per sheet: this was written twice before it was
// written once (src/handles/HandleField.tsx, the Add to contacts sheet in
// app/activity/[id].tsx), and a timing workaround copied around is a timing
// workaround that gets fixed in one place and not the others.
import { useEffect, type RefObject } from 'react'
import type { TextInput } from 'react-native'

/** Long enough for the Modal to be on screen before the field asks for the keyboard. */
export const SHEET_FOCUS_DELAY = 250

/**
 * Focus `ref` shortly after mount, while `when` holds.
 *
 * `when` is for a field that is only sometimes the one to start in — a
 * read-only field, a step that is not the first. False, nothing is asked for
 * and the keyboard stays down.
 */
export function useSheetFocus(ref: RefObject<TextInput | null>, when = true): void {
  useEffect(() => {
    if (!when) return
    const t = setTimeout(() => ref.current?.focus(), SHEET_FOCUS_DELAY)
    return () => clearTimeout(t)
  }, [ref, when])
}
