import type { WalletPermissionsManager } from '@bsv/wallet-toolbox-client'

export type PermissionToken = Awaited<ReturnType<WalletPermissionsManager['listSpendingAuthorizations']>>[number]
export type PermissionsLike = Pick<
  WalletPermissionsManager,
  | 'listSpendingAuthorizations'
  | 'listProtocolPermissions'
  | 'listBasketAccess'
  | 'listCertificateAccess'
  | 'revokePermissions'
  | 'querySpentSince'
>
export type SiteAccess = {
  /** the originator as the wallet stores it */
  origin: string
  /** the host to show */
  site: string
  /** false for an unverified site: its originator is `<host>.g<10 base32>.unverified.invalid` */
  verified: boolean
  /** what the site may spend each month, in satoshis; null when it holds no spending token */
  monthlyLimit: number | null
  /** spent this calendar month; null when it could not be read */
  spentThisMonth: number | null
  /** how many permission tokens the site holds in all */
  count: number
  /** the tokens, kept for removal */
  tokens: PermissionToken[]
}

const UNVERIFIED = /^(.+)\.g[a-z2-7]{10}\.unverified\.invalid$/

export function siteName(origin: string): { site: string; verified: boolean } {
  const m = UNVERIFIED.exec(origin)
  return m ? { site: m[1], verified: false } : { site: origin, verified: true }
}

const tokenKey = (t: PermissionToken) => `${t.txid}.${t.outputIndex}`

/** The wallet lists each kind of token on its own. No `privileged` argument lists both kinds of protocol token. */
async function listTokens(manager: PermissionsLike): Promise<{ all: PermissionToken[]; spending: PermissionToken[] }> {
  const [spending, protocol, basket, certificate] = await Promise.all([
    manager.listSpendingAuthorizations({}),
    manager.listProtocolPermissions({}),
    manager.listBasketAccess({}),
    manager.listCertificateAccess({})
  ])
  return {
    all: [...spending, ...protocol, ...basket, ...certificate] as PermissionToken[],
    spending: spending as PermissionToken[]
  }
}

export async function listSiteAccess(managers: PermissionsLike[]): Promise<SiteAccess[]> {
  const seen = new Set<string>()
  const byOrigin = new Map<string, PermissionToken[]>()
  // a spending token is read through the manager that listed it
  const spendingOwner = new Map<string, PermissionsLike>()
  const spendingTokens = new Map<string, PermissionToken>()
  for (const manager of managers) {
    if (!manager) continue
    const { all, spending } = await listTokens(manager)
    for (const token of spending) {
      const key = tokenKey(token)
      if (!spendingOwner.has(key)) spendingOwner.set(key, manager)
      spendingTokens.set(key, token)
    }
    for (const token of all) {
      const key = tokenKey(token)
      if (seen.has(key)) continue
      seen.add(key)
      const list = byOrigin.get(token.originator)
      if (list) list.push(token)
      else byOrigin.set(token.originator, [token])
    }
  }

  const sites: SiteAccess[] = []
  for (const [origin, tokens] of byOrigin) {
    let best: PermissionToken | undefined
    for (const token of tokens) {
      if (!spendingTokens.has(tokenKey(token))) continue
      const amount = (token as { authorizedAmount?: number }).authorizedAmount
      if (typeof amount !== 'number') continue
      if (!best || amount > (best as { authorizedAmount: number }).authorizedAmount) best = token
    }
    let monthlyLimit: number | null = null
    let spentThisMonth: number | null = null
    if (best) {
      monthlyLimit = (best as { authorizedAmount: number }).authorizedAmount
      try {
        spentThisMonth = await spendingOwner.get(tokenKey(best))!.querySpentSince(best as any)
      } catch {
        spentThisMonth = null
      }
    }
    sites.push({ origin, ...siteName(origin), monthlyLimit, spentThisMonth, count: tokens.length, tokens })
  }

  sites.sort((a, b) => {
    if ((a.monthlyLimit !== null) !== (b.monthlyLimit !== null)) return a.monthlyLimit !== null ? -1 : 1
    if (a.monthlyLimit !== null && b.monthlyLimit !== null && a.monthlyLimit !== b.monthlyLimit) {
      return b.monthlyLimit - a.monthlyLimit
    }
    return a.site < b.site ? -1 : a.site > b.site ? 1 : 0
  })
  return sites
}

export type RemoveResult = 'removed' | 'partial' | 'failed'

const ROUNDS = 3

/**
 * Remove every permission token of a site. A revoke can resolve and still leave tokens behind (it spends outputs
 * on chain), so list again after each round and report what the final list shows.
 */
export async function removeSiteAccess(managers: PermissionsLike[], origin: string): Promise<RemoveResult> {
  const tokensOf = async () => (await listSiteAccess(managers)).find(s => s.origin === origin)?.tokens ?? []
  let tokens = await tokensOf()
  const start = tokens.length
  if (start === 0) return 'removed'
  const manager = managers.find(Boolean)
  for (let round = 0; round < ROUNDS; round++) {
    try {
      await manager!.revokePermissions(tokens as any)
    } catch {
      // best effort: the re-list below decides the result
    }
    tokens = await tokensOf()
    if (tokens.length === 0) return 'removed'
  }
  return tokens.length < start ? 'partial' : 'failed'
}
