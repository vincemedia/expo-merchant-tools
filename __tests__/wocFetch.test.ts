import fs from 'fs'
import path from 'path'
import { createWocFetch, installWocFetch } from '../src/net/wocFetch'
// The SDK shares a public rate gate at module scope. Each fake clock needs
// its own gate. Calls within a test still share one instance.
function servicesForClock(): typeof import('@bsv/wallet-toolbox-mobile').Services {
  let Services!: typeof import('@bsv/wallet-toolbox-mobile').Services
  jest.isolateModules(() => {
    Services = require('@bsv/wallet-toolbox-mobile').Services
  })
  return Services
}
import { resetWocLimiter, wocLimitedFetch } from '@bsv/expo-wallet-toolbox/core/net/wocLimiter'

const MAIN = 'https://api.whatsonchain.com/v1/bsv/main'
const TEST = 'https://api.whatsonchain.com/v1/bsv/test'
const TTN = 'https://api.woc-ttn.bsvblockchain.tech/v1/bsv/test'
const reply = (status = 200, retryAfter?: string, data: unknown = {}) =>
  ({
    status,
    statusText: status === 429 ? 'Too Many Requests' : 'OK',
    ok: status === 200,
    headers: new Headers({ 'Content-Type': 'application/json', ...(retryAfter ? { 'Retry-After': retryAfter } : {}) }),
    json: async () => data
  }) as Response

const originalFetch = globalThis.fetch
const originalWindowFetch = window.fetch
beforeEach(() => {
  jest.useFakeTimers()
  jest.setSystemTime(new Date('2026-11-24T12:00:00Z'))
  resetWocLimiter()
})
afterEach(() => {
  globalThis.fetch = originalFetch
  window.fetch = originalWindowFetch
  jest.restoreAllMocks()
  jest.useRealTimers()
  resetWocLimiter()
})

function recordingFetch(response = reply()) {
  const starts: number[] = []
  const native = jest.fn(() => {
    starts.push(performance.now())
    return Promise.resolve(response)
  })
  return { starts, native, limited: createWocFetch(native) }
}

test('one budget covers a concurrent burst across networks and keys', async () => {
  const { starts, native, limited } = recordingFetch()
  const pending = Array.from({ length: 8 }, (_, i) =>
    limited(`${i % 2 ? TEST : MAIN}/tx/${i}`, {
      headers: i % 3 ? { 'woc-api-key': `key-${i}` } : undefined
    })
  )
  expect(native).toHaveBeenCalledTimes(1)
  await jest.advanceTimersByTimeAsync(2800)
  await Promise.all(pending)
  expect(starts).toEqual([0, 400, 800, 1200, 1600, 2000, 2400, 2800])
})

test('separate API origins can run together; unrelated and lookalike URLs pass straight through', async () => {
  const { native, limited } = recordingFetch()
  const urls = [
    MAIN,
    TTN,
    'https://broadcast.whatsonchain.com/tx',
    'https://whatsonchain.com',
    'https://api.whatsonchain.com.evil.example',
    'https://api.whatsonchain.com@elsewhere.example',
    'https://example.com/?url=https://api.whatsonchain.com',
    'https://api.whatsonchain.com:444/tx'
  ]
  await Promise.all(urls.map(url => limited(url)))
  expect(native).toHaveBeenCalledTimes(urls.length)
  expect(jest.getTimerCount()).toBe(0)
})

test('URL and Request inputs share the budget and preserve the original arguments', async () => {
  const { native, limited } = recordingFetch()
  const url = new URL('https://API.WHATSONCHAIN.COM:443/v1/bsv/main/chain/info')
  const request = new Request(`${MAIN}/tx/raw`, { method: 'POST', body: 'original body' })
  const init = { headers: { 'woc-api-key': 'secret' } }
  const pending = [limited(url), limited(request, init)]
  await jest.advanceTimersByTimeAsync(400)
  await Promise.all(pending)
  expect(native.mock.calls).toEqual([[url], [request, init]])
})

test('a slow response does not block other request starts', async () => {
  let finish!: (response: Response) => void
  const native = jest
    .fn<ReturnType<typeof fetch>, Parameters<typeof fetch>>()
    .mockImplementationOnce(
      () =>
        new Promise(resolve => {
          finish = resolve
        })
    )
    .mockResolvedValue(reply())
  const limited = createWocFetch(native)
  const slow = limited(MAIN)
  const fast = limited(TEST)
  await jest.advanceTimersByTimeAsync(400)
  await expect(fast).resolves.toHaveProperty('status', 200)
  finish(reply())
  await slow
})

