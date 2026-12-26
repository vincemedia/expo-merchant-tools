// Import's routing (src/restore/importRoute.ts): which secret is restored as
// this phone's wallet, which is swept into it, and how a sweep is told.
import { inputKind, isElectrumSeedVersion, keyish, routeImport, sweepPaths, tellSweep } from '../src/restore/importRoute'

const WIF = 'KwDiBf89QgGbjEhKnhXJuH7LrciVrZi3qYjgd9M7rFU73sVHnoWn'
const isWif = (t: string) => t === WIF
const PHRASE = 'canyon blossom arctic affair calm banner city birth august amateur bounce atom'

describe('routeImport', () => {
  it('sweeps a WIF into the wallet that’s here', () => {
    expect(routeImport({ input: 'wif', hasWallet: true })).toBe('sweep')
  })

  it('asks for a wallet first when a WIF has nowhere to go', () => {
    expect(routeImport({ input: 'wif', hasWallet: false })).toBe('need-wallet')
  })

  it('restores a phrase that Sync knows when no wallet is here', () => {
    expect(routeImport({ input: 'phrase', hasWallet: false, decision: 'restore' })).toBe('restore')
  })

  it('restores a phrase with nothing on the old paths when no wallet is here', () => {
    expect(routeImport({ input: 'phrase', hasWallet: false, decision: 'empty' })).toBe('restore')
  })

  it('never replaces the wallet that’s here', () => {
    // a BSV Wallet backup can't be swept: refused
    expect(routeImport({ input: 'phrase', hasWallet: true, decision: 'restore' })).toBe('own-backup')
    expect(routeImport({ input: 'hex', hasWallet: true })).toBe('own-backup')
    expect(routeImport({ input: 'shares', hasWallet: true })).toBe('own-backup')
    // an old wallet's words with no coins: nothing to do
    expect(routeImport({ input: 'phrase', hasWallet: true, decision: 'empty' })).toBe('nothing')
    for (const input of ['phrase', 'hex', 'wif', 'shares'] as const)
      for (const decision of ['restore', 'sweep', 'empty'] as const)
        expect(routeImport({ input, hasWallet: true, decision })).not.toMatch(/restore/)
  })

  it('keeps an old wallet’s words and sweeps its coins when no wallet is here', () => {
    expect(routeImport({ input: 'phrase', hasWallet: false, decision: 'sweep' })).toBe('restore-then-sweep')
  })

  it('sweeps an old wallet’s coins into the wallet that’s here, replacing nothing', () => {
    expect(routeImport({ input: 'phrase', hasWallet: true, decision: 'sweep' })).toBe('sweep')
  })

  it('never routes a phrase the core hasn’t decided on', () => {
    expect(() => routeImport({ input: 'phrase', hasWallet: true })).toThrow()
  })

  it('restores a hex key and key slices when no wallet is here', () => {
    expect(routeImport({ input: 'hex', hasWallet: false })).toBe('restore')
    expect(routeImport({ input: 'shares', hasWallet: false })).toBe('restore')
  })
})

describe('inputKind', () => {
  it('tells a phrase, a hex key and a WIF apart', () => {
    expect(inputKind(PHRASE, isWif)).toBe('phrase')
    expect(inputKind('4f3c9a1be27d8065c3f1a9e4b7d20c6e8a5f13b9d7e2c4a6f08b1d3e5c7a9f2b', isWif)).toBe('hex')
    expect(inputKind(` ${WIF}\n`, isWif)).toBe('wif')
  })

  it('takes nothing else', () => {
    expect(inputKind('', isWif)).toBeNull()
    expect(inputKind('canyon blossom arctic', isWif)).toBeNull()
    expect(inputKind(WIF.slice(0, 30), isWif)).toBeNull()
  })
})

describe('keyish', () => {
  it('masks a key on its way in, hex or WIF', () => {
    expect(keyish('4f3c9a1be27d8065c3')).toBe(true)
    expect(keyish(WIF.slice(0, 20))).toBe(true)
    expect(keyish(WIF)).toBe(true)
  })

  it('leaves words alone', () => {
    expect(keyish(PHRASE)).toBe(false)
    expect(keyish('canyon')).toBe(false)
  })
})

