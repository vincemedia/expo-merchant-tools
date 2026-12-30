import { launchCheck } from './launchCheck'
import { launch } from './launch'
import { terminal } from './terminal'
import { history } from './history'
import { readBooks } from './books'
import { manageRequests } from './requests'
import { onlineTill } from './onlineTill'
import { RegisterConflict } from '../src/pos/terminalActivity'
import { overview } from './dashboard'
import { decideRefund } from './refunds'
import { transition, waiting } from './payments'
import { collect, register, closePresentation } from './presentation'
import { grant } from './rewards'
import { checkRelease, probeRecovery } from './recovery'
import { eq, lt, sql } from 'drizzle-orm'
import { hydrate } from './records'
import { historicalPrices, prices } from './rates'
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
  capability: z.string().optional(),
  collect: z.string().optional(),
  grant: z.unknown().optional(),
  location: z.string().optional(),
  owner: z.string(),
  chain: z.string(),
  command: command.optional(),
  diagnostics: z.string().max(512).optional(),
  since: z.string().max(80).optional(),
  invoice: z.custom<Signed<MerchantRequest>>().optional(),
  recovery: z.custom<Signed<Rpc>>().optional(),
  receipt: z.custom<Signed<Receipt>>().optional()
})
// Only definitive rejections inside the lock, before any write, allow
// the till to discard an unpresented request or edit a rejected cash order.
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
      [
        'mt.store',
        'mt.quote',
        'mt.history',
        'mt.setup',
        'mt.orders',
        'mt.reward',
        'mt.collect',
        'mt.refund',
        'mt.onlineTill',
        'mt.terminal',
        'mt.requests',
        'mt.books',
        'mt.timeline',
        'mt.launchCheck',
        'mt.launch',
        'mt.system',
        'mt.dashboard'
      ].includes(p.method),
    'Expired or invalid request'
  )
  const b = body.parse(p.body),
    owner = key(b.owner)
  check(owner === process.env.MERCHANT_ID?.toLowerCase() && b.chain === chain, 'Wrong store or network')
  if (
    p.method === 'mt.launchCheck' ||
    p.method === 'mt.onlineTill' ||
    p.method === 'mt.history' ||
    p.method === 'mt.books' ||
    p.method === 'mt.system' ||
    p.method === 'mt.timeline'
  ) {
    check(user === owner, 'Owner access required')
    await db.transaction(async tx => {
      await tx.delete(nonces).where(lt(nonces.expires, now))
      await tx.insert(nonces).values({ nonce: user + p.nonce, expires: now + 121000 })
    })
    if (p.method === 'mt.launchCheck') {
      check(b.recovery, 'Owner statement request required')
      return launchCheck(owner, chain, b.recovery)
    }
    if (p.method === 'mt.system' && p.body.query === 'rate') return (await import('./system')).testPrice(owner)
    if (p.method === 'mt.system') return (await import('./system')).system(owner, chain)
    if (p.method === 'mt.timeline') return history(owner, chain, p.body.query)
    if (p.method === 'mt.books') {
      const { from, to } = z.object({ from: z.string().date(), to: z.string().date() }).parse(p.body.query)
      return readBooks(from, to)
    }
    if (p.method === 'mt.history') return historicalPrices(p.body.query)
    return onlineTill(owner, chain, b.recovery)
  }
  const cmd = b.command,
    a = cmd?.action
  // Verify signed evidence before asking the broadcaster. Keep network I/O
  // outside the store lock. An already committed retry must work in an outage.
  let release: Awaited<ReturnType<typeof checkRelease>> | undefined
  if (a?.type === 'release') {
    check(p.method === 'mt.store' && user === owner && b.recovery, 'Owner recovery request required')
    release = await checkRelease(owner, chain, b.recovery, a.invoice)
  }
  const recoveryReady =
    p.method === 'mt.setup' && !cmd && user === owner && b.diagnostics && b.recovery
      ? await probeRecovery(owner, chain, b.recovery, b.diagnostics).catch(() => false)
      : false
  let receipt: Receipt | undefined
  if (p.method === 'mt.store' && a?.type === 'accept') {
    receipt = await verify(b.receipt!, owner)
    check(receipt.status === 'accepted' && receipt.txid === a.txid, 'Invalid receipt')
    const [order] = await db.select().from(invoices).where(eq(invoices.order, a.sale))
    check(order?.owner === owner && order.invoice === receipt.invoice, 'Invalid receipt')
    if (order.txid) check(order.txid === receipt.txid, 'Invalid receipt')
    else requireSeen(await verdict(broadcasterUrl(chain, process.env.BSV_BROADCASTER_URL), a.txid))
  }
  const response = await db.transaction(async tx => {
    await tx.delete(nonces).where(lt(nonces.expires, now))
    await tx.insert(nonces).values({ nonce: user + p.nonce, expires: now + 121000 })
    if (p.method === 'mt.terminal') return terminal(tx, owner, user, chain, p.body.query)
    if (p.method === 'mt.launch') {
      check(user === owner, 'Owner access required')
      return launch(tx, owner, chain, p.body.query)
    }
    if (p.method === 'mt.requests') {
      check(user === owner, 'Owner access required')
      return manageRequests(tx, owner, chain, p.body.query)
    }
    if (p.method === 'mt.dashboard') {
      check(user === owner, 'Owner access required')
      return overview(tx, owner, chain, p.body.query)
    }
    if (p.method === 'mt.refund') {
      check(user === owner, 'Owner access required')
      return decideRefund(tx, owner, req)
    }
    if (p.method === 'mt.setup') {
      check(user === owner, 'Owner access required')
      if (!cmd) {
        const [shop] = await tx.select().from(stores).where(eq(stores.owner, owner))
        return {
          configured: !!shop,
          ...(process.env.CHECKOUT_CASHIER_KEY && process.env.MERCHANT_GATEWAY_URL ? { online: true } : {}),
          name: shop?.data.config.name,
          ...(b.diagnostics ? { recoveryReady } : {})
        }
      }
      check(a?.type === 'settings', 'Invalid shop setup')
      const created = await tx
        .insert(stores)
        .values({ owner, data: fresh(a.settings) })
        .onConflictDoNothing()
        .returning({ owner: stores.owner })
      // An interrupted setup or another owner device may already have created it.
      // Never replay the new-shop form as a settings change on an existing shop.
      if (!created.length) {
        const [shop] = await tx.select().from(stores).where(eq(stores.owner, owner)).for('update')
        return (await hydrate(tx, owner, shop.data)).s
      }
    }
    if (p.method === 'mt.store' && user === owner && a?.type === 'settings')
      await tx
        .insert(stores)
        .values({ owner, data: fresh(a.settings) })
        .onConflictDoNothing()
    const [row] = await tx.select().from(stores).where(eq(stores.owner, owner)).for('update')
    check(row, 'Owner must configure the store first')
    if (p.method === 'mt.collect' || p.method === 'mt.orders') {
      if (user !== owner) {
        const [access] = await tx.execute(
          sql`SELECT id FROM shop_staff WHERE owner=${owner} AND id=${user} AND payload IS NOT NULL`
        )
        check(access, 'Waiting for cashier approval')
      }
      return p.method === 'mt.orders'
        ? waiting(tx, owner, user, b.location || 'default')
        : collect(tx, owner, user, b.collect || '')
    }
    if (p.method === 'mt.reward') {
      const { s } = await hydrate(tx, owner, row.data)
      check(user === owner || s.staff[user], 'Waiting for cashier approval')
      return grant(tx, s, owner, user, chain, b.grant)
    }
    if (row.data.revision && !cmd && (p.method === 'mt.quote' || b.since === row.data.revision)) {
      if (user !== owner) {
        const [access] = await tx.execute(
          sql`SELECT id FROM shop_staff WHERE owner=${owner} AND id=${user} AND payload IS NOT NULL`
        )
        check(access, 'Waiting for cashier approval')
      }
      return p.method === 'mt.quote' ? { currency: row.data.config.currency } : { unchanged: true }
    }
    const data = await hydrate(tx, owner, row.data)
    const s = data.s
    check(owner === user || s.staff[user], 'Waiting for cashier approval')
    if (p.method === 'mt.quote') return { currency: s.config.currency }
    if (!cmd && b.since && b.since === s.revision) return { unchanged: true }
    let out = s
    if (cmd && a && !s.audit.some(x => x.id === cmd.id)) {
      if (a.type === 'settings' && p.body.expectedRevision !== undefined)
        check((s.revision || '') === p.body.expectedRevision, 'Check settings again')
      if (a.type === 'walletTrial') check(a.network === chain, 'Wrong wallet test network')
      if (a.type === 'release') {
        const sale = s.sales.find(x => x.id === a.sale)
        check(
          release &&
            sale &&
            sale.sats === release.sats &&
            sale.user === release.user &&
            sale.invoice === release.invoice,
          'Check the original invoice.'
        )
      }
      try {
        out = apply(s, owner, user, cmd, now)
      } catch (e) {
        if (a.type === 'checkout' && (a.tender === 'Cash' || e instanceof RegisterConflict) && e instanceof Error)
          throw new OrderRejected(e.message)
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
        await transition(tx, owner, sale, 'pending')
        await tx.insert(invoices).values({ invoice: inv.invoice, owner, order: sale.id })
        if (b.capability) await register(tx, sale, b.invoice!, b.capability)
      }
      if (a.type === 'accept') {
        const sale = out.sales.find(x => x.id === a.sale)!
        check(
          receipt && receipt.txid === a.txid && receipt.invoice === sale.invoice && receipt.amount === sale.sats,
          'Invalid receipt'
        )
        await transition(tx, owner, sale, 'accepted', b.receipt)
        await tx.update(invoices).set({ txid: receipt.txid }).where(eq(invoices.order, sale.id))
      }
      if (a.type === 'release' || a.type === 'cancel')
        await transition(
          tx,
          owner,
          s.sales.find(x => x.id === a.sale)!,
          'cancelled'
        )
      if (a.type === 'accept' || a.type === 'release' || a.type === 'cancel') {
        const sale = out.sales.find(x => x.id === a.sale)
        await closePresentation(
          tx,
          s.sales.find(x => x.id === a.sale)!.invoice!,
          a.type !== 'cancel',
          a.type === 'accept' && sale?.paid && sale.txid
            ? {
                merchant: sale.config.name,
                at: sale.postedAt ?? sale.at,
                sats: sale.sats,
                txid: sale.txid,
                reference: sale.receiptNo || sale.id,
                network: chain
              }
            : undefined
        )
      }
      await data.write(out)
    }
    return data.reply(view(out, user, owner), b.since)
  })
  if (p.method !== 'mt.quote' || !('currency' in response) || !response.currency) return response
  const currency = response.currency
  const result = await prices(currency)
  if (b.diagnostics === 'readiness') {
    const healthy = await fetch(broadcasterUrl(chain, process.env.BSV_BROADCASTER_URL) + '/health', {
      redirect: 'error',
      signal: AbortSignal.timeout(4500)
    })
      .then(async r => r.ok && (await r.json()).healthy === true)
      .catch(() => false)
    // This probe cannot reserve an order or authorize a payment.
    return { ...result, healthy }
  }
  await db.delete(quotes).where(lt(quotes.expires, now))
  await db.insert(quotes).values({ id: result.source, currency, rate: result.rate, expires: result.expires })
  return result
}
function view(s: Store, user: string, owner: string): Store {
  if (owner === user) return s
  const sales = s.sales.filter(x => x.user === user)
  const visible = new Set(sales.map(x => x.id))
  const otherRefunds: Record<string, number> = Object.create(null)
  for (const r of s.requests) {
    if (r.sale && visible.has(r.sale) && r.user !== user && r.status !== 'Declined')
      otherRefunds[r.sale] = (otherRefunds[r.sale] ?? 0) + r.amount
  }
  return {
    ...s,
    staff: { [user]: s.staff[user] },
    walletTrials: s.walletTrials?.map(x => ({ ...x, sale: '' })),
    audit: [],
    releases: s.audit.flatMap(e =>
      e.order && e.released?.user === user ? [{ order: e.order, invoice: e.released.invoice }] : []
    ),
    books: [],
    kitchen: s.sales
      .filter(x => x.user !== user && x.paid && x.stage && x.stage !== 'Collected')
      .map(({ id, at, note, service, stage, lines }) => ({
        id,
        at,
        note,
        service,
        stage,
        lines: lines.map(({ name, qty, options, id, itemNote }) => ({
          itemNote,
          name,
          qty,
          id,
          price: 0,
          options: options?.map(o => ({ ...o, price: 0 }))
        }))
      })),
    movements: s.movements?.filter(x => x.user === user),
    requests: s.requests.filter(x => x.user === user),
    sales,
    otherRefunds,
    shifts: s.shifts.filter(x => x.user === user)
  }
}
