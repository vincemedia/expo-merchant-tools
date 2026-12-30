import { BroadcasterUnavailable, broadcasterUrl, transactionStatus } from '../src/pos/broadcaster'
import { check } from '../src/pos/store'

type Chain = 'test' | 'main'
export type Policy = 'network' | 'multiple' | 'dual'
export function verification(chain: Chain) {
  const primary = broadcasterUrl(chain, process.env.BSV_BROADCASTER_URL)
  const backup = process.env.BSV_SECOND_BROADCASTER_URL
    ? broadcasterUrl(chain, process.env.BSV_SECOND_BROADCASTER_URL)
    : undefined
  const policy = process.env.BSV_VERIFICATION || 'network'
  if (policy !== 'network' && policy !== 'multiple' && policy !== 'dual') throw Error('Invalid BSV_VERIFICATION')
  check(policy !== 'dual' || backup, 'Dual verification requires a second broadcaster.')
  check(!backup || new URL(primary).hostname !== new URL(backup).hostname, 'Use distinct broadcaster hosts.')
  return { primary, backup, policy: policy as Policy }
}

export async function paymentHealth(chain: Chain) {
  const { primary, backup, policy } = verification(chain)
  const healthy = await Promise.all(
    [primary, ...(backup ? [backup] : [])].map(async url => {
      try {
        const r = await fetch(url + '/health', { redirect: 'error', signal: AbortSignal.timeout(4500) })
        return r.ok && (await r.json()).healthy === true
      } catch {
        return false
      }
    })
  )
  return policy === 'dual' ? healthy.every(Boolean) : healthy.some(Boolean)
}

// Only known, signed merchant receipts reach this function. Never send the payment
// frame or an invoice to a secondary service. Keep stricter issued terms on retries.
export async function paymentEvidence(chain: Chain, id: string, issued?: Policy, reconcile = false) {
  const { primary, backup, policy } = verification(chain)
  const both = reconcile || policy === 'dual' || issued === 'dual'
  const multiple = policy === 'multiple' || issued === 'multiple'
  const read = async (url: string) => {
    try {
      const status = await transactionStatus(url, id, { multiple })
      return status === 'mined' ? 'seen' : status
    } catch (error) {
      return error instanceof BroadcasterUnavailable ? ('unknown' as const) : ('invalid' as const)
    }
  }
  const [first, second] = await Promise.all([read(primary), backup ? read(backup) : undefined])
  const states = [first, second]
  if (states.includes('conflict')) return 'conflict'
  if (states.includes('rejected')) return 'rejected'
  if (states.includes('invalid')) return 'invalid'
  if (both) return first === 'seen' && second === 'seen' ? 'dual_verified' : 'awaiting_dual'
  if (first === 'seen') return 'verified'
  if (first === 'unknown' && second === 'seen') return 'backup_verified'
  if (first === 'pending' || second === 'pending') return multiple ? 'awaiting_multiple' : 'pending'
  return 'unknown'
}
export function confirmed(result: Awaited<ReturnType<typeof paymentEvidence>>) {
  return result === 'verified' || result === 'backup_verified' || result === 'dual_verified'
}
