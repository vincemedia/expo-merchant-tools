// The final WoC gate, installed before any SDK captures fetch. Feature-level
// pacers still work, but cannot bypass this shared budget (including retries).
const API_ORIGINS = new Set(['https://api.whatsonchain.com', 'https://api.woc-ttn.bsvblockchain.tech'])
const INTERVAL_MS = 400
const BACKOFF_MS = 1500
const INSTALLED = Symbol.for('bsv-wallet.woc-fetch')
const MAX_TIMER_MS = 2 ** 31 - 1

type FetchArgs = Parameters<typeof fetch>
type Pending = {
  args: FetchArgs
  resolve: (response: Response) => void
  reject: (error: unknown) => void
  detach: () => void
}
type Lane = {
  pending: Pending[]
  nextStart: number
  blockedUntil: number
  timer?: ReturnType<typeof setTimeout>
}

function apiOrigin(input: FetchArgs[0]): string | undefined {
  try {
    const url = typeof input === 'string' ? input : 'url' in input ? input.url : String(input)
    // RN's URL.origin does not normalize case/default ports (and older native
    // versions do not implement it). Match the HTTPS authority without relying
    // on that polyfill, including URL / Request objects via their string URL.
    const authority = /^https:\/\/([^/?#]+)(?:[/?#]|$)/i.exec(url.trim())?.[1]
    if (!authority) return undefined
    const host = authority
      .slice(authority.lastIndexOf('@') + 1)
      .toLowerCase()
      .replace(/:443$/, '')
    const origin = `https://${host}`
    return API_ORIGINS.has(origin) ? origin : undefined
  } catch {
    // Let fetch handle invalid inputs using its usual error semantics.
    return undefined
  }
}

function abortReason(signal: AbortSignal): unknown {
  if (signal.reason !== undefined) return signal.reason
  const error = new Error('The request was aborted')
  error.name = 'AbortError'
  return error
}

function backoffMs(response: Response): number {
  const value = response.headers.get('Retry-After')?.trim()
  if (!value) return BACKOFF_MS
  const delay = /^\d+(?:\.\d+)?$/.test(value) ? Number(value) * 1000 : Date.parse(value) - Date.now()
  return Number.isFinite(delay) ? Math.max(BACKOFF_MS, delay) : BACKOFF_MS
}

/** One FIFO per API origin, shared by networks, wallets and API keys.
 * Only request starts are serialized; slow responses do not block the queue.
 * Responses, bodies and caller timeouts are preserved. No request is retried here.
 */
export function createWocFetch(fetchImpl: typeof fetch): typeof fetch {
  const lanes = new Map<string, Lane>()
  // Monotonic time avoids a wall-clock correction causing a burst or long wait.
  const now = () => globalThis.performance?.now?.() ?? Date.now()

  function pump(lane: Lane): void {
    if (lane.timer !== undefined) clearTimeout(lane.timer)
    lane.timer = undefined
    if (!lane.pending.length) return
    const delay = Math.max(lane.nextStart, lane.blockedUntil) - now()
    if (delay > 0) {
      // Recheck on wake: a 429 may have extended the cooldown, or the app may
      // have been suspended. Never reserve many timers that can wake together.
      lane.timer = setTimeout(() => pump(lane), Math.min(delay, MAX_TIMER_MS))
      return
    }

    const request = lane.pending.shift()!
    request.detach()
    lane.nextStart = now() + INTERVAL_MS
    try {
      fetchImpl(...request.args).then(response => {
        if (response.status === 429) {
          lane.blockedUntil = Math.max(lane.blockedUntil, now() + backoffMs(response))
          pump(lane)
        }
        request.resolve(response)
      }, request.reject)
    } catch (error) {
      request.reject(error)
    }
    pump(lane)
  }

  return (...args: FetchArgs) => {
    const origin = apiOrigin(args[0])
    if (!origin) return fetchImpl(...args)
    const input = args[0]
    const signal =
      args[1]?.signal === undefined && typeof input === 'object' && 'signal' in input ? input.signal : args[1]?.signal
    if (signal?.aborted) return Promise.reject(abortReason(signal))
    let lane = lanes.get(origin)
    if (!lane) {
      lane = { pending: [], nextStart: 0, blockedUntil: 0 }
      lanes.set(origin, lane)
    }
    const queue = lane
    return new Promise<Response>((resolve, reject) => {
      const request: Pending = { args, resolve, reject, detach: () => signal?.removeEventListener('abort', abort) }
      const abort = () => {
        const index = queue.pending.indexOf(request)
        if (index < 0) return
        queue.pending.splice(index, 1)
        request.detach()
        reject(abortReason(signal!))
        pump(queue)
      }
      queue.pending.push(request)
      signal?.addEventListener('abort', abort, { once: true })
      pump(queue)
    })
  }
}

/** Idempotent across repeated bootstrap / Fast Refresh. Install before SDK imports. */
export function installWocFetch(): void {
  const current = globalThis.fetch
  if (!(current as typeof fetch & { [INSTALLED]?: boolean })[INSTALLED]) {
    const limited = createWocFetch(current.bind(globalThis))
    Object.defineProperty(limited, INSTALLED, { value: true })
    globalThis.fetch = limited
  }
  // The SDK prefers window.fetch. It is the same global in React Native, but
  // keep both entry points aligned in hosts where window is a separate object.
  if (typeof window !== 'undefined') window.fetch = globalThis.fetch
}
