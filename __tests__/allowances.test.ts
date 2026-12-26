import { listSiteAccess, removeSiteAccess, siteName } from '../src/connections/allowances'

type Tok = { txid: string; outputIndex: number; originator: string; authorizedAmount?: number }
type Kind = 'spending' | 'protocol' | 'basket' | 'certificate'

function fakeManager(
  initial: Partial<Record<Kind, Tok[]>> = {},
  opts: { revoke?: (m: any, tokens: Tok[]) => Promise<void>; spent?: (t: Tok) => Promise<number>; failList?: Kind } = {}
) {
  const store: Record<Kind, Tok[]> = {
    spending: [...(initial.spending ?? [])],
    protocol: [...(initial.protocol ?? [])],
    basket: [...(initial.basket ?? [])],
    certificate: [...(initial.certificate ?? [])]
  }
  const list = (kind: Kind) => async () => {
    if (opts.failList === kind) throw new Error('list failed')
    return [...store[kind]]
  }
  const m: any = {
    store,
    listSpendingAuthorizations: jest.fn(list('spending')),
    listProtocolPermissions: jest.fn(list('protocol')),
    listBasketAccess: jest.fn(list('basket')),
    listCertificateAccess: jest.fn(list('certificate')),
    querySpentSince: jest.fn(opts.spent ?? (async () => 0)),
    revokePermissions: jest.fn(async (tokens: Tok[]) => {
      if (opts.revoke) return opts.revoke(m, tokens)
      const keys = new Set(tokens.map(t => `${t.txid}.${t.outputIndex}`))
      for (const k of Object.keys(store) as Kind[])
        store[k] = store[k].filter(t => !keys.has(`${t.txid}.${t.outputIndex}`))
    })
  }
  return m
}

const t = (txid: string, originator: string, authorizedAmount?: number): Tok => ({
  txid,
  outputIndex: 0,
  originator,
  ...(authorizedAmount === undefined ? {} : { authorizedAmount })
})

describe('siteName', () => {
  it('keeps a verified origin', () => {
    expect(siteName('example.com')).toEqual({ site: 'example.com', verified: true })
  })
  it('strips the unverified suffix', () => {
    expect(siteName('example.com.gabcdefg234.unverified.invalid')).toEqual({ site: 'example.com', verified: false })
  })
  it('keeps a malformed unverified suffix as given', () => {
    const bad = 'example.com.gABCDEFG234.unverified.invalid'
    expect(siteName(bad)).toEqual({ site: bad, verified: true })
    const short = 'example.com.gabc.unverified.invalid'
    expect(siteName(short)).toEqual({ site: short, verified: true })
  })
})

describe('listSiteAccess', () => {
  it('groups the four kinds of token by site and counts them', async () => {
    const m = fakeManager({
      spending: [t('a', 'one.com', 1000)],
      protocol: [t('b', 'one.com'), t('c', 'two.com')],
      basket: [t('d', 'one.com')],
      certificate: [t('e', 'two.com')]
    })
    const sites = await listSiteAccess([m])
    const one = sites.find(s => s.site === 'one.com')!
    const two = sites.find(s => s.site === 'two.com')!
    expect(one.count).toBe(3)
    expect(one.tokens).toHaveLength(3)
    expect(two.count).toBe(2)
    expect(one.verified).toBe(true)
    expect(one.origin).toBe('one.com')
  })

  it('counts the same token seen through two managers once', async () => {
    const a = fakeManager({ protocol: [t('x', 'one.com')] })
    const b = fakeManager({ protocol: [t('x', 'one.com')] })
    const sites = await listSiteAccess([a, b])
    expect(sites).toHaveLength(1)
    expect(sites[0].count).toBe(1)
  })

  it('skips a missing manager', async () => {
    const a = fakeManager({ protocol: [t('x', 'one.com')] })
    const sites = await listSiteAccess([undefined as any, a])
    expect(sites).toHaveLength(1)
  })

  it('reads monthlyLimit and spentThisMonth from the spending token', async () => {
    const m = fakeManager({ spending: [t('a', 'one.com', 5000)] }, { spent: async () => 1200 })
    const [s] = await listSiteAccess([m])
    expect(s.monthlyLimit).toBe(5000)
    expect(s.spentThisMonth).toBe(1200)
  })

  it('uses the largest authorizedAmount when a site holds several spending tokens', async () => {
    const m = fakeManager({ spending: [t('a', 'one.com', 100), t('b', 'one.com', 900)] })
    const [s] = await listSiteAccess([m])
    expect(s.monthlyLimit).toBe(900)
  })

  it('sets spentThisMonth to null when querySpentSince throws', async () => {
    const m = fakeManager(
      { spending: [t('a', 'one.com', 5000)] },
      {
        spent: async () => {
          throw new Error('nope')
        }
      }
    )
    const [s] = await listSiteAccess([m])
    expect(s.monthlyLimit).toBe(5000)
    expect(s.spentThisMonth).toBeNull()
  })

  it('gives a site with only a protocol token a null monthlyLimit', async () => {
    const m = fakeManager({ protocol: [t('a', 'one.com')] })
    const [s] = await listSiteAccess([m])
    expect(s.monthlyLimit).toBeNull()
    expect(s.spentThisMonth).toBeNull()
    expect(m.querySpentSince).not.toHaveBeenCalled()
  })

  it('marks an unverified site', async () => {
    const m = fakeManager({ protocol: [t('a', 'one.com.gabcdefg234.unverified.invalid')] })
    const [s] = await listSiteAccess([m])
    expect(s.site).toBe('one.com')
    expect(s.verified).toBe(false)
    expect(s.origin).toBe('one.com.gabcdefg234.unverified.invalid')
  })

  it('sorts spending sites first, larger limit first, then by site', async () => {
    const m = fakeManager({
      spending: [t('a', 'small.com', 100), t('b', 'big.com', 9000)],
      protocol: [t('c', 'alpha.com'), t('d', 'beta.com')]
    })
    const sites = await listSiteAccess([m])
    expect(sites.map(s => s.site)).toEqual(['big.com', 'small.com', 'alpha.com', 'beta.com'])
  })

  it('rejects when a listing throws', async () => {
    const m = fakeManager({ protocol: [t('a', 'one.com')] }, { failList: 'basket' })
    await expect(listSiteAccess([m])).rejects.toThrow('list failed')
  })

  it('rejects when the second manager listing throws', async () => {
    const a = fakeManager({ protocol: [t('a', 'one.com')] })
    const b = fakeManager({}, { failList: 'certificate' })
    await expect(listSiteAccess([a, b])).rejects.toThrow('list failed')
  })
})

