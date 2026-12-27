import { check } from './store'

export function broadcasterUrl(chain: 'main' | 'test', override?: string) {
  const url = new URL(
    override ||
      (chain === 'main'
        ? 'https://arcade-us-1.bsvblockchain.tech'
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
  check(/^[0-9a-f]{64}$/.test(id), 'Invalid transaction ID')
  const abort = new AbortController()
  const timer = setTimeout(() => abort.abort(), 5000)
  try {
    const res = await fetch(base + '/tx/' + id, {
      signal: abort.signal,
      redirect: 'error',
      headers: { 'Cache-Control': 'no-cache' }
    })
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
    return seen.has(row.txStatus) ? 'seen' : 'pending'
  } finally {
    clearTimeout(timer)
  }
}

export function requireSeen(state: Verdict) {
  check(state !== 'conflict' && state !== 'rejected', 'Check transaction with the owner. Do not collect again.')
  check(state === 'seen', 'Waiting for network verification. Retry confirmation.')
}
