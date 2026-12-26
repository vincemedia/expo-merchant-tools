const mockWoc = jest.fn()
jest.mock('@bsv/expo-wallet-toolbox', () => ({ wocChainLookup: (...a: unknown[]) => mockWoc(...a) }))

import { WOC_KEY_HEADER, vaultAuthority, vaultChainLookup, wocRequestInit } from '../src/vault/vaultEnv'

beforeEach(() => mockWoc.mockReset())

describe('wocRequestInit', () => {
  test('is undefined without a key', () => {
    expect(wocRequestInit(undefined)).toBeUndefined()
    expect(wocRequestInit('')).toBeUndefined()
    expect(wocRequestInit('   ')).toBeUndefined()
  })

  test('puts the key in a plain headers object', () => {
    const init = wocRequestInit(' abc ')
    expect(init).toEqual({ headers: { 'woc-api-key': 'abc' } })
    expect(WOC_KEY_HEADER).toBe('woc-api-key')
    // a plain object, not a Headers instance or an array
    expect(Object.getPrototypeOf(init?.headers)).toBe(Object.prototype)
  })
})

describe('vaultChainLookup', () => {
  test('passes the network and the key header to the toolbox lookup', () => {
    mockWoc.mockReturnValue('lookup')
    expect(vaultChainLookup('main', 'k1')).toBe('lookup')
    expect(mockWoc).toHaveBeenCalledWith('main', { headers: { 'woc-api-key': 'k1' } })
  })

  test('passes undefined init when there is no key', () => {
    vaultChainLookup('main', '')
    expect(mockWoc).toHaveBeenCalledWith('main', undefined)
  })
})

describe('vaultAuthority', () => {
  test('wraps the permissions manager and the admin originator', () => {
    const pm = {}
    expect(vaultAuthority(pm, 'admin.example')).toEqual({ wallet: pm, adminOriginator: 'admin.example' })
    expect(vaultAuthority(pm, 'admin.example').wallet).toBe(pm)
  })
})
