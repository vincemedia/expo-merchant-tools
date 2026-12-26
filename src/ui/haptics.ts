// The app's haptics: the toolbox's vocabulary, with its two light taps given
// an Android voice.
//
// @bsv/expo-wallet-toolbox's `haptics` (core/hooks/useHaptics) maps success,
// warning and error to the Vibrator on both platforms, but `tap` and `confirm`
// are iOS-only -- on Android they do nothing, so a switch or a pull to refresh
// is felt on one platform and not the other. Android has its own feedback
// constants for exactly these: performAndroidHapticsAsync reads the phone's
// touch-feedback setting, is the API Google recommends over the Vibrator, and
// needs no VIBRATE permission.
//
// expo-haptics is required lazily on first call, as the toolbox does, so a
// host that never asks for a haptic never loads the native module.
import { Platform } from 'react-native'
import { haptics as core } from '@bsv/expo-wallet-toolbox'

type HapticsModule = typeof import('expo-haptics')

let mod: HapticsModule | null | undefined

function load(): HapticsModule | null {
  if (mod !== undefined) return mod
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    mod = require('expo-haptics') as HapticsModule
  } catch {
    mod = null
  }
  return mod
}

/** One of Android's own feedback constants, if this is Android and it loads. */
function androidTick(pick: (h: HapticsModule) => HapticsModule['AndroidHaptics'][keyof HapticsModule['AndroidHaptics']]) {
  const h = load()
  if (!h) return false
  h.performAndroidHapticsAsync(pick(h)).catch(() => {})
  return true
}

export const haptics = {
  ...core,
  /** a selection registered: a switch, a chip, a step of a picker */
  tap: () => {
    if (Platform.OS !== 'android') return core.tap()
    androidTick(h => h.AndroidHaptics.Clock_Tick)
  },
  /** an action taken, lighter than an outcome: a pull to refresh, a long press */
  confirm: () => {
    if (Platform.OS !== 'android') return core.confirm()
    androidTick(h => h.AndroidHaptics.Context_Click)
  }
} as const