test('origin matching also works with the React Native URL implementation', async () => {
  const { URL: NativeURL } = require('react-native/Libraries/Blob/URL') as { URL: new (url: string) => URL }
  const { starts, limited } = recordingFetch()
  const pending = [
    limited(new NativeURL('https://API.WHATSONCHAIN.COM:443/v1/bsv/main/chain/info')),
    limited(new NativeURL(MAIN)),
    limited(new NativeURL(`${MAIN}?value=1`))
  ]
  await jest.advanceTimersByTimeAsync(800)
  await Promise.all(pending)
  expect(starts).toEqual([0, 400, 800])
})

test.each(['reject', 'throw'])('a transport %s does not strand the queue', async failure => {
  const error = new Error('offline')
  const native = jest
    .fn<ReturnType<typeof fetch>, Parameters<typeof fetch>>()
    .mockImplementationOnce(() => {
      if (failure === 'throw') throw error
      return Promise.reject(error)
    })
    .mockResolvedValue(reply())
  const limited = createWocFetch(native)
  const failed = expect(limited(MAIN)).rejects.toBe(error)
  const next = limited(MAIN)
  await jest.advanceTimersByTimeAsync(400)
  await failed
  await expect(next).resolves.toHaveProperty('status', 200)
})

test.each([
  [undefined, 1500],
  ['nonsense', 1500],
  ['0', 1500],
  ['3', 3000],
  ['Tue, 24 Nov 2026 12:00:04 GMT', 4000],
  ['Tue, 24 Nov 2026 11:59:59 GMT', 1500]
] as const)('429 with Retry-After %s delays requests already queued', async (retryAfter, delay) => {
  const starts: number[] = []
  const rateLimited = reply(429, retryAfter)
  const native = jest.fn(() => {
    starts.push(performance.now())
    return Promise.resolve(starts.length === 1 ? rateLimited : reply())
  })
  const limited = createWocFetch(native)
  const pending = [limited(MAIN), limited(TEST), limited(MAIN)]
  await expect(pending[0]).resolves.toBe(rateLimited)
  await jest.advanceTimersByTimeAsync(delay - 1)
  expect(starts).toEqual([0])
  await jest.advanceTimersByTimeAsync(401)
  await Promise.all(pending)
  expect(starts).toEqual([0, delay, delay + 400])
})

test('a late 429 extends an existing cooldown, including for keyed requests', async () => {
  let finish!: (response: Response) => void
  const native = jest
    .fn<ReturnType<typeof fetch>, Parameters<typeof fetch>>()
    .mockImplementationOnce(
      () =>
        new Promise(resolve => {
          finish = resolve
        })
    )
    .mockResolvedValueOnce(reply(429))
    .mockResolvedValue(reply())
  const limited = createWocFetch(native)
  const pending = [limited(MAIN), limited(MAIN), limited(MAIN, { headers: { 'woc-api-key': 'key' } })]
  await jest.advanceTimersByTimeAsync(400)
  await jest.advanceTimersByTimeAsync(600)
  finish(reply(429, '3'))
  await jest.advanceTimersByTimeAsync(2999)
  expect(native).toHaveBeenCalledTimes(2)
  await jest.advanceTimersByTimeAsync(1)
  await Promise.all(pending)
  expect(native).toHaveBeenCalledTimes(3)
})

test('suspension does not release a burst of overdue requests', async () => {
  const clock = jest.spyOn(performance, 'now').mockReturnValue(0)
  const { starts, limited } = recordingFetch()
  const pending = [limited(MAIN), limited(MAIN), limited(MAIN)]
  clock.mockReturnValue(10_000)
  await jest.advanceTimersByTimeAsync(400)
  expect(starts).toEqual([0, 10_000])
  clock.mockReturnValue(10_399)
  await jest.advanceTimersByTimeAsync(399)
  expect(starts).toHaveLength(2)
  clock.mockReturnValue(10_400)
  await jest.advanceTimersByTimeAsync(1)
  await Promise.all(pending)
  expect(starts).toEqual([0, 10_000, 10_400])
})

test('queued cancellation rejects promptly without sending or leaving a slot to consume', async () => {
  const { native, limited } = recordingFetch()
  const controller = new AbortController()
  const first = limited(MAIN)
  const cancelled = limited(new Request(MAIN, { signal: controller.signal }))
  const reason = new Error('screen closed')
  const checked = expect(cancelled).rejects.toBe(reason)
  const next = limited(MAIN)
  controller.abort(reason)
  await checked
  await jest.advanceTimersByTimeAsync(400)
  await Promise.all([first, next])
  expect(native).toHaveBeenCalledTimes(2)
  expect(jest.getTimerCount()).toBe(0)
  await expect(limited(MAIN, { signal: controller.signal })).rejects.toBe(reason)
  expect(native).toHaveBeenCalledTimes(2)
})

