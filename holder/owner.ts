import { WalletClient } from '@bsv/sdk'
import { randomId, sign, type Rpc } from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import { connectForPayment } from './handoff'
import type { Refund } from '../packages/payments'
import type { Dashboard } from '../server/dashboard'
export type Filter = {
  page: number
  refundPage: number
  search: string
  status?: string
  attention?: boolean
  queue?: 'late' | 'unmatched' | 'delivery' | 'exceptions' | 'checking' | 'expired'
  from?: number
  until?: number
}
export type Setup = { name: string; currency: string; tax: number; included: boolean }
export type OnlineTill = { id: string; state: string; gateway: string }
export async function connectOwner() {
  const wallet = new WalletClient('auto', location.hostname)
  const network = await connectForPayment(wallet)
  const { publicKey: owner } = await wallet.getPublicKey({ identityKey: true })
  const chain = network === 'mainnet' ? 'main' : 'test'
  async function rpc<T>(method: string, params: Record<string, unknown>) {
    if ((await wallet.getNetwork({})).network !== network) throw Error('Network changed')
    const signed = await sign<Rpc>(
      wallet,
      {
        version: 1,
        method,
        nonce: randomId(),
        time: Date.now(),
        body: { owner, chain, ...JSON.parse(JSON.stringify(params)) }
      },
      location.hostname
    )
    if (signed.identityKey !== owner) throw Error('Wallet changed')
    const res = await fetch('/api/store', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(15000),
      body: JSON.stringify(signed)
    })
    if (!res.ok) throw Error('Owner access required')
    return (await res.json()).result as T
  }
  return {
    network,
    owner,
    terminal: (merchant: string, query: Record<string, unknown>) =>
      rpc<{ name: string; currency: string; network: string; url?: string }>('mt.terminal', { owner: merchant, query }),
    async checkShop() {
      const options: RequestInit = { cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(8000) }
      const status = await fetch('/api/store', { ...options, method: 'HEAD' })
      if (status.status !== 204)
        return 'The shop service is unavailable. Check your installation and database migration.'
      const expected = status.headers.get('x-store-network')
      if (expected !== 'testnet' && expected !== 'mainnet')
        return 'The shop did not report a network. Verify the store address.'
      if (expected !== network)
        return 'This shop uses ' + expected + '. Switch your owner wallet to ' + expected + ' and reconnect.'
      const res = await fetch('/api/v1/terminal', options)
      if (!res.ok || (await res.json()).owner !== owner)
        return 'The wallet identity differs from this shop. Compare the public key in your installer, then switch to the owner wallet.'
    },
    discover: () => rpc<{ configured: boolean; online?: boolean }>('mt.setup', {}),
    create: (settings: Setup) =>
      rpc('mt.setup', { command: { id: randomId(), device: 'web', action: { type: 'settings', settings } } }),
    online: async (method?: 'invite' | 'approve' | 'revoke', id?: string) => {
      if ((await wallet.getNetwork({})).network !== network) throw Error('Network changed')
      const recovery = method
        ? await sign<Rpc>(
            wallet,
            {
              version: 1,
              method,
              nonce: randomId(),
              time: Date.now(),
              body: method === 'invite' ? {} : { cashier: id }
            },
            location.hostname
          )
        : undefined
      return rpc<OnlineTill>('mt.onlineTill', { recovery })
    },
    store: (action?: import('../src/pos/store').Action, expectedRevision?: string) =>
      rpc<import('../src/pos/store').Store>('mt.store', {
        expectedRevision,
        command: action ? { id: randomId(), device: 'web', action } : undefined
      }),
    launch: (query: import('../server/launch').LaunchCommand) =>
      rpc<import('../server/launch').Launch>('mt.launch', { query }),
    launchCheck: async (invoice?: string) => {
      if ((await wallet.getNetwork({})).network !== network) throw Error('Network changed')
      const recovery = await sign<Rpc>(
        wallet,
        { version: 1, method: 'mt.statement', nonce: randomId(), time: Date.now(), body: invoice ? { invoice } : {} },
        location.hostname
      )
      return rpc<import('../server/launchCheck').LaunchCheck>('mt.launchCheck', { recovery })
    },
    price: () => rpc<Awaited<ReturnType<typeof import('../server/system').testPrice>>>('mt.system', { query: 'rate' }),
    system: () => rpc<Awaited<ReturnType<typeof import('../server/system').system>>>('mt.system', {}),
    timeline: (id: string, action: string, event?: string, note?: string) =>
      rpc<{ state: string; at: number; retry?: string }[]>('mt.timeline', { query: { id, action, event, note } }),
    books: (from: string, to: string) => rpc('mt.books', { query: { from, to } }),
    bills: (query: Record<string, unknown>) => rpc<import('../server/requests').Bill[]>('mt.requests', { query }),
    report: (query: Filter) => rpc<Dashboard>('mt.dashboard', { query }),
    decide: (
      { id, paymentId, externalRefundId, amount, currency, txid, reason }: Refund,
      status: 'approved' | 'declined'
    ) =>
      rpc<Refund>('mt.refund', { refund: { id, paymentId, externalRefundId, amount, currency, txid, reason, status } })
  }
}
