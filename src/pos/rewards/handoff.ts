import { z } from 'zod'
import type { Signed } from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import { readClaim } from './claim'
import { readProof } from './token'
import { check } from '../store'
const id = z.string().regex(/^[a-zA-Z0-9-]{1,80}$/)
export const handoff = z
  .object({
    kind: z.literal('mt.reward.v1'),
    owner: z.string(),
    network: z.enum(['main', 'test']),
    device: id,
    serial: z.string().regex(/^[0-9a-f]{32}$/),
    tip: z.string().regex(/^[a-f0-9]{64}$/),
    expires: z.number().int(),
    sale: id.optional(),
    fragment: z.string().max(800).optional(),
    proof: z.string().max(1024).optional()
  })
  .strict()
export type Handoff = Signed<z.infer<typeof handoff>>
export function details(request: Handoff, now = Date.now()) {
  const p = handoff.parse(request.payload)
  check(p.expires > now && p.expires <= now + 195000, 'Expired till request. Scan the card again.')
  if (p.sale) {
    check(!p.fragment && !p.proof, 'Invalid points request')
    return { p }
  }
  const claim = readClaim(p.fragment || '', '', now)
  check(
    claim.serial !== undefined &&
      claim.goal > 0 &&
      claim.network === p.network &&
      claim.serial === p.serial &&
      claim.tip === p.tip &&
      claim.expires === p.expires,
    'Wrong reward request'
  )
  return { p, claim, proof: readProof(p.proof || '', claim.challenge, p.serial) }
}
