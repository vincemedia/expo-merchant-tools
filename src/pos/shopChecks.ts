import { check, empty, type Store, type Basket } from './store'
import type { Config, makeClient } from './transport'

export type Checks = {
  gateway: boolean
  cashier: boolean
  store: boolean
  recovery: boolean
  quoteUntil: number
  team?: boolean
}
export async function inspectShop(
  api: Pick<ReturnType<typeof makeClient>, 'info' | 'discover' | 'quote' | 'gateway'>,
  c: Config,
  s: Store
) {
  check(c.user === c.owner, 'Owner access required')
  const result: Checks = { gateway: false, store: false, cashier: false, recovery: false, quoteUntil: 0 }
  await Promise.all([
    (async () => {
      const info = await api.info(c.gateway)
      if (info.owner !== c.owner || info.user !== c.owner) return
      result.gateway = true
      result.cashier = info.cashier?.state === 'active'
      const team = await api.gateway<{ identity: string; state: string }[]>(c.gateway, 'cashiers')
      result.team = team.some(x => x.identity !== c.owner && x.state === 'active' && !!s.staff[x.identity])
    })().catch(() => {}),
    (async () => {
      const shop = await api.discover(c.api, c.owner, c.gateway)
      if (shop.configured !== true || shop.name !== s.config.name) return
      result.store = true
      result.recovery = shop.recoveryReady === true
    })().catch(() => {}),
    (async () => {
      const q = await api.quote(c)
      if (
        Number.isSafeInteger(q.rate) &&
        q.rate > 0 &&
        q.source &&
        Number.isSafeInteger(q.expires) &&
        q.expires > Date.now() &&
        q.expires <= Date.now() + 120000
      )
        result.quoteUntil = q.expires
    })().catch(() => {})
  ])
  return result
}
export function rehearsal(network: 'main' | 'test', basket: Basket): Basket {
  check(network === 'test', 'Test checkout is only available on testnet.')
  check(!basket.lines.length && !basket.tab, 'Finish the current order first.')
  return { ...empty(), lines: [{ id: 'custom', name: 'Testnet checkout', price: 100, qty: 1 }] }
}
