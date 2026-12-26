import { TXID_COPY, TXID_MAX, explorerUrl, parseTxids } from '../src/vault/txidInput'

const id = (c: string) => c.repeat(64)

describe('parseTxids', () => {
  test('asks for at least one', () => {
    expect(parseTxids('  \n ')).toMatchObject({ ok: false, reason: 'none', message: TXID_COPY.none })
  })

  test('splits on spaces, commas, semicolons and new lines, lower-cases and drops repeats', () => {
    const r = parseTxids(`${id('A')}, ${id('b')}\n${id('a')};${id('c')}`)
    expect(r).toEqual({ ok: true, txids: [id('a'), id('b'), id('c')] })
  })

  test('refuses a token that is not 64 hex characters, and says how many', () => {
    const r = parseTxids(`${id('a')} nothex ${'a'.repeat(63)}`)
    expect(r).toMatchObject({ ok: false, reason: 'invalid', invalid: ['nothex', 'a'.repeat(63)] })
    if (!r.ok) expect(r.message).toBe('2 of those are not transaction IDs. An ID has 64 letters and numbers.')
  })

  test('a single bad token uses the singular', () => {
    const r = parseTxids('xyz')
    if (!r.ok) expect(r.message).toBe('1 of those is not a transaction ID. An ID has 64 letters and numbers.')
  })

  test('allows 50 distinct IDs and refuses 51', () => {
    const make = (n: number) => Array.from({ length: n }, (_, i) => i.toString(16).padStart(64, '0')).join('\n')
    expect(TXID_MAX).toBe(50)
    expect(parseTxids(make(50))).toMatchObject({ ok: true })
    expect(parseTxids(make(51))).toMatchObject({ ok: false, reason: 'too-many' })
  })

  test('repeats do not count toward the limit', () => {
    const r = parseTxids(Array.from({ length: 80 }, () => id('d')).join(' '))
    expect(r).toEqual({ ok: true, txids: [id('d')] })
  })
})

describe('explorerUrl', () => {
  test('links a base58 address', () => {
    expect(explorerUrl('1BoatSLRHtKNngkdXEeobR76b53LETtpyT')).toBe(
      'https://whatsonchain.com/address/1BoatSLRHtKNngkdXEeobR76b53LETtpyT'
    )
  })

  test('gives no link for anything else', () => {
    expect(explorerUrl('')).toBeNull()
    expect(explorerUrl('not an address/../x')).toBeNull()
    expect(explorerUrl('1BoatSLRHtKNngkdXEeobR76b53LETtpy0')).toBeNull()
  })
})
