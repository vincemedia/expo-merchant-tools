// Live payments (the core's direct pay, over @bsv/webrtpay): the
// RTCPeerConnection they dial with. On a phone that's react-native-webrtc's,
// made acceptable to webrtpay by withReactNativeDataChannels (an unset
// data-channel limit reads -1 on Android and 65535 on iOS). Only data
// channels are used: no camera, no microphone, so none of their permissions.
//
// Read lazily, and undefined when this build has no WebRTC: a dev client built
// before react-native-webrtc was added would otherwise fail at launch. With no
// constructor, live payments stay off and every payment takes the message box.
import { NativeModules, Platform } from 'react-native'
import { withReactNativeDataChannels } from '@bsv/expo-wallet-toolbox'

export function livePeerConnection(): unknown {
  if (Platform.OS === 'web') return (globalThis as { RTCPeerConnection?: unknown }).RTCPeerConnection
  // react-native-webrtc only throws for a null module; a build without it has none at all
  if (!NativeModules.WebRTCModule) {
    console.warn('[livePay] No WebRTC in this build; live payments are off')
    return undefined
  }
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { RTCPeerConnection } = require('react-native-webrtc') as typeof import('react-native-webrtc')
    // an EventTarget at runtime (event-target-shim); its typings leave the listener methods out
    return withReactNativeDataChannels(RTCPeerConnection as unknown as Parameters<typeof withReactNativeDataChannels>[0])
  } catch (error) {
    console.warn('[livePay] No WebRTC in this build; live payments are off:', error instanceof Error ? error.message : String(error))
    return undefined
  }
}
