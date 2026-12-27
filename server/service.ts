import { eq, lt } from 'drizzle-orm'
import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { db, stores, invoices, nonces, quotes } from './db'
import {
  verify,
  key,
  type Signed,
  type Rpc,
  type MerchantRequest,
  type Receipt
} from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import { decodeSession } from '@bsv/expo-wallet-toolbox/core/localpay/session'
import { broadcasterUrl, requireSeen, verdict } from '../src/pos/broadcaster'
import { fresh, check, apply, command, sats, type Store } from '../src/pos/store'
const chain = process.env.BSV_NETWORK === 'mainnet' ? 'main' : 'test'
if (!['mainnet', 'testnet'].includes(process.env.BSV_NETWORK ?? 'testnet')) throw Error('Bad network')
const body = z.object({
  owner: z.string(),
  chain: z.string(),
  command: command.optional(),
  invoice: z.custom<Signed<MerchantRequest>>().optional(),
  receipt: z.custom<Signed<Receipt>>().optional()
})
// Only this domain rejection (inside the locked transaction, before writes)
// tells a cash till that it may safely edit the order and try a fresh command.
export class OrderRejected extends Error {}
export async function service(req: Signed<Rpc>) {
  const p = await verify(req)
  const user = key(req.identityKey),
    now = Date.now()
  check(
    p.version === 1 &&
      Number.isSafeInteger(p.time) &&
      Math.abs(now - p.time) < 60000 &&
      /^[0-9a-f]{32}$/.test(p.nonce) &&
      ['mt.store', 'mt.quote'].includes(p.method),
    'Expired or invalid request'
  )
  const b = body.parse(p.body),
    owner = key(b.owner)
  check(owner === process.env.MERCHANT_ID?.toLowerCase() && b.chain === chain, 'Wrong store or network')
  const cmd = b.command,
    a = cmd?.action
  // Verify signed evidence before asking the broadcaster. Keep network I/O
  // outside the store lock. An already committed retry must work in an outage.
  let receipt: Receipt | undefined
  if (p.method === 'mt.store' && a?.type === 'accept') {
    receipt = await verify(b.receipt!, owner)
    check(receipt.status === 'accepted' && receipt.txid === a.txid, 'Invalid receipt')
    const [order] = await db.select().from(invoices).where(eq(invoices.order, a.sale))
    check(order?.owner === owner && order.invoice === receipt.invoice, 'Invalid receipt')
    if (order.txid) check(order.txid === receipt.txid, 'Invalid receipt')
    else requireSeen(await verdict(broadcasterUrl(chain, process.env.BSV_BROADCASTER_URL), a.txid))
  }
  return db.transaction(async tx => {
    await tx.delete(nonces).where(lt(nonces.expires, now))
    await tx.insert(nonces).values({ nonce: user + p.nonce, expires: now + 121000 })
    if (p.method === 'mt.store' && user === owner && a?.type === 'settings')
      await tx
        .insert(stores)
        .values({ owner, data: fresh(a.settings) })
        .onConflictDoNothing()
    const [row] = await tx.select().from(stores).where(eq(stores.owner, owner)).for('update')
    check(row, 'Owner must configure the store first')
    const s = row.data
    check(owner === user || s.staff[user], 'Waiting for cashier approval')
    if (p.method === 'mt.quote') {
      const currency = s.config.currency
      const url = new URL(process.env.RATE_URL || 'https://api.coingecko.com/api/v3/simple/price')
      check(url.protocol === 'https:', 'Invalid rate service')
      url.searchParams.set('ids', 'bitcoin-cash-sv')
      url.searchParams.set('vs_currencies', currency.toLowerCase())
      url.searchParams.set('include_last_updated_at', 'true')
      const res = await fetch(url, { signal: AbortSignal.timeout(4500) })
      check(res.ok, 'No live rate')
      const r = (await res.json())['bitcoin-cash-sv']
      const rate = Math.round(r[currency.toLowerCase()] * 100),
        expires = r.last_updated_at * 1000 + 120000
      check(
        Number.isSafeInteger(rate) && rate > 0 && expires > now && expires <= now + 120000,
        'Expired or invalid rate'
      )
      const source = url.hostname + '/' + randomUUID()
      await tx.delete(quotes).where(lt(quotes.expires, now))
      await tx.insert(quotes).values({ id: source, currency, rate, expires })
      return { source, rate, expires }
    }
    let out = s
    if (cmd && a && !s.audit.some(x => x.id === cmd.id)) {
      try {
        out = apply(s, owner, user, cmd, now)
      } catch (e) {
        if (a.type === 'checkout' && a.tender === 'Cash' && e instanceof Error) throw new OrderRejected(e.message)
        throw e
      }
      if (a.type === 'checkout' && a.tender === 'BSV') {
        const sale = out.sales[0],
          q = sale.quote!
        const [qr] = await tx.select().from(quotes).where(eq(quotes.id, q.source))
        check(
          qr && qr.rate === q.rate && qr.currency === s.config.currency && qr.expires === q.expires,
          'Quote mismatch'
        )
        const inv = await verify(b.invoice!, owner)
        check(
          inv.kind === 'payment' &&
            inv.chain === chain &&
            inv.merchant === owner &&
            inv.cashier === user &&
            inv.invoice === sale.invoice &&
            Number.isSafeInteger(inv.expires) &&
            inv.expires > Date.now() &&
            q.expires > Date.now(),
          'Invoice mismatch'
        )
        const tip = Math.min(sale.sats - 1, sats(sale.tip, q.rate))
        check((inv.tip ?? 0) === tip && (inv.subtotal ?? sale.sats) === sale.sats - tip, 'Invoice tip mismatch')
        const session = decodeSession(inv.session)
        check(
          session.network === chain && !session.asset && session.identityKey === owner && session.amount === sale.sats,
          'Wrong payment amount'
        )
        await tx.insert(invoices).values({ invoice: inv.invoice, owner, order: sale.id })
      }
      if (a.type === 'accept') {
        const sale = out.sales.find(x => x.id === a.sale)!
        check(
          receipt && receipt.txid === a.txid && receipt.invoice === sale.invoice && receipt.amount === sale.sats,
          'Invalid receipt'
        )
        await tx.update(invoices).set({ txid: receipt.txid }).where(eq(invoices.order, sale.id))
      }
      await tx.update(stores).set({ data: out }).where(eq(stores.owner, owner))
    }
    return view(out, user, owner)
  })
}
function view(s: Store, user: string, owner: string): Store {
  if (owner === user) return s
  return {
    ...s,
    staff: { [user]: s.staff[user] },
    audit: [],
    requests: s.requests.filter(x => x.user === user),
    sales: s.sales.filter(x => x.user === user),
    shifts: s.shifts.filter(x => x.user === user)
  }
}
