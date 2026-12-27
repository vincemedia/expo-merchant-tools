// Same adapter as the existing app's app/+native-intent.ts. Imported from the
// specific module, not the toolbox barrel: this early-startup file must not
// pull in native-only UI dependencies.
import { resolveNativeIntent } from '@bsv/expo-wallet-toolbox/core/pay/rails/nativeIntent'
import { resolveWebLink } from '../src/links/webLinks'
import { LINK_DOMAIN } from '../src/links/linkDomain'
import { isSliceLink, setPendingSlice, sliceFromLink } from '../src/restore/sliceLink'
import legacyApp from '../legacy-app.json'

// The existing app's schemes (bsv-wallet, bsv-browser), whose identity this
// app took over (app.config.js). peerpay: goes to Pay (below). Kept in step
// with app.config.js `scheme` by __tests__/isolation.test.js.
export const walletSchemes = ['bsv-wallet', 'bsv-browser']

// expo-dev-client opens a development build with
// `<scheme>://expo-development-client/?url=<metro>`. That link is for the dev
// launcher, not a wallet route; without this it lands on "Unmatched Route".
const DEV_CLIENT_LINK = /^[a-z][a-z0-9+.-]*:\/\/expo-development-client\b/i

// The Safari bridge's handoff link, `<bundle id>://bridge?v=1&n=<nonce>` (the scheme the bridge plugin
// registers, derived from the bundle id like app.config.js does). It is a doorbell, not a route: the
// kit's SafariBridgeHost reads it from Linking and drains the request queue, so the router shows Home.
const BRIDGE_LINK = new RegExp(`^${legacyApp.expo.ios.bundleIdentifier.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}://bridge(?:[?#/]|$)`, 'i')

// The Android bridge's launch link, `bsv-wallet-bridge://launch?v=1&e=…` (the scheme the Android bridge plugin gives
// the trampoline). The trampoline consumes it natively and it should never reach the router; if it does, it is a
// doorbell, not a route, so the router shows Home. Keep the scheme in step with app.config.js's plugin entry.
const ANDROID_BRIDGE_LINK = /^bsv-wallet-bridge:\/\//i

export function redirectSystemPath({ path }: { path: string; initial: boolean }) {
  if (DEV_CLIENT_LINK.test(path ?? '')) return '/'
  if (BRIDGE_LINK.test(path ?? '')) return '/'
  if (ANDROID_BRIDGE_LINK.test(path ?? '')) return '/'
  // a key slice's QR code, scanned with the phone's own camera (src/restore/sliceLink.ts): the slice waits in memory
  // for the import sheet, and never goes into the route. Home sends a phone with no wallet on to the import sheet;
  // a phone with a wallet is told a slice can't replace it. A link with no valid slice opens Home.
  if (isSliceLink(path)) {
    const slice = sliceFromLink(path)
    if (slice) setPendingSlice(slice)
    return '/'
  }
  // a website link (https://bitcoinsv.com/pay/…, /@handle): Pay, filled in
  const web = resolveWebLink(path, LINK_DOMAIN)
  if (web) return web
  // a pay link from outside (another app, the phone's own camera): Pay, with
  // them as who to pay. The core's own route for it is the existing app's
  // (/pay?cell=…); here /pay is the camera, which would drop the link.
  if (/^peerpay:/i.test(path ?? '')) return `/send?link=${encodeURIComponent(path.trim())}`
  return resolveNativeIntent(path, { walletSchemes })
}
