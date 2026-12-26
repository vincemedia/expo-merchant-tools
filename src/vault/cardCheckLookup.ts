// The chain lookup for the check that runs before a YubiKey is reset (src/vault/useCardGate.ts).
//
// The toolbox's checkVaultCardFunds answers "unknown" when ANY lookup in the scan fails. So the answer is fixed at
// the first failure, but the scan used to go on for minutes after it. This wrapper:
//  - gives every lookup a time limit, because a WhatsOnChain request that hangs has none of its own;
//  - tries a failed lookup one more time, a short time later;
//  - after a second failure, or once the person skips the check (`signal`), answers every later lookup at once
//    with a failure, with no request. The scan then ends in seconds, and its answer is still "unknown".
// `failure` keeps the first real failure, so the screen can say why the check did not finish.
import type { MarkerHistory, VaultChainLookup } from '@bsv/expo-wallet-toolbox'

/** The longest one lookup may take. */
export const CARD_CHECK_LOOKUP_TIMEOUT_MS = 20_000
/** The pause before a failed lookup is tried again. */
export const CARD_CHECK_RETRY_PAUSE_MS = 1_500

export interface GuardedLookup {
  lookup: VaultChainLookup
  /** The first lookup that failed twice, in words. null while every lookup worked. */
  failure: () => string | null
}

export interface GuardOptions {
  signal?: AbortSignal
  timeoutMs?: number
  retryPauseMs?: number
}

const TIMED_OUT = Symbol('timed-out')

function withTimeout<T>(work: Promise<T>, ms: number): Promise<T | typeof TIMED_OUT> {
  let timer: ReturnType<typeof setTimeout> | undefined
  const limit = new Promise<typeof TIMED_OUT>(resolve => {
    timer = setTimeout(() => resolve(TIMED_OUT), ms)
  })
  return Promise.race([work, limit]).finally(() => clearTimeout(timer))
}

const pause = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms))

export function guardCardCheckLookup(inner: VaultChainLookup, options: GuardOptions = {}): GuardedLookup {
  const { signal, timeoutMs = CARD_CHECK_LOOKUP_TIMEOUT_MS, retryPauseMs = CARD_CHECK_RETRY_PAUSE_MS } = options
  let failure: string | null = null
  const stopped = () => failure !== null || signal?.aborted === true

  /**
   * One lookup, tried at most twice. `failed` tells a usable answer from a failure. Returns the answer, or the
   * failure value after two failures (and then every later lookup stops at once).
   */
  async function attempt<T>(
    what: string,
    call: () => Promise<T>,
    failed: (answer: T) => string | null,
    onFailure: T
  ): Promise<T> {
    if (stopped()) return onFailure
    let reason = ''
    for (let round = 0; round < 2; round++) {
      if (round > 0) {
        await pause(retryPauseMs)
        if (stopped()) return onFailure
      }
      let answer: T | typeof TIMED_OUT
      try {
        answer = await withTimeout(call(), timeoutMs)
      } catch {
        reason = 'request failed'
        continue
      }
      if (answer === TIMED_OUT) {
        reason = 'no answer in time'
        continue
      }
      const why = failed(answer)
      if (why === null) return answer
      reason = why
      // a window that is full stays full: a second request cannot change it
      if (why === 'window-full') break
    }
    if (!signal?.aborted) failure ??= `${what}: ${reason}`
    return onFailure
  }

  const stoppedHistory: MarkerHistory = { status: 'unknown', reason: 'request-failed', txids: [] }

  const lookup: VaultChainLookup = {
    ...inner,
    transactionsForLockingScript: async script => {
      const rows = await attempt<string[] | null>(
        'address history',
        () => inner.transactionsForLockingScript(script),
        () => null,
        null
      )
      if (rows === null) throw new Error(failure ?? 'card check stopped')
      return rows
    },
    transactionForTxid: txid =>
      attempt(
        'transaction',
        () => inner.transactionForTxid(txid),
        entry => (entry ? null : 'no bytes'),
        null
      ),
    outputStatus: outpoint =>
      attempt(
        'output status',
        () => inner.outputStatus(outpoint),
        status => (status === 'unknown' ? 'unknown' : null),
        'unknown' as const
      )
  }
  const markerHistory = inner.markerHistory
  if (markerHistory) {
    lookup.markerHistory = script =>
      attempt(
        'address history',
        () => markerHistory.call(inner, script),
        history => (history.status === 'unknown' ? history.reason : null),
        stoppedHistory
      )
  }
  return { lookup, failure: () => failure }
}
