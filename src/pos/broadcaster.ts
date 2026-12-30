import { check } from './store'

export function broadcasterUrl(chain: 'main' | 'test', override?: string) {
  const url = new URL(
    override ||
      (chain === 'main'
        ? 'https://arcade-v2-us-1.bsvblockchain.tech'
        : 'https://arcade-v2-testnet-us-1.bsvblockchain.tech')
  )
  check(
    url.protocol === 'https:' && !url.username && !url.password && !url.search && !url.hash,
    'Invalid broadcaster URL'
  )
  return url.toString().replace(/\/+$/, '')
}

const seen = new Set(['SEEN_ON_NETWORK', 'SEEN_MULTIPLE_NODES', 'STUMP_PROCESSING', 'MINED', 'IMMUTABLE'])
export type Verdict = 'seen' | 'unknown' | 'pending' | 'conflict' | 'rejected'

// A signed receipt proves merchant acceptance. Only an independent read of
// the exact transaction can establish its current network status.
export async function verdict(base: string, id: string): Promise<Verdict> {
  const state = await transactionStatus(base, id)
  return state === 'mined' ? 'seen' : state
}
export class BroadcasterUnavailable extends Error {}
export async function transactionStatus(
  base: string,
  id: string,
  policy?: { multiple: boolean }
): Promise<Verdict | 'mined'> {
  check(/^[0-9a-f]{64}$/.test(id), 'Invalid transaction ID')
  const abort = new AbortController()
  const timer = setTimeout(() => abort.abort(), 5000)
  try {
    let res: Response | undefined
    try {
      res = await fetch(base + '/tx/' + id, {
        signal: abort.signal,
        redirect: 'error',
        headers: { 'Cache-Control': 'no-cache' }
      })
    } catch (error) {
      if (!policy) throw error
      throw new BroadcasterUnavailable('Waiting for the broadcaster. Retry confirmation.')
    }
    if (policy && (res.status === 429 || res.status >= 500))
      throw new BroadcasterUnavailable('Waiting for the broadcaster. Retry confirmation.')
    if (res.status === 404) return 'unknown'
    check(res.ok, 'Waiting for the broadcaster. Retry confirmation.')
    const row = await res.json()
    check(
      row?.txid === id &&
        typeof row.txStatus === 'string' &&
        (row.competingTxs == null || Array.isArray(row.competingTxs)),
      'Waiting for a valid transaction status.'
    )
    if (row.competingTxs?.length || row.txStatus === 'DOUBLE_SPEND_ATTEMPTED') return 'conflict'
    if (row.txStatus === 'REJECTED') return 'rejected'
    if (['MINED', 'IMMUTABLE'].includes(row.txStatus)) return 'mined'
    if (policy?.multiple && row.txStatus !== 'SEEN_MULTIPLE_NODES') return 'pending'
    return seen.has(row.txStatus) ? 'seen' : 'pending'
  } finally {
    clearTimeout(timer)
  }
}

export function requireSeen(state: Verdict) {
  check(state !== 'conflict' && state !== 'rejected', 'Check transaction with the owner. Do not collect again.')
  check(state === 'seen', 'Waiting for network verification. Retry confirmation.')
}

// POST can succeed just before a rejection, or time out after acceptance.
// Keep the signed bytes intact and use only the independent read for success.
export async function confirmSavedUpdate(base: string, id: string, ef: string, beforePost?: () => Promise<void>) {
  let state = await verdict(base, id)
  let refused = false
  if (state === 'unknown') {
    await beforePost?.()
    const abort = new AbortController()
    const timer = setTimeout(() => abort.abort(), 10000)
    try {
      const res = await fetch(base + '/tx', {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: ef,
        signal: abort.signal,
        redirect: 'error'
      })
      if (res.status === 400) {
        const body = await res.json()
        const reason = [body.error, body.reason, body.detail].join(' ')
        refused = body.status !== 476 && !/\b(TX_EXISTS|txn-already-known|UNREACHABLE)\b/.test(reason)
      }
    } catch {
      // The response can be lost. Retry the status lookup, never create a new spend.
    } finally {
      clearTimeout(timer)
    }
  }
  for (const delay of [0, 1000, 2500, 4000]) {
    if (state !== 'unknown' && state !== 'pending') break
    if (delay) await new Promise(resolve => setTimeout(resolve, delay))
    state = await verdict(base, id)
    if (refused && state === 'unknown') throw Error('Check the saved loyalty transaction with the owner.')
  }
  requireSeen(state)
}
