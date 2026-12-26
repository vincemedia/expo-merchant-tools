import { e2eRailsAllowed, e2eRecordedSend, E2E_BROADCAST_NOTE } from '../src/e2e/flags'

describe('e2e recorded send', () => {
  test('records a testnet payment and names the test broadcaster', () => {
    expect(e2eRecordedSend({ mock: true, network: 'test', units: 10_000 })).toEqual({
      kind: 'sent',
      amountText: '0.0001 BSV',
      statusNote: E2E_BROADCAST_NOTE,
      settled: true
    })
  })

  test('fails closed off testnet', () => {
    const outcome = e2eRecordedSend({ mock: true, network: 'main', units: 10_000 })
    expect(outcome.kind).toBe('failed')
    if (outcome.kind === 'failed') expect(outcome.message).toMatch(/Nothing was sent/)
  })

  test('fails closed when the mock broadcaster is off', () => {
    expect(e2eRecordedSend({ mock: false, network: 'test', units: 10_000 }).kind).toBe('failed')
  })
})

describe('e2e build profile', () => {
  const eas = require('../eas.json')
  const env = (name: string): Record<string, string> => {
    const profile = eas.build[name]
    const parent = profile.extends ? env(profile.extends) : {}
    return { ...parent, ...(profile.env ?? {}) }
  }

  test('the e2e profile records payments and does not turn vault or push off', () => {
    const e2e = env('e2e')
    expect(e2e.EXPO_PUBLIC_E2E).toBe('1')
    expect(e2e.EXPO_PUBLIC_E2E_MOCK_BROADCAST).toBe('1')
    expect(e2e.EXPO_PUBLIC_DIRECT_PAY_ENABLED).toBe('false')
    expect(e2e.EXPO_PUBLIC_PUSH_SIMULATE).toBe('true')
    expect(e2e.EXPO_PUBLIC_VAULT_ENABLED).toBe('true')
    expect(e2e.EXPO_PUBLIC_PUSH_ENABLED).toBe('true')
  })

  test('production does not set the e2e flags', () => {
    const production = env('production')
    expect(production.EXPO_PUBLIC_E2E).toBeUndefined()
    expect(production.EXPO_PUBLIC_E2E_MOCK_BROADCAST).toBeUndefined()
    expect(production.EXPO_PUBLIC_PUSH_SIMULATE).toBeUndefined()
  })
})

describe('e2eRailsAllowed', () => {
  it('lets the live suite pay on testnet and teratestnet', () => {
    expect(e2eRailsAllowed({ live: true, network: 'test' })).toBe(true)
    expect(e2eRailsAllowed({ live: true, network: 'teratest' })).toBe(true)
  })

  it('never pays on mainnet, or on a network it does not know', () => {
    expect(e2eRailsAllowed({ live: true, network: 'main' })).toBe(false)
    expect(e2eRailsAllowed({ live: true, network: '' })).toBe(false)
  })

  it('stays closed when the live suite is off', () => {
    expect(e2eRailsAllowed({ live: false, network: 'test' })).toBe(false)
  })
})
