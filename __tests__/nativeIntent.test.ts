import { redirectSystemPath } from '../wallet-routes/+native-intent'
import { hasPendingSlice, resetPendingSlice, sliceLink, takePendingSlice } from '../src/restore/sliceLink'

// the build's link domain is inlined by Expo (EXPO_PUBLIC_LINK_DOMAIN), which
// Jest can't load; website links are covered in webLinks.test.ts
jest.mock('../src/links/linkDomain', () => ({ LINK_DOMAIN: '' }))

describe('redirectSystemPath', () => {
  test('the dev client launch link opens Home, not an unmatched route', () => {
    const link = 'bsv-wallet://expo-development-client/?url=http%3A%2F%2Flocalhost%3A8081'
    expect(redirectSystemPath({ path: link, initial: true })).toBe('/')
    expect(redirectSystemPath({ path: link, initial: false })).toBe('/')
  })

  test('the existing app’s schemes resolve to wallet routes', () => {
    expect(redirectSystemPath({ path: 'bsv-wallet://pay', initial: false })).toBe('/pay')
    expect(redirectSystemPath({ path: 'bsv-browser://pay', initial: false })).toBe('/pay')
  })
})

describe('a pay link opened from outside the app', () => {
  // from another app or the phone's own camera: Pay with them as who to pay,
  // never the scanner (/pay), which reads no link
  const KEY = '02' + 'ab'.repeat(32)
  test('opens Pay with the link, query and all', () => {
    const link = `peerpay:${KEY}?sats=1500&note=Lunch%20Friday`
    expect(redirectSystemPath({ path: link, initial: true })).toBe(`/send?link=${encodeURIComponent(link)}`)
    expect(redirectSystemPath({ path: `peerpay://${KEY}`, initial: false })).toBe(`/send?link=${encodeURIComponent(`peerpay://${KEY}`)}`)
    expect(redirectSystemPath({ path: `PEERPAY:${KEY}`, initial: false })).toBe(`/send?link=${encodeURIComponent(`PEERPAY:${KEY}`)}`)
  })
})

describe('the Safari bridge doorbell', () => {
  // <bundle id>://bridge?v=1&n=<nonce> is the extension's handoff (the kit's SafariBridgeHost reads it from
  // Linking); it is not a wallet route, so the router must show Home, not "Unmatched Route".
  test('opens Home, not a route', () => {
    const link = 'org.bsvblockchain.wallet://bridge?v=1&n=x'
    expect(redirectSystemPath({ path: link, initial: true })).toBe('/')
    expect(redirectSystemPath({ path: link, initial: false })).toBe('/')
  })
})

describe('the Android bridge launch link', () => {
  // bsv-wallet-bridge://launch?... is the page's launch intent. The trampoline consumes it natively and it never
  // reaches the router (kit spec 6.3); this is defence in depth, so the router shows Home, not "Unmatched Route".
  test('redirectSystemPath returns / for bsv-wallet-bridge://launch?...', () => {
    const link = 'bsv-wallet-bridge://launch?v=1&e=0&k=AAAA&n=BBBB'
    expect(redirectSystemPath({ path: link, initial: true })).toBe('/')
    expect(redirectSystemPath({ path: link, initial: false })).toBe('/')
    expect(redirectSystemPath({ path: 'BSV-WALLET-BRIDGE://launch', initial: false })).toBe('/')
  })

  test('a look-alike scheme is not swallowed', () => {
    expect(redirectSystemPath({ path: 'bsv-wallet-bridgex://launch', initial: false })).not.toBe('/')
  })
})

describe('a key slice’s QR code, scanned with the phone’s own camera', () => {
  // the code holds bsv-wallet://s/<slice> (src/restore/sliceLink.ts). The slice waits in memory for the import
  // sheet and never goes into the route; Home decides where it goes (no wallet: the import sheet; a wallet: no).
  const SLICE = '1A2b3C.4D5e6F.2.ab12cd34.K7Q3MF'
  beforeEach(resetPendingSlice)

  test('opens Home with the slice waiting, and no slice in the route', () => {
    const route = redirectSystemPath({ path: sliceLink(SLICE), initial: true })
    expect(route).toBe('/')
    expect(takePendingSlice()).toBe(SLICE)
  })

  test('works while the app is open too', () => {
    expect(redirectSystemPath({ path: sliceLink(SLICE), initial: false })).toBe('/')
    expect(takePendingSlice()).toBe(SLICE)
  })

  test('a slice link with no valid slice opens Home and brings nothing in', () => {
    expect(redirectSystemPath({ path: 'bsv-wallet://s/not-a-slice', initial: false })).toBe('/')
    expect(hasPendingSlice()).toBe(false)
  })

  test('other wallet links are not taken for slices', () => {
    expect(redirectSystemPath({ path: 'bsv-wallet://send', initial: false })).toBe('/send')
    expect(hasPendingSlice()).toBe(false)
  })
})
