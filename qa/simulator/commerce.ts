// This process is only launched by the disposable local sandbox. No production imports it.
import { acceptHostedOrder } from '../../examples/storefront'
import { serveAsset } from '../../server/assets'
import { createServer } from 'node:http'
import { randomUUID } from 'node:crypto'
import { once } from 'node:events'
import assert from 'node:assert/strict'
import { ProtoWallet, PrivateKey, Transaction, P2PKH, PublicKey } from '@bsv/sdk'
import {
  sign,
  randomId,
  type Rpc,
  decodePaymentRequest,
  type Invite,
  type Signed
} from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import { FRAME_VERSION, sealFrame } from '@bsv/expo-wallet-toolbox/core/localpay/codec'
import { PosService } from './service/controller'
import { makeClient } from '../../src/pos/transport'
import { fresh } from '../../src/pos/store'
import { createMerchant } from '../../packages/payments'
import { readCommand } from '../../server/request'
import { readFileSync } from 'node:fs'

async function main() {
  assert(
    process.env.BSV_NETWORK === 'testnet' &&
      process.env.DATABASE_URL === process.env.TEST_DATABASE_URL &&
      process.env.DATABASE_URL?.includes('@127.0.0.1:') &&
      process.env.MT_DISPOSABLE === '1'
  )
  const merchantWallet = new ProtoWallet(PrivateKey.fromRandom()),
    buyer = new ProtoWallet(PrivateKey.fromRandom())
  const merchant = (await merchantWallet.getPublicKey({ identityKey: true })).publicKey
  const origin = 'http://127.0.0.1:' + Number(process.env.LAB_PORT || 3377)
  const url = 'https://gateway.invalid'
  Object.assign(process.env, {
    MERCHANT_ID: merchant,
    MERCHANT_GATEWAY_URL: url,
    CHECKOUT_SECRET: randomUUID(),
    CHECKOUT_ORIGIN: origin,
    CHECKOUT_CASHIER_KEY: PrivateKey.fromRandom().toHex(),
    CHECKOUT_RETURN_ORIGINS: origin,
    POS_API_TOKEN: randomUUID(),
    BSV_BROADCASTER_URL: 'https://network.invalid',
    RATE_URL: 'https://rates.invalid',
    WEBHOOK_SECRET: randomUUID(),
    WEBHOOK_URL: 'https://events.invalid/'
  })
  delete process.env.SECOND_RATE_URL
  const { client, db, stores } = await import('../../server/db')
  const { checkoutClient } = await import('../../server/hosted')
  const { default: handle } = await import('../../server/handler')
  const shop = createMerchant({
    url: origin,
    token: process.env.POS_API_TOKEN!,
    webhookSecret: process.env.WEBHOOK_SECRET
  })
  const events = new Set<string>(),
    seen = new Set<string>()
  const orders = new Map<string, string>()
  const createOrder = async (terms: {
    locationId: string
    externalOrderId: string
    currency: string
    amount: number
  }) => {
    const created = await shop.createCheckout(terms)
    orders.set(created.payment.id, terms.externalOrderId)
    return created
  }
  shop.on('payment.accepted', async p => {
    await acceptHostedOrder(
      shop,
      p,
      {
        externalOrderId: orders.get(p.id)!,
        locationId: 'web',
        network: 'test',
        paymentId: p.id,
        amount: 1080,
        currency: 'EUR'
      },
      async id => {
        events.add(id)
      }
    )
  })
  const gateway = new PosService({
    merchant,
    wallet: merchantWallet,
    url,
    chain: 'test',
    name: 'Practice café',
    accept: async (frame, n) => {
      const { publicKey } = await merchantWallet.getPublicKey({
        protocolID: [2, '3241645161d8'],
        keyID: frame.derivationPrefix + ' ' + frame.derivationSuffix,
        counterparty: frame.senderIdentityKey,
        forSelf: true
      })
      const tx = Transaction.fromAtomicBEEF(frame.transaction),
        output = tx.outputs[frame.outputIndex]
      assert.equal(output.satoshis, n)
      assert.equal(output.lockingScript.toHex(), new P2PKH().lock(PublicKey.fromString(publicKey).toAddress()).toHex())
      seen.add(tx.id('hex'))
      return tx.id('hex')
    }
  })
  const realFetch = global.fetch
  global.fetch = async (input, init) => {
    const path = String(input)
    if (path.startsWith(origin + '/api/')) return realFetch(input, init)
    if (path.startsWith('https://settlement.invalid/v1/settlements/test/')) {
      const p = await shop.getPayment(path.split('/').pop()!)
      return Response.json({
        paymentId: p.id,
        txid: p.txid,
        sats: p.sats,
        currency: p.currency,
        reference: 'demo-' + p.id,
        gross: p.amount,
        fee: 12,
        net: p.amount - 12,
        at: Date.now()
      })
    }
    if (path === url + '/rpc') return Response.json({ result: await gateway.call(JSON.parse(String(init?.body))) })
    if (path.startsWith('https://rates.invalid/'))
      return Response.json({ 'bitcoin-cash-sv': { eur: 50, last_updated_at: Math.floor(Date.now() / 1000) } })
    if (path.startsWith('https://network.invalid/tx/')) {
      const txid = path.split('/').pop()!
      return seen.has(txid) ? Response.json({ txid, txStatus: 'SEEN_ON_NETWORK' }) : new Response(null, { status: 404 })
    }
    if (path === 'https://events.invalid/') {
      const h = new Headers(init?.headers)
      await shop.handleWebhook(String(init?.body), h.get('x-mt-time')!, h.get('x-mt-signature')!)
      return new Response(null, { status: 204 })
    }
    throw Error('Sandbox blocks external requests')
  }
  const admin = makeClient(
    Object.assign(merchantWallet, { getNetwork: async () => ({ network: 'testnet' as const }) }),
    'localhost',
    'test',
    'test',
    'ios'
  )
  const cashier = checkoutClient()
  const invite = await admin.gateway<Signed<Invite>>(url, 'invite')
  await cashier.gateway(url, 'enroll', { invite: invite.payload.id, name: 'Web' })
  await admin.gateway(url, 'approve', { cashier: await cashier.identity() })
  await db.insert(stores).values({ owner: merchant, data: fresh() })
  async function pay(key: string) {
    const call = async (data: object) => {
      const r = await fetch(origin + '/api/v1/checkout', { method: 'POST', body: JSON.stringify({ key, ...data }) })
      assert(r.ok)
      return r.json()
    }
    const r = await call({})
    if (r.submitted) return r
    const s = await decodePaymentRequest(r.code)
    assert(s.network === 'test' && s.identityKey === merchant && s.amount)
    const { derivationPrefix, derivationSuffix } = s
    const dest = await buyer.getPublicKey({
      protocolID: [2, '3241645161d8'],
      keyID: derivationPrefix + ' ' + derivationSuffix,
      counterparty: merchant,
      forSelf: false
    })
    const tx = new Transaction()
    tx.addOutput({
      satoshis: s.amount,
      lockingScript: new P2PKH().lock(PublicKey.fromString(dest.publicKey).toAddress())
    })
    const frame = sealFrame(
      {
        kind: 'bsv',
        version: FRAME_VERSION,
        transaction: Uint8Array.from(tx.toAtomicBEEF()),
        outputIndex: 0,
        derivationPrefix,
        derivationSuffix,
        senderIdentityKey: (await buyer.getPublicKey({ identityKey: true })).publicKey
      },
      s.psk
    )
    const result = await call({ invoice: r.invoice, frame: Buffer.from(frame).toString('base64') })
    await shop.dispatch()
    return result
  }
  const server = createServer(async (req, res) => {
    res.setHeader('cache-control', 'no-store')
    res.setHeader('referrer-policy', 'no-referrer')
    if ('http://' + req.headers.host !== origin || (req.headers.origin && req.headers.origin !== origin)) {
      res.writeHead(403).end()
      return
    }
    try {
      if (req.url?.startsWith('/api/')) return await handle(req, res)
      if (req.method === 'GET' && (req.url === '/' || req.url === '/pay.html')) {
        res.setHeader('content-type', 'text/html; charset=utf-8')
        return res.end(readFileSync('qa/simulator/lab.html'))
      }
      if (serveAsset(req, res)) return
      if (req.method === 'POST' && req.headers['content-type'] === 'application/json') {
        const b = (await readCommand(req)) as { key: string }
        res.setHeader('content-type', 'application/json')
        if (req.url === '/demo/create')
          return res.end(
            JSON.stringify(
              await createOrder({
                locationId: 'web',
                externalOrderId: randomUUID(),
                currency: 'EUR',
                amount: 1080
              })
            )
          )
        if (req.url === '/demo/pay') return res.end(JSON.stringify(await pay(b.key)))
      }
      res.writeHead(404).end()
    } catch {
      res.writeHead(400).end()
    }
  })
  server.listen(Number(new URL(origin).port), '127.0.0.1')
  await once(server, 'listening')
  console.log('Disposable checkout lab at ' + origin + ' · simulated BSV, no real wallet. Ctrl+C removes the store.')
  if (process.argv.includes('--smoke')) {
    assert.equal((await realFetch(origin + '/api/store', { method: 'HEAD' })).status, 204)
    for (const asset of ['dashboard.html', 'playground.html', 'commerce.css', 'playground.js', 'dashboard.js']) {
      const response = await realFetch(origin + '/' + asset)
      assert.equal(response.status, 200)
      if (asset.endsWith('.html')) assert.equal(response.headers.get('x-frame-options'), 'DENY')
      assert.ok((await response.text()).length > 100)
    }
    const terms = {
      locationId: 'web',
      externalOrderId: 'smoke',
      currency: 'EUR',
      amount: 1080
    }
    const firstLink = await createOrder(terms)
    await client`UPDATE mt_checkouts SET expires=0 WHERE payment_id=${firstLink.payment.id}`
    const order = await createOrder(terms)
    assert.equal(order.payment.id, firstLink.payment.id)
    assert.notEqual(order.url, firstLink.url)
    assert.equal(
      (
        await fetch(origin + '/api/v1/checkout', {
          method: 'POST',
          body: JSON.stringify({ key: new URL(firstLink.url).hash.slice(1) })
        })
      ).status,
      404
    )
    console.log('Store readiness and expired checkout link rotation passed.')
    const key = new URL(order.url).hash.slice(1)
    assert.equal((await pay(key)).status, 'accepted')
    assert.equal((await pay(key)).status, 'accepted')
    assert(events.has(order.payment.id) && seen.size === 1)
    const accepted = await shop.getPayment(order.payment.id)
    await assert.rejects(
      acceptHostedOrder(
        shop,
        accepted,
        { ...terms, paymentId: accepted.id, network: 'test', amount: 1079 },
        async () => {}
      ),
      /Reconcile/
    )
    process.env.SETTLEMENT_ORIGIN = 'https://settlement.invalid'
    process.env.SETTLEMENT_TOKEN = randomUUID()
    const { syncSettlements } = await import('../../server/settlements')
    assert.equal((await syncSettlements(merchant, 'test')).converted, 1)
    assert.equal((await syncSettlements(merchant, 'test')).checked, 0)
    console.log('Provider settlement recorded exactly once.')
    const args = { paymentId: order.payment.id, amount: 600, reason: 'Wrong size', externalRefundId: 'R1' }
    const [refund, again] = await Promise.all([shop.requestRefund(args), shop.requestRefund(args)])
    assert.equal(refund.id, again.id)
    await assert.rejects(shop.requestRefund({ ...args, externalRefundId: 'R2' }))
    const { service } = await import('../../server/service')
    const { id, paymentId, externalRefundId, amount, currency, reason, txid } = refund
    const approve = async (wallet: ProtoWallet, n: number) =>
      sign<Rpc>(wallet, {
        version: 1,
        method: 'mt.refund',
        nonce: randomId(),
        time: Date.now(),
        body: {
          owner: merchant,
          chain: 'test',
          refund: { id, paymentId, externalRefundId, amount: n, currency, reason, txid, status: 'approved' }
        }
      })
    await assert.rejects(service(await approve(buyer, amount)))
    await assert.rejects(service(await approve(merchantWallet, amount - 1)))
    const completion = { id, amount, currency, provider: 'test-ledger', reference: 'fixture-1' }
    await assert.rejects(shop.reportRefund(completion))
    const signed = await approve(merchantWallet, amount)
    await service(signed)
    await assert.rejects(service(signed))
    const reviewed = await shop.getRefund(id)
    assert.equal(reviewed.status, 'approved')
    assert.deepEqual(reviewed.decision, signed)
    const { verifiedRefund } = await import('../../packages/accounting/refunds')
    const original = await shop.getPayment(order.payment.id)
    assert.equal((await verifiedRefund(original, reviewed, merchant)).amount, 600)
    await assert.rejects(verifiedRefund(original, { ...reviewed, amount: 599 }, merchant))
    await assert.rejects(shop.reportRefund({ ...completion, amount: 599 }))
    const recorded = await shop.reportRefund(completion)
    assert.equal(recorded.external?.reference, completion.reference)
    assert.deepEqual(await shop.reportRefund(completion), recorded)
    await assert.rejects(shop.reportRefund({ ...completion, reference: 'another' }))
    const delta = await shop.changes()
    assert.deepEqual(
      delta.changes.slice(-4).map(c => c.type),
      ['settlement.matched', 'refund.requested', 'refund.approved', 'refund.external']
    )
    assert.equal((await shop.changes(delta.cursor)).changes.length, 0)
    assert.ok(!JSON.stringify(delta).includes(completion.reference))
    const report = async (wallet: ProtoWallet, search = '', filters = {}) =>
      service(
        await sign<Rpc>(wallet, {
          version: 1,
          method: 'mt.dashboard',
          nonce: randomId(),
          time: Date.now(),
          body: { owner: merchant, chain: 'test', query: { search, ...filters } }
        })
      ) as Promise<import('../../server/dashboard').Dashboard>
    await assert.rejects(report(buyer))
    const overview = await report(merchantWallet)
    assert.equal(overview.refunds[0].status, 'approved')
    assert.equal(overview.days[6].gross, 1080)
    assert.equal(overview.days[6].net, 1068)
    assert.equal(overview.payments[0].settlement?.fee, 12)
    assert.equal((await report(merchantWallet, 'missing')).payments.length, 0)
    for (const filters of [
      { queue: 'unmatched' },
      { queue: 'delivery' },
      { queue: 'late' },
      { until: 1 },
      { from: Date.now() + 10000 }
    ])
      assert.equal((await report(merchantWallet, '', filters)).payments.length, 0)
    assert.equal((await report(merchantWallet, '', { from: 0, until: Date.now() + 10000 })).payments.length, 1)
    assert(!JSON.stringify(overview).includes('signature'))
    console.log('Owner dashboard permissions, totals, settlement and search passed.')
    assert.equal(seen.size, 1)
    console.log('Refund approval is owner-only, bound to the exact terms, and sends no funds.')
    console.log('One hosted payment, one simulated credit and one signed accepted event.')
    server.close()
    await client.end()
  }
}
main().catch(err => {
  if (process.argv.includes('--smoke')) console.error(err.message)
  console.error('Local checkout lab failed. Check the port and PostgreSQL.')
  process.exit(1)
})