describe('isElectrumSeedVersion', () => {
  it('knows an Electrum seed by its version hash', () => {
    expect(isElectrumSeedVersion('01d3a9')).toBe(true)
    expect(isElectrumSeedVersion('100f22')).toBe(true)
    expect(isElectrumSeedVersion('101A00')).toBe(true)
  })

  it('takes any other words for something else', () => {
    // the public BIP-39 test phrase hashes to 9b9…
    expect(isElectrumSeedVersion('9b9c41')).toBe(false)
    expect(isElectrumSeedVersion('10f000')).toBe(false)
  })
})

describe('sweepPaths', () => {
  const core = [
    { name: 'Centbee', receive: "m/44'/0/0" },
    { name: 'BIP-44 (coin 0)', receive: "m/44'/0'/0'/0" }
  ]

  it('scans Simply Cash and the common BIP-44 layout', () => {
    const paths = sweepPaths(core).map(p => p.receive)
    expect(paths).toContain("m/44'/145'/0'/0")
    expect(paths).toContain("m/44'/0'/0'/0")
    expect(paths).toHaveLength(3)
  })

  it('scans a path once when the core takes it up', () => {
    const paths = sweepPaths([...core, { name: 'Simply Cash (core)', receive: "m/44'/145'/0'/0" }])
    expect(paths.filter(p => p.receive === "m/44'/145'/0'/0")).toEqual([{ name: 'Simply Cash (core)', receive: "m/44'/145'/0'/0" }])
  })
})

describe('tellSweep', () => {
  const ok = { txid: 'a'.repeat(64) }

  it('says all of it moved when every batch went through', () => {
    const t = tellSweep({ importedSatoshis: 900, feeSatoshis: 100, batches: [ok, ok], skipped: [] }, 2)
    expect(t).toEqual({ kind: 'all', notes: [] })
  })

  it('says only part moved when a batch failed', () => {
    const t = tellSweep(
      { importedSatoshis: 500, feeSatoshis: 50, batches: [ok, { error: 'broadcast failed' }], skipped: [] },
      2
    )
    expect(t.kind).toBe('partial')
    // a failed step may have reached the network: never "it's still on the old key"
    expect(t.notes[0]).toMatch(/Check Activity first/)
  })

  it('says only part moved when a rate limit left batches untried', () => {
    const t = tellSweep(
      { importedSatoshis: 500, feeSatoshis: 50, batches: [ok], skipped: [], stoppedBy: 'rate-limit' },
      3
    )
    expect(t.kind).toBe('partial')
    expect(t.notes[0]).toMatch(/Only part of it moved/)
    expect(t.notes.join(' ')).toMatch(/Wait a minute/)
  })

  it('sends the person to Activity when the only batch failed part-way', () => {
    const t = tellSweep({ importedSatoshis: 0, feeSatoshis: 0, batches: [{ error: 'x' }], skipped: [] }, 1)
    expect(t.kind).toBe('none')
    expect(t.notes[0]).toMatch(/Check Activity first/)
  })

  it('says nothing moved when the sweep stopped before any batch', () => {
    const t = tellSweep({ importedSatoshis: 0, feeSatoshis: 0, batches: [], skipped: [] }, 1)
    expect(t.kind).toBe('none')
    expect(t.notes[0]).toMatch(/Nothing moved/)
  })

  it('says what stayed on the old key, and to keep it for tokens', () => {
    const t = tellSweep(
      {
        importedSatoshis: 900,
        feeSatoshis: 100,
        batches: [ok],
        skipped: [{ reason: 'token' }, { reason: 'token' }, { reason: 'dust' }]
      },
      1
    )
    expect(t.kind).toBe('all')
    expect(t.notes[0]).toMatch(/2 one-satoshi outputs look like tokens.*Keep the old key/)
    expect(t.notes[1]).toMatch(/1 coin was worth less than the fee/)
  })
})
