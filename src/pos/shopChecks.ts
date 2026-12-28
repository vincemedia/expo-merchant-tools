import { check, empty, type Store, type Basket } from './store'
import type { Config, makeClient } from './transport'

export type Checks = {
  gateway: boolean
  cashier: boolean
  store: boolean
  recovery: boolean
  quoteUntil: number
  team?: boolean
  issues: Partial<Record<'gateway' | 'store' | 'rate' | 'team', string>>
  price?: number
  provider?: string
}
export async function inspectShop(
  api: Pick<ReturnType<typeof makeClient>, 'info' | 'discover' | 'quote' | 'gateway'>,
  c: Config,
  s: Store
) {
  check(c.user === c.owner, 'Owner access required')
  const result: Checks = { gateway: false, store: false, cashier: false, recovery: false, quoteUntil: 0, issues: {} }
  await Promise.all([
    (async () => {
      const info = await api.info(c.gateway)
      if (info.owner !== c.owner || info.user !== c.owner) {
        result.issues.gateway =
          'The receiving identity differs. Check the owner wallet and the gateway address before taking payments.'
        return
      }
      result.gateway = true
      result.cashier = info.cashier?.state === 'active'
      const team = await api.gateway<{ identity: string; state: string }[]>(c.gateway, 'cashiers')
      result.team = team.some(x => x.identity !== c.owner && x.state === 'active' && !!s.staff[x.identity])
    })().catch(error => {
      if (result.gateway) result.issues.team = 'Could not load cashier approvals. Check owner access and retry.'
      else
        result.issues.gateway = /network mismatch/i.test(String(error))
          ? 'The wallet and gateway networks differ. Check the app build.'
          : 'Cannot reach the gateway. Check the service address, wallet access and connection.'
    }),
    (async () => {
      const shop = await api.discover(c.api, c.owner, c.gateway)
      if (shop.configured !== true || shop.name !== s.config.name) {
        result.issues.store = 'This service did not return the expected shop. Check the store address and owner.'
        return
      }
      result.store = true
      result.recovery = shop.recoveryReady === true
    })().catch(() => {
      result.issues.store = 'Cannot load shop settings. Check the store address and database connection.'
    }),
    (async () => {
      const q = await api.quote(c)
      if (
        Number.isSafeInteger(q.rate) &&
        q.rate > 0 &&
        q.source &&
        Number.isSafeInteger(q.expires) &&
        q.expires > Date.now() &&
        q.expires <= Date.now() + 120000
      ) {
        result.quoteUntil = q.expires
        result.price = q.rate
        result.provider = q.source.split('/')[0]
      } else result.issues.rate = 'The price is invalid or expired. Check your clock and refresh the quote.'
    })().catch(error => {
      result.issues.rate = /prices differ|sources are identical/i.test(String(error))
        ? 'The rate providers disagree. Ask your operator to check both feeds.'
        : 'No fresh price. Check the connection and currency, then retry before taking BSV.'
    })
  ])
  return result
}
export function rehearsal(network: 'main' | 'test', basket: Basket): Basket {
  check(network === 'test', 'Test checkout is only available on testnet.')
  check(!basket.lines.length && !basket.tab, 'Finish the current order first.')
  return { ...empty(), lines: [{ id: 'custom', name: 'Testnet checkout', price: 100, qty: 1 }] }
}

export function diagnostics(checks: Checks, chain: 'main' | 'test', paid: boolean, now = Date.now()) {
  const status = (flag?: boolean) => (flag === undefined ? 'unknown' : flag ? 'yes' : 'no')
  return [
    'Merchant Tools · ' + chain + ' · ' + new Date(now).toISOString(),
    'Gateway connected ' + status(checks.gateway),
    'Till approved ' + status(checks.cashier),
    'Store available ' + status(checks.store),
    'Recovery ready ' + status(checks.recovery),
    'Team ready ' + status(checks.team),
    'Fresh quote ' + status(checks.quoteUntil > now),
    'Paid BSV receipt on file ' + status(paid),
    ...Object.values(checks.issues)
  ].join('\n')
}
