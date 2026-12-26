// The free handle a paid handle falls back to (src/handles/fallback.ts): which
// one a paid claim reserves, and how this wallet keeps its name.
import { FALLBACK_KV_KEY, chooseFallback, readFallbackHandle, writeFallbackHandle } from '../src/handles/fallback'

const generate = jest.fn(() => 'quietfox31')

beforeEach(() => generate.mockClear())

describe('chooseFallback', () => {
  it('is the generated handle the wallet holds', () => {
    expect(chooseFallback('ableotter07@deggen.com', 'oldfox11', generate)).toBe('ableotter07')
    expect(generate).not.toHaveBeenCalled()
  })

  it('is the kept one for a wallet that holds a paid handle', () => {
    expect(chooseFallback('rosa@deggen.com', 'ableotter07', generate)).toBe('ableotter07')
    expect(generate).not.toHaveBeenCalled()
  })

  it('is a new one for a wallet with nothing', () => {
    expect(chooseFallback(null, null, generate)).toBe('quietfox31')
    expect(chooseFallback('rosa@deggen.com', null, generate)).toBe('quietfox31')
  })
})

describe('the kept handle', () => {
  function kv() {
    const rows: Record<string, string> = {}
    return { rows, getKeyValue: async (k: string) => rows[k], setKeyValue: async (k: string, v: string) => void (rows[k] = v) }
  }

  it('is stored bare, read back, and cleared', async () => {
    const s = kv()
    await expect(readFallbackHandle(s)).resolves.toBeNull()
    await writeFallbackHandle(s, 'AbleOtter07@deggen.com')
    expect(s.rows[FALLBACK_KV_KEY]).toBe('ableotter07')
    await expect(readFallbackHandle(s)).resolves.toBe('ableotter07')
    await writeFallbackHandle(s, null)
    await expect(readFallbackHandle(s)).resolves.toBeNull()
  })

  it('reads as none when storage fails', async () => {
    await expect(readFallbackHandle({ getKeyValue: async () => Promise.reject(new Error('x')) })).resolves.toBeNull()
  })
})
