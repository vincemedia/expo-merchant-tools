// What Add contact's camera makes of a code, and what it refuses.
import { classifyRecipientInput } from '@bsv/expo-wallet-toolbox/core/pay/rails'
import { contactFromScan, handleFromLink, myContactLink } from '../src/contacts/scanContact'
import { scanDestination } from '../src/pay/scanDestination'

const KEY = '02' + 'a'.repeat(64)
const DOMAINS = ['bitcoinsv.com']

describe('a contact code is the pay link, read differently', () => {
  /**
   * The whole design rests on this: a parameter the pay-link parser does not
   * know is dropped rather than refused. If that ever stops being true, the
   * same code stops paying and the handle has to move somewhere else.
   */
  it('the handle rides in the link without changing what the link pays', () => {
    const plain = classifyRecipientInput(`peerpay:${KEY}`)
    const withHandle = classifyRecipientInput(`peerpay:${KEY}?h=rosa`)
    expect(withHandle).toEqual(plain)
    expect(withHandle.kind).toBe('handle')
    // and it still carries an amount alongside
    expect(classifyRecipientInput(`peerpay:${KEY}?h=rosa&sats=100`)).toMatchObject({ sats: 100 })
  })

  it('so Scan & pay reads a contact code as a recipient, exactly as before', () => {
    expect(scanDestination(myContactLink(KEY, '@rosa'), DOMAINS)).toMatchObject({ kind: 'recipient' })
  })

  it('and Add contact reads the same code as a person', () => {
    expect(contactFromScan(myContactLink(KEY, '@rosa'), DOMAINS)).toEqual({
      kind: 'person',
      identityKey: KEY,
      handle: '@rosa'
    })
  })

  it('a wallet with no handle still has a code, and it still names them', () => {
    expect(myContactLink(KEY, null)).toBe(`peerpay:${KEY}`)
    expect(contactFromScan(myContactLink(KEY, null), DOMAINS)).toEqual({ kind: 'person', identityKey: KEY })
  })

  it('a website link is the same code with another front', () => {
    expect(contactFromScan(`https://bitcoinsv.com/pay/${KEY}?h=rosa`, DOMAINS)).toEqual({
      kind: 'person',
      identityKey: KEY,
      handle: '@rosa'
    })
  })
})

describe('the handle a code carries', () => {
  it('is lower-cased and @-prefixed, however it was written', () => {
    expect(handleFromLink(`peerpay:${KEY}?h=Rosa`)).toBe('@rosa')
    expect(handleFromLink(`peerpay:${KEY}?h=%40rosa`)).toBe('@rosa')
    expect(handleFromLink(`peerpay:${KEY}?h=rosa@bitcoinsv.com`)).toBe('@rosa@bitcoinsv.com')
  })

  it('is dropped when it is not a handle, rather than searched for', () => {
    expect(handleFromLink(`peerpay:${KEY}`)).toBeUndefined()
    expect(handleFromLink(`peerpay:${KEY}?h=`)).toBeUndefined()
    expect(handleFromLink(`peerpay:${KEY}?h=not a handle`)).toBeUndefined()
    expect(handleFromLink(`peerpay:${KEY}?sats=100`)).toBeUndefined()
  })
})

describe('codes that are not people', () => {
  /**
   * Each of these is a code this wallet understands perfectly well somewhere
   * else, which is why the refusal names it: "you scanned the wrong code" is
   * a different thing to tell someone than "that did not scan".
   */
  it('says which kind a till, a sign-in and an address were', () => {
    const till = contactFromScan('bsvpos1:abc', DOMAINS)
    const signIn = contactFromScan('bsvsignin1:abc', DOMAINS)
    expect(till).toMatchObject({ kind: 'wrong' })
    expect(signIn).toMatchObject({ kind: 'wrong' })
    expect(till).not.toEqual(signIn)
  })

  it('refuses a code it cannot read at all, without guessing', () => {
    expect(contactFromScan('https://example.com/hello', DOMAINS)).toMatchObject({ kind: 'wrong' })
    expect(contactFromScan('just some text', DOMAINS)).toMatchObject({ kind: 'wrong' })
    expect(contactFromScan('', DOMAINS)).toMatchObject({ kind: 'wrong' })
  })
})

describe('a bare handle', () => {
  it('is someone the registry still has to name', () => {
    expect(contactFromScan('@rosa', DOMAINS)).toEqual({ kind: 'handle', handle: '@rosa' })
    expect(contactFromScan(`https://bitcoinsv.com/@rosa`, DOMAINS)).toEqual({ kind: 'handle', handle: '@rosa' })
  })

  // the two are a fork in the caller: `person` saves straight away, `handle`
  // has to reach the registry first and cannot be done with no signal
  it('is told apart from a key, which needs nobody', () => {
    expect(contactFromScan(`peerpay:${KEY}`, DOMAINS)).toMatchObject({ kind: 'person', identityKey: KEY })
  })

  it('and a key that is not a point on the curve is refused, not taken as one', () => {
    expect(contactFromScan(`peerpay:${'03' + 'b'.repeat(64)}`, DOMAINS)).toMatchObject({ kind: 'wrong' })
  })
})
