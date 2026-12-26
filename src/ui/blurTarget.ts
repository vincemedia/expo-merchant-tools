// What a sheet's frosted overlay blurs, on Android.
//
// iOS blurs whatever happens to be behind the window, so a sheet in a Modal
// gets the app underneath for free. Android's blur (expo-blur's Dimezis
// method) draws a view it is handed, and a Modal is its own window with
// nothing of the app in it -- so the overlay has to be pointed at the app's
// root by hand. app/_layout.tsx holds it; BottomSheet reads it.
//
// One ref for the app, not a context: the root mounts long before any sheet,
// and a sheet that somehow finds it empty falls back to the plain dim.
import { createRef } from 'react'
import type { View } from 'react-native'

export const appBlurTarget = createRef<View>()
