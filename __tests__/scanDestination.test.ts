// Every code the app shows, and every link it takes, scanned from Pay: where
// each one goes (src/pay/scanDestination.ts).
import { PrivateKey } from '@bsv/sdk'
import { encodeSession, mintSession } from '@bsv/expo-wallet-toolbox/core/localpay/session'
import { scanDestination } from '../src/pay/scanDestination'

const KEY = PrivateKey.fromRandom().toPublicKey().toString()
const ADDRESS = PrivateKey.fromRandom().toAddress()
const D = 'bitcoinsv.com'
const to = (raw: string) => scanDestination(raw, [D])

describe('a scanned code that names who to pay', () => {
  it.each([
    ['a pay link', `peerpay:${KEY}`],
    ['a pay link with //', `peerpay://${KEY}`],
    ['a pay link that asks for an amount', `peerpay:${KEY}?sats=1500&note=Lunch`],
    ['an identity key', KEY],
    ['an address', ADDRESS],
    ['a bitcoin: link', `bitcoin:${ADDRESS}`],
    ['a bitcoin: link from another wallet, with an amount', `bitcoin:${ADDRESS}?amount=0.001`],
    ['a code with space around it', `  ${KEY}\n`]
  ])('%s is the recipient', (_what, raw) => {
    expect(to(raw)).toEqual({ kind: 'recipient', link: raw.trim() })
  })

  it('a website pay link (the sticker) is the pay link it carries, query and all', () => {
    expect(to(`https://${D}/pay/${KEY}?sats=1500&note=Lunch`)).toEqual({ kind: 'recipient', link: `peerpay:${KEY}?sats=1500&note=Lunch` })
    expect(to(`https://www.${D}/pay/${KEY}`)).toEqual({ kind: 'recipient', link: `peerpay:${KEY}` })
  })

  it('takes a website link on any of the wallet’s own domains', () => {
    expect(scanDestination(`https://${D}/pay/${KEY}`, ['', 'pay.example', D])).toEqual({ kind: 'recipient', link: `peerpay:${KEY}` })
  })

  it.each([
    ['a website handle link', `https://${D}/@Ana`, '@ana'],
    ['a bare handle', '@Rosa', '@rosa'],
    ['a handle with its domain', 'rosa@bitcoinsv.com', 'rosa@bitcoinsv.com'],
    ['a handle with its domain and @', '@rosa@bitcoinsv.com', '@rosa@bitcoinsv.com']
  ])('%s is looked up', (_what, raw, handle) => {
    expect(to(raw)).toEqual({ kind: 'handle', handle })
  })
})

describe('a scanned code that is another kind', () => {
  it('a nearby-payment code is its session', () => {
    const code = encodeSession(
      mintSession({ identityKey: KEY, amount: 1500, derivationPrefix: 'cHJlZml4', derivationSuffix: 'c3VmZml4', supportsAwdl: true })
    )
    const d = to(code)
    expect(d?.kind).toBe('nearby')
    expect(d?.kind === 'nearby' && d.session.identityKey).toBe(KEY)
  })

  it('a till’s code is left for the till’s own check', () => {
    expect(to('bsvpos1:abc')).toEqual({ kind: 'till', code: 'bsvpos1:abc' })
  })

  it('a website’s sign-in code goes to Sign in', () => {
    const code = 'bsv-wallet://pair?topic=t&origin=https%3A%2F%2Fshop.example'
    expect(to(code)).toEqual({ kind: 'signIn', code })
  })
})

describe('a pay link that doesn’t read', () => {
  it.each([
    ['a bad key', 'peerpay:nope'],
    ['a bad amount', `peerpay:${KEY}?sats=lots`],
    ['a bad amount, on the website', `https://${D}/pay/${KEY}?sats=lots`]
  ])('%s says why', (_what, raw) => {
    const d = to(raw)
    expect(d?.kind).toBe('refused')
    expect(d?.kind === 'refused' && d.message).toMatch(/\S/)
  })
})

describe('a code the wallet can’t use', () => {
  it.each([
    ['nothing', '  '],
    ['plain words', 'hello there'],
    ['an email written as a sentence', 'write to rosa@bitcoinsv.com'],
    ['another website', `https://evil.example/pay/${KEY}`],
    ['another page of the website', `https://${D}/about`],
    ['a website link with a bad key', `https://${D}/pay/nope`],
    ['a bitcoin: link with a bad address', 'bitcoin:1nope'],
    ['an address with a wrong checksum', `${ADDRESS.slice(0, -1)}${ADDRESS.endsWith('1') ? '2' : '1'}`]
  ])('%s goes nowhere', (_what, raw) => {
    expect(to(raw)).toBeNull()
  })

  it('a website link goes nowhere when no domain is the wallet’s own', () => {
    expect(scanDestination(`https://${D}/pay/${KEY}`, [''])).toBeNull()
  })
})
