import { z } from 'zod'
import type { Providers, Settlement } from './settlement'
import type { Payment } from '../payments'
const minor = z.number().int().safe().nonnegative()
const settlement = z
  .object({
    paymentId: z.string().uuid(),
    txid: z.string().regex(/^[0-9a-f]{64}$/),
    reference: z.string().trim().min(1).max(128),
    currency: z.string().regex(/^[A-Z]{3}$/),
    gross: minor.positive(),
    fee: minor,
    net: minor,
    sats: minor.positive(),
    at: minor.positive()
  })
  .strict()

// Read only. The provider cannot choose the receiving wallet or mark an order paid.
export function settlementProvider(
  origin: string,
  token: string,
  network: Payment['network'],
  request: typeof fetch = fetch
): Providers['settlement'] {
  const base = new URL(origin)
  if (base.protocol !== 'https:' || base.origin !== origin || token.length < 32)
    throw Error('Use an HTTPS settlement origin and dedicated token')
  return {
    async lookup(p) {
      if (p.network !== network || p.status !== 'accepted' || !p.txid || !z.string().uuid().safeParse(p.id).success)
        throw Error('Check payment and settlement network')
      const response = await request(base.origin + '/v1/settlements/' + network + '/' + p.id, {
        headers: { authorization: 'Bearer ' + token, accept: 'application/json' },
        cache: 'no-store',
        redirect: 'error',
        signal: AbortSignal.timeout(6000)
      })
      if (response.status === 404) return undefined
      if (response.status !== 200 || !response.body) throw Error('Settlement service unavailable')
      const reader = response.body.getReader()
      const chunks: Uint8Array[] = []
      let size = 0
      for (;;) {
        const { done, value } = await reader.read()
        if (done) break
        size += value.length
        if (size > 8192) {
          await reader.cancel()
          throw Error('Settlement response too large')
        }
        chunks.push(value)
      }
      const row: Settlement = settlement.parse(JSON.parse(Buffer.concat(chunks).toString()))
      if (
        row.paymentId !== p.id ||
        row.txid !== p.txid ||
        row.sats !== p.sats ||
        row.currency !== p.currency ||
        row.gross - row.fee !== row.net
      )
        throw Error('Settlement mismatch')
      return row
    }
  }
}