test('RequestInit signal overrides Request signal; in-flight abort remains owned by fetch', async () => {
  const { native, limited } = recordingFetch()
  const aborted = new AbortController()
  aborted.abort()
  const controller = new AbortController()
  const request = new Request(MAIN, { signal: aborted.signal })
  const init = { signal: controller.signal }
  await limited(request, init)
  expect(native).toHaveBeenCalledWith(request, init)
})

test('POST is never replayed, even on a 429', async () => {
  const response = reply(429)
  const { native, limited } = recordingFetch(response)
  const init = { method: 'POST', body: 'transaction' }
  await expect(limited(`${MAIN}/tx/raw`, init)).resolves.toBe(response)
  await jest.advanceTimersByTimeAsync(5000)
  expect(native.mock.calls).toEqual([[`${MAIN}/tx/raw`, init]])
})

test('bootstrap precedes dependency imports and repeated installation keeps the same queue', async () => {
  const entry = fs.readFileSync(path.join(__dirname, '../index.js'), 'utf8')
  expect(entry.match(/require\(['"]([^'"]+)['"]\)/)?.[1]).toBe('./src/net/wocFetch')
  const { native } = recordingFetch()
  globalThis.fetch = native
  installWocFetch()
  const installed = globalThis.fetch
  const first = fetch(MAIN)
  installWocFetch()
  expect(globalThis.fetch).toBe(installed)
  expect(window.fetch).toBe(installed)
  const next = fetch(MAIN)
  expect(native).toHaveBeenCalledTimes(1)
  await jest.advanceTimersByTimeAsync(400)
  await Promise.all([first, next])
  expect(native).toHaveBeenCalledTimes(2)
})

test('real wallet Services and the toolbox helper share the final budget', async () => {
  const txid = 'ab'.repeat(32)
  const hash = 'cd'.repeat(32)
  const starts: number[] = []
  globalThis.fetch = jest.fn((input: Parameters<typeof fetch>[0]) => {
    starts.push(performance.now())
    const data = String(input).includes('/script/') ? { script: hash, result: [] } : [{ txid }]
    return Promise.resolve(reply(200, undefined, data))
  })
  installWocFetch()
  const Services = servicesForClock()
  const main = new Services('main')
  const test = new Services('test')
  const pending = [
    main.getStatusForTxids([txid]),
    test.getUtxoStatus(hash, 'hashLE'),
    wocLimitedFetch(`${MAIN}/chain/info`)
  ]
  await jest.advanceTimersByTimeAsync(800)
  const results = await Promise.all(pending)
  expect(results[0]).toMatchObject({ status: 'success' })
  expect(results[1]).toMatchObject({ status: 'success' })
  expect(starts).toEqual([0, 400, 800])
})

test('the toolbox GET retry also respects a longer server cooldown', async () => {
  const starts: number[] = []
  globalThis.fetch = jest.fn(() => {
    starts.push(performance.now())
    return Promise.resolve(starts.length === 1 ? reply(429, '4') : reply())
  })
  installWocFetch()
  const pending = wocLimitedFetch(`${MAIN}/chain/info`)
  await jest.advanceTimersByTimeAsync(4000)
  await expect(pending).resolves.toHaveProperty('status', 200)
  expect(starts).toEqual([0, 4000])
})

test('internal wallet service retries join the same queue and obey Retry-After', async () => {
  const hash = 'cd'.repeat(32)
  const starts: number[] = []
  globalThis.fetch = jest.fn(() => {
    starts.push(performance.now())
    return Promise.resolve(starts.length === 1 ? reply(429, '4') : reply(200, undefined, { script: hash, result: [] }))
  })
  installWocFetch()
  const Services = servicesForClock()
  const services = new Services('main')
  const retrying = services.getUtxoStatus(hash, 'hashLE')
  // Toolbox 2.19 awaits its own start gate before dispatching. Ensure the
  // 429 is delivered to the real SDK call rather than the direct request.
  await jest.advanceTimersByTimeAsync(0)
  expect(starts).toEqual([0])
  const direct = fetch(`${MAIN}/chain/info`)
  await jest.advanceTimersByTimeAsync(4400)
  await expect(retrying).resolves.toMatchObject({ status: 'success' })
  await direct
  expect(starts).toEqual([0, 4000, 4400])
})
