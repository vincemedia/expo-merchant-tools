import { Hash, Utils } from '@bsv/sdk'
import type { Store } from '../store'

export const loyaltyColors = { Blue: '#145ae0', Plum: '#672d78', Forest: '#126449' }
export function stampAward(program: Store['program'], sale: { total: number; tip: number }) {
  return Math.floor((sale.total - sale.tip) / program.step) * (program.perStep ?? 1)
}
export type Tier = { reward: string; goal: number }
export function tiers(p: Store['program']): Tier[] {
  return [{ reward: p.reward, goal: p.goal }, ...(p.extras || [])]
}
export function matchingReward(s: Store, claim: { goal: number; reward: string }) {
  const match = tiers(s.program).filter(
    t => t.goal === claim.goal && s.items.some(i => i.id === t.reward && i.name === claim.reward)
  )
  if (match.length !== 1) throw Error('Check the reward and start again.')
  return match[0]
}
export type Voucher = {
  id: string
  reward: string
  serial?: string
  at: number
  expires: number
  used?: number
  sale?: string
  cancelled?: number
}
export function voucherCode(input: string) {
  const code = input
    .trim()
    .replace(/^mt-voucher:/i, '')
    .replace(/[ -]/g, '')
    .toUpperCase()
  if (!/^[A-F0-9]{20}$/.test(code)) throw Error('Enter all 20 characters of the product voucher.')
  return code
}
export function voucherID(input: string) {
  return Utils.toHex(Hash.sha256(Utils.toArray('merchant tools voucher ' + voucherCode(input), 'utf8')))
}
export function voucherStatus(v: Voucher, now = Date.now()) {
  return v.used !== undefined
    ? 'Used'
    : v.cancelled !== undefined
      ? 'Cancelled'
      : v.expires <= now
        ? 'Expired'
        : 'Available'
}
