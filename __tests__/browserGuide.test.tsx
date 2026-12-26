// The browser guide: the words that tell someone how to let a page pay from
// this wallet, the button into Settings, and the looping clip above them --
// which exists on one platform and deliberately not on the other.
import React from 'react'
import { Platform, StyleSheet } from 'react-native'
import { render } from '@testing-library/react-native'

jest.mock('../src/ui/motion', () => ({ ...jest.requireActual('../src/ui/motion'), useReducedMotion: () => true }))

// jest hoists the factory above this, so what it closes over has to be named for it
const mockPlay = jest.fn()
jest.mock('expo-video', () => {
  const { View } = jest.requireActual('react-native')
  return {
    VideoView: View,
    useVideoPlayer: (source: unknown, setup?: (p: unknown) => void) => {
      const player = { muted: false, loop: false, play: mockPlay }
      setup?.(player)
      return player
    }
  }
})

import { BrowserGuide } from '../src/browser/BrowserGuide'
import { SetupClip } from '../src/browser/SetupClip'
import { SETUP_CLIP } from '../src/config/setupClips'

// jest-expo runs this suite as iOS, so an `if (Platform.OS === 'android')`
// arm would simply never execute -- an assertion that cannot fail. The body of
// the guide reads Platform.OS at render, so the test states which platform it
// means and puts it back afterwards.
const onPlatform = <T,>(os: 'ios' | 'android', fn: () => T): T => {
  const real = Platform.OS
  Platform.OS = os
  try {
    return fn()
  } finally {
    Platform.OS = real  // restored, so later tests are unaffected
  }
}

describe('the browser guide', () => {
  test('offers the way into Settings', () => {
    expect(render(<BrowserGuide />).getByText('Open Settings')).toBeTruthy()
  })

  test('has a recording to play', () => {
    // one per platform now: iOS walks to the switch, Android plays the flow
    expect(SETUP_CLIP).not.toBeNull()
    expect(render(<SetupClip />).toJSON()).not.toBeNull()
  })

  test('tells you what to do in words, so a clip that never loads costs nothing', () => {
    // the clip shows the way there; only the words name the switch and the
    // second setting, which lives on another screen entirely
    const onIos = onPlatform('ios', () => render(<BrowserGuide />))
    expect(onIos.getByText(/switch on BSV Wallet/)).toBeTruthy()
    expect(onIos.getByText(/Always Allow/)).toBeTruthy()

    // and on Android, where the clip is the flow rather than a setup walk,
    // one line still carries it, plus the two things the clip cannot say
    const onAndroid = onPlatform('android', () => render(<BrowserGuide />))
    expect(onAndroid.getByText(/Chrome hands it over/)).toBeTruthy()
    expect(onAndroid.getByText(/may notify you/)).toBeTruthy()
    expect(onAndroid.getByText(/Chrome 142 or newer/)).toBeTruthy()
  })

  test('sets the strings iOS puts on screen apart from the prose around them', () => {
    // the point of the steps is to be matched against the phone: if the
    // weights ever collapse together, "Always Allow" stops being findable
    const { getByText } = onPlatform('ios', () => render(<BrowserGuide />))
    const weight = (t: string | RegExp) =>
      Number(StyleSheet.flatten(getByText(t, { exact: false }).props.style)?.fontWeight)
    const prose = weight(/Until you do, Safari keeps/)
    for (const ui of ['Settings › Apps › Safari › Extensions', 'BSV Wallet', 'Allow Access', 'Always Allow']) {
      expect(weight(ui)).toBeGreaterThan(prose)
    }
  })

  test('promises nothing about Safari on Android', () => {
    const { queryByText } = onPlatform('android', () => render(<BrowserGuide />))
    expect(queryByText(/Always Allow/)).toBeNull()
    expect(queryByText(/extension/i)).toBeNull()
  })

  test('says the wallet has the last word, on both', () => {
    for (const os of ['ios', 'android'] as const) {
      const { getByText } = onPlatform(os, () => render(<BrowserGuide />))
      expect(getByText(/A page can only ask\. You approve it here\./)).toBeTruthy()
    }
  })

  test('never leaves a clip playing out loud, or playing at all when motion is cut', () => {
    render(<SetupClip />)
    // reduced motion is on in this file: a loop that cannot be stopped is
    // exactly what that setting exists to prevent
    expect(mockPlay).not.toHaveBeenCalled()
  })
})