describe('removeSiteAccess', () => {
  it('removes every token of the site, including two spending tokens', async () => {
    const m = fakeManager({
      spending: [t('a', 'one.com', 100), t('b', 'one.com', 200)],
      protocol: [t('c', 'one.com')],
      basket: [t('d', 'one.com')]
    })
    expect(await removeSiteAccess([m], 'one.com')).toBe('removed')
    expect(await listSiteAccess([m])).toEqual([])
  })

  it('leaves other sites alone', async () => {
    const m = fakeManager({ protocol: [t('a', 'one.com'), t('b', 'two.com')] })
    expect(await removeSiteAccess([m], 'one.com')).toBe('removed')
    const left = await listSiteAccess([m])
    expect(left.map(s => s.site)).toEqual(['two.com'])
  })

  it('revokes through the first manager only', async () => {
    const a = fakeManager({ protocol: [t('a', 'one.com')] })
    const b = fakeManager({})
    await removeSiteAccess([a, b], 'one.com')
    expect(a.revokePermissions).toHaveBeenCalled()
    expect(b.revokePermissions).not.toHaveBeenCalled()
  })

  it('revokes tokens that only the second (unverified) manager lists, through the first manager', async () => {
    // both managers sit over one wallet: a revoke on the first spends the tokens the second listed
    const origin = 'one.com.gabcdefg234.unverified.invalid'
    const b = fakeManager({ spending: [t('s', origin, 500)], protocol: [t('p', origin)] })
    const a = fakeManager(
      {},
      {
        revoke: async (_m, tokens) => {
          const keys = new Set(tokens.map(x => `${x.txid}.${x.outputIndex}`))
          for (const k of Object.keys(b.store) as Kind[])
            b.store[k] = b.store[k].filter((x: Tok) => !keys.has(`${x.txid}.${x.outputIndex}`))
        }
      }
    )
    expect(await removeSiteAccess([a, b], origin)).toBe('removed')
    expect(a.revokePermissions).toHaveBeenCalledTimes(1)
    expect(a.revokePermissions.mock.calls[0][0].map((x: Tok) => x.txid).sort()).toEqual(['p', 's'])
    expect(b.revokePermissions).not.toHaveBeenCalled()
    expect(await listSiteAccess([a, b])).toEqual([])
  })

  it('returns partial when revoke drops some tokens only', async () => {
    const m = fakeManager(
      { protocol: [t('a', 'one.com'), t('b', 'one.com'), t('c', 'one.com'), t('d', 'one.com')] },
      {
        revoke: async (mm, tokens) => {
          const drop = new Set(tokens.slice(0, Math.floor(tokens.length / 2)).map(x => x.txid))
          // drop half on the first call only
          if (mm.revokePermissions.mock.calls.length > 1) return
          mm.store.protocol = mm.store.protocol.filter((x: Tok) => !drop.has(x.txid))
        }
      }
    )
    expect(await removeSiteAccess([m], 'one.com')).toBe('partial')
  })

  it('returns failed when revoke throws every round and nothing changed', async () => {
    const m = fakeManager(
      { protocol: [t('a', 'one.com')] },
      {
        revoke: async () => {
          throw new Error('revoke failed')
        }
      }
    )
    expect(await removeSiteAccess([m], 'one.com')).toBe('failed')
    expect(m.revokePermissions).toHaveBeenCalledTimes(3)
  })

  it('does not say removed on a revoke that resolves but removes nothing', async () => {
    const m = fakeManager({ protocol: [t('a', 'one.com')] }, { revoke: async () => {} })
    expect(await removeSiteAccess([m], 'one.com')).toBe('failed')
  })

  it('returns removed for an unknown origin without calling revoke', async () => {
    const m = fakeManager({ protocol: [t('a', 'one.com')] })
    expect(await removeSiteAccess([m], 'nothere.com')).toBe('removed')
    expect(m.revokePermissions).not.toHaveBeenCalled()
  })

  it('rejects when the re-list throws', async () => {
    const m = fakeManager({ protocol: [t('a', 'one.com')] }, { failList: 'basket' })
    await expect(removeSiteAccess([m], 'one.com')).rejects.toThrow('list failed')
  })
})
