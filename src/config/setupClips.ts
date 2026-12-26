// The short screen recording that shows the browser setup being done.
//
// Same shape as src/config/explainerVideo.ts: a bundled file, or a hosted
// MP4 (H.264) named by an env var, with no code change either way.
//
// There is one per platform, and they show different things, because the two
// platforms ask different things of the person holding the phone:
//
//   iOS has a switch to find. Safari keeps the extension off until you turn
//   it on, the setting is four levels into Settings, and no app may link
//   there (see BrowserGuide). The clip walks that path.
//
//   Android has nothing to turn on, so its clip is not a setup guide at all:
//   it is the thing happening once, end to end. A page asks, the wallet comes
//   forward with what is being requested, you approve, and the browser comes
//   back with the payment made. That is worth showing precisely because there
//   is no setup -- what people need to know is what it looks like.
//
// What a clip has to be, to sit in this guide:
//   * square, and cut from the recording rather than fitted to it. A whole
//     phone screen shrunk into a column is a picture of a phone, not an
//     instruction: nothing on it can be read. The clip holds a square window
//     on the recording instead, and the window travels to whatever is about
//     to be touched, so a settings row is legible at the size it is shown.
//   * ringed at each tap. A screen recording has no pointer in it, so the
//     moment of contact is invisible; a ripple on the row carries it.
//   * paced by what matters: a hunt down a long list can be hurried, a tap
//     cannot. The scrolls run near double speed and the taps run at one.
//   * silent -- it is played muted and on a loop, and carries no narration
//   * no status bar: the clock and battery of whoever recorded it are noise
//   * no personal data on screen: it is the OS's Settings, not this wallet's
//   * nothing in it that exists only on a development machine. The first
//     Android cut was recorded from http://localhost:3003 -- the demo
//     harness's own origin -- and the consent sheet showed it in full, port
//     and all, for a third of the clip, in the one place a viewer looks to
//     see who is asking. It also caught the dev client's "Loading from
//     127.0.0.1:8081" banner. A clip whose whole job is to say "this is what
//     it looks like" cannot be answering "a laptop is asking". Recording from
//     a hostname means HTTPS: the bridge takes plain HTTP only from
//     localhost, as a dev exemption (the kit's README, "Plain-HTTP origins in
//     development"), so a stand-in site needs a cert the device trusts.
//   * stopped at the last tap on iOS, where the tap is the instruction. This recording was made on a
//     simulator with no extension installed, so the extensions list it opens
//     is empty -- showing that would teach the wrong thing. The clip ends on
//     the tap instead and holds there, which is also where the words take
//     over: it is the switch on the far side of that tap they describe.
import { Platform } from 'react-native'
import { appT } from '../i18n'
import type { VideoSource } from 'expo-video'

const hosted =
  Platform.OS === 'ios' ? process.env.EXPO_PUBLIC_SAFARI_SETUP_CLIP_URL : process.env.EXPO_PUBLIC_CHROME_SETUP_CLIP_URL

/** The recording for this platform, or null where there is nothing to show. */
export const SETUP_CLIP: VideoSource | null = hosted
  ? { uri: hosted }
  : Platform.OS === 'ios'
    ? require('../../assets/videos/safari-setup.mp4')
    : require('../../assets/videos/chrome-setup.mp4')

/**
 * The clips' own shape, so the frame holding one never letterboxes or crops:
 * both are 720x720, a square window travelling over a much taller recording.
 */
export const SETUP_CLIP_ASPECT = 1

/**
 * What the clip is showing, for anyone who cannot see it play. Said when it is
 * asked for, never at import, so it follows the language.
 */
export const setupClipLabel = (): string =>
  appT(Platform.OS === 'ios' ? 'prefs.setupClip.ios' : 'prefs.setupClip.android')
