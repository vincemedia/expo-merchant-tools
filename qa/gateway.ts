import { createMerchant, type Payment } from '../packages/payments'
import { createServer } from 'node:http'
import { createHash, randomUUID } from 'node:crypto'
import { authorizePurchase } from '../holder/customer'
import { inspectShop } from '../src/pos/shopChecks'
// Run against a sibling checkout. No merchant keys, real funds, broadcast or live service.
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { PrivateKey, ProtoWallet, Transaction, P2PKH, PublicKey } from '@bsv/sdk'
import { pairCode, readInvite } from '../src/pos/pairing'
import {
  sign,
  randomId,
  type Rpc,
  decodePaymentRequest,
  decodePos,
  encodePos,
  type Invite,
  type Signed
} from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import { FRAME_VERSION, sealFrame } from '@bsv/expo-wallet-toolbox/core/localpay/codec'
import QRCode from 'qrcode'
import assert from 'node:assert/strict'
import { makeClient, receive } from '../src/pos/transport'
import { recoverOutstanding, type GatewaySale } from '../src/pos/recovery'
import { empty, fresh, menu } from '../src/pos/store'

async function main() {
  const { PosService, emptyState } = await import(pathToFileURL(resolve(process.argv[2], 'service/controller.ts')).href)
  const owner = new ProtoWallet(PrivateKey.fromRandom()),
    cashierKey = PrivateKey.fromRandom(),
    cashier = new ProtoWallet(cashierKey),
    buyer = new ProtoWallet(PrivateKey.fromRandom())
  const merchant = (await owner.getPublicKey({ identityKey: true })).publicKey
  const url = 'https://gateway.invalid'
  let state = emptyState(),
    credits = 0
  const service = new PosService({
    merchant,
    url,
    chain: 'test',
    wallet: owner,
    name: 'Café',
    store: {
      load: async () => structuredClone(state),
      save: async (v: unknown) => {
        state = structuredClone(v)
      }
    },
    accept: async (frame: Parameters<typeof sealFrame>[0], amount: number) => {
      const { publicKey } = await owner.getPublicKey({
        protocolID: [2, '3241645161d8'],
        keyID: frame.derivationPrefix + ' ' + frame.derivationSuffix,
        counterparty: frame.senderIdentityKey,
        forSelf: true
      })
      const tx = Transaction.fromAtomicBEEF(frame.transaction)
      assert.equal(
        tx.outputs[frame.outputIndex].lockingScript.toHex(),
        new P2PKH().lock(PublicKey.fromString(publicKey).toAddress()).toHex()
      )
      assert.equal(tx.outputs[frame.outputIndex].satoshis, amount)
      credits++
      return tx.id('hex')
    }
  })
  const lab = process.argv.includes('--store')
  if (lab) {
    assert.ok(process.env.TEST_DATABASE_URL, 'Use a disposable TEST_DATABASE_URL and run the migrations first.')
    process.env.DATABASE_URL = process.env.TEST_DATABASE_URL
    process.env.MERCHANT_ID = merchant
    process.env.MERCHANT_GATEWAY_URL = url
    process.env.BSV_NETWORK = 'testnet'
    process.env.BSV_BROADCASTER_URL = 'https://network.invalid'
    process.env.RATE_URL = 'https://rates.invalid'
    delete process.env.SECOND_RATE_URL
    delete process.env.BSV_SECOND_BROADCASTER_URL
    delete process.env.BSV_VERIFICATION
  }
  const backend = lab ? await import('../server/service') : undefined
  const integrated = lab && process.argv.includes('--integrated')
  let order: Payment | undefined
  let server: ReturnType<typeof createServer> | undefined
  let pos: ReturnType<typeof createMerchant> | undefined
  let attempts = 0
  const received = new Set<string>()
  if (integrated) {
    const handler = (await import('../server/handler')).default
    server = createServer(handler)
    await new Promise<void>(resolve => server!.listen(0, '127.0.0.1', resolve))
    const endpoint = 'http://127.0.0.1:' + (server.address() as { port: number }).port
    process.env.WEBHOOK_URL = 'https://hook.invalid/'
    pos = createMerchant({
      url: endpoint,
      token: (process.env.POS_API_TOKEN = randomUUID()),
      webhookSecret: (process.env.WEBHOOK_SECRET = randomUUID())
    })
    pos.on('payment.accepted', async (p, id) => {
      assert.equal(p.id, order!.id)
      received.add(id)
    })
  }
  let secondary = 'offline'
  let loseSettlement = true
  let delayed = true,
    dropCommit = true,
    disconnected = false
  const delivered: string[] = []
  let statement: import('../src/pos/receiving').Statement | undefined
  const original = global.fetch
  global.fetch = async (input, init) => {
    if (integrated && String(input).startsWith('http://127.0.0.1:')) return original(input, init)
    if (integrated && ['https://ledger.invalid/', 'https://shop.invalid/notify'].includes(String(input))) {
      delivered.push(String(input))
      return new Response(null, { status: String(input).includes('ledger') ? 503 : 204 })
    }
    if (integrated && String(input) === 'https://hook.invalid/') {
      const h = new Headers(init!.headers)
      if (JSON.parse(String(init!.body)).type === 'payment.accepted' && attempts++ === 0)
        return new Response(null, { status: 503 })
      await pos!.handleWebhook(String(init!.body), h.get('x-mt-time')!, h.get('x-mt-signature')!)
      return new Response(null, { status: 204 })
    }
    if (disconnected) throw Error('Network unavailable')
    if (backend && String(input).startsWith('https://rates.invalid/'))
      return Response.json({ 'bitcoin-cash-sv': { eur: 50, last_updated_at: Math.floor(Date.now() / 1000) } })
    if (backend && String(input).startsWith('https://second.invalid/tx/')) {
      if (secondary === 'offline') throw Error('Second source unavailable')
      return Response.json({ txid: String(input).split('/').pop(), txStatus: secondary })
    }
    if (backend && input === 'https://network.invalid/health') return Response.json({ healthy: !delayed })
    if (backend && String(input).startsWith('https://network.invalid/tx/'))
      return Response.json({
        txid: String(input).split('/').pop(),
        txStatus: delayed ? 'ACCEPTED_BY_NETWORK' : 'SEEN_ON_NETWORK'
      })
    if (backend && input === 'https://store.invalid/api/store') {
      const rpc = JSON.parse(String(init?.body))
      const result = await backend.service(rpc)
      if (rpc.payload.body.command?.action.type === 'accept' && dropCommit) {
        dropCommit = false
        throw Error('Store reply lost after commit')
      }
      return Response.json({ result })
    }
    assert.equal(input, url + '/rpc')
    const req = JSON.parse(String(init?.body))
    if (statement && req.payload.method === 'mt.statement')
      return Response.json({ result: await sign(owner, { ...statement, nonce: req.payload.nonce }) })
    const result = await service.call(req)
    if (loseSettlement && req.payload.method === 'settle') throw Error('Simulated network loss')
    return Response.json({ result })
  }
  try {
    const getNetwork = async () => ({ network: 'testnet' as const })
    const admin = makeClient(Object.assign(owner, { getNetwork }), 'localhost', 'test', 'test', 'ios'),
      till = makeClient(Object.assign(cashier, { getNetwork }), 'localhost', 'test', 'test', 'android')
    const info = await till.info(url)
    const cfg = { gateway: url, api: 'https://store.invalid', user: info.user, owner: info.owner, name: 'Ella' }
    const invitation = await admin.gateway<Signed<Invite>>(url, 'invite')
    const shop = { gateway: url, api: 'https://store.invalid/', user: merchant, owner: merchant, name: 'Café' }
    assert.equal((await readInvite(encodePos(invitation), 'test')).store, undefined)
    await assert.rejects(pairCode(invitation, shop, 'test', cashier, 'localhost'))
    await assert.rejects(till.enableOwner(shop, 'Café'), /Owner wallet/)
    await admin.enableOwner(shop, 'Café')
    await admin.enableOwner(shop, 'Café')
    assert.equal((await admin.info(url)).cashier?.state, 'active')
    const { code: pair } = await admin.invitation(shop)
    QRCode.create(pair, { errorCorrectionLevel: 'Q' })
    const parsed = await readInvite(pair, 'test')
    assert.equal(parsed.store, 'https://store.invalid')
    await assert.rejects(readInvite(pair, 'main'))
    const edited = await decodePos(pair)
    Object.assign(edited.payload, { store: 'https://other.invalid' })
    await assert.rejects(readInvite(encodePos(edited), 'test'))
    await till.gateway(url, 'enroll', { name: 'Ella', invite: parsed.id })
    await admin.gateway(url, 'approve', { cashier: info.user })
    assert.equal((await till.info(url)).cashier?.state, 'active')
    if (lab) {
      assert.equal((await admin.discover(shop.api, merchant)).configured, false)
      await admin.create(shop, fresh().config, 'manager')
      assert.equal((await admin.discover(shop.api, merchant)).configured, true)
      assert.equal((await admin.probe(shop)).healthy, false)
      assert.equal(
        (await admin.create(shop, { ...fresh().config, name: 'No overwrite' }, 'web')).config.name,
        fresh().config.name
      )
      await admin.store(shop, { device: 'manager', id: 'product', action: { type: 'item', item: menu[0] } })
      await admin.store(shop, {
        device: 'manager',
        id: 'staff',
        action: { type: 'staff', key: cfg.user, name: cfg.name, active: true }
      })
      const checks = await inspectShop(admin, shop, await admin.store(shop))
      assert.ok(
        checks.gateway &&
          checks.store &&
          checks.cashier &&
          checks.recovery &&
          checks.team &&
          checks.quoteUntil > Date.now()
      )
      assert.equal((await admin.discover(shop.api, merchant, 'https://different.invalid')).recoveryReady, false)
      await till.store(cfg, { device: 'register', id: 'shift', action: { type: 'open', float: 0 } })
    }
    if (pos) {
      await till.store(cfg, {
        device: 'register',
        id: 'eligible',
        action: {
          type: 'checkout',
          basket: { ...empty(), lines: [{ id: 'custom', name: 'Test', price: 500, qty: 1 }] },
          tender: 'Cash',
          cash: 500
        }
      })
      await admin.store(shop, { device: 'issuer', id: 'issuer-shift', action: { type: 'open', float: 0 } })
      const target = 'c'.repeat(32)
      const handoff = await till.handoff({
        network: 'test',
        kind: 'mt.reward.v1',
        expires: Date.now() + 150000,
        owner: merchant,
        serial: target,
        device: 'register',
        tip: 'a'.repeat(64),
        sale: 'eligible'
      })
      const grant = { device: 'issuer', sale: 'eligible', target, handoff }
      assert.equal((await admin.grant(shop, grant)).earned, 1)
      await assert.rejects(till.grant(cfg, { sale: 'eligible', target, device: 'register' }))
      await assert.rejects(
        admin.grant(shop, { ...grant, handoff: { ...handoff, payload: { ...handoff.payload, device: 'other' } } })
      )
      await admin.store(shop, { id: 'deny', action: { type: 'staff', key: cfg.user, name: cfg.name, active: false } })
      await assert.rejects(admin.grant(shop, grant), /permission/)
      await admin.store(shop, { id: 'restore', action: { type: 'staff', key: cfg.user, name: cfg.name, active: true } })
      await admin.store(shop, { id: 'close-issuer', action: { type: 'close', count: 0 } })
    }
    if (pos) {
      const o = {
        externalOrderId: 'ORDER-1042',
        amount: 500,
        currency: 'EUR',
        locationId: 'cafe',
        productIds: ['coffee']
      }
      const [a, b] = await Promise.all([pos.createPayment(o), pos.createPayment(o)])
      assert.deepEqual(a, b)
      await assert.rejects(pos.createPayment({ ...o, amount: 501 }), /different details/)
      const other = await pos.createPayment({ ...o, locationId: 'other' })
      const token = randomUUID()
      const origin = 'http://127.0.0.1:' + (server!.address() as { port: number }).port
      process.env.POS_LOCATION_KEYS = JSON.stringify({ cafe: token })
      process.env.TILL_LOCATIONS = JSON.stringify({ [cfg.user]: ['cafe'], [merchant]: ['cafe'] })
      const scoped = createMerchant({ url: origin, token })
      assert.equal((await scoped.getPayment(a.id)).id, a.id)
      await assert.rejects(scoped.getPayment(other.id), /Unknown payment/)
      await assert.rejects(scoped.cancel(other.id), /Unknown payment/)
      await assert.rejects(scoped.createPayment({ ...o, locationId: 'other' }), /location/)
      await assert.rejects(scoped.dispatch())
      await assert.rejects(till.orders(cfg, 'other'), /assigned location/)
      assert.equal((await scoped.reconcile()).payments.length, 1)
      const rewritten = await original(origin + '/api/store?mtRoute=payments/' + a.id, {
        headers: { authorization: 'Bearer ' + token }
      })
      assert.equal((await rewritten.json()).id, a.id)
      assert.equal((await pos.cancel(other.id)).status, 'cancelled')
      assert.equal((await pos.recover('cafe', 'ORDER-1042')).id, a.id)
      assert.deepEqual(await till.orders(cfg, 'cafe'), [a])
      order = a
    }
    const ticket = await till.issue(
      cfg,
      fresh(),
      order
        ? {
            ...empty(),
            payment: { locationId: order.locationId, paymentId: order.id, externalOrderId: order.externalOrderId },
            lines: [{ id: 'custom', name: 'Payment', price: order.amount, qty: 1 }]
          }
        : { ...empty(), lines: [{ ...menu[0], qty: 2 }], discount: 50 },
      order ? 0 : 150,
      lab
        ? await till.quote(cfg)
        : {
            rate: 5000,
            expires: Date.now() + 100000,
            source: 'Fixture'
          }
    )
    const code = encodePos(ticket.invoice)
    QRCode.create(code, { errorCorrectionLevel: 'Q' })
    const makeFrame = async (code: string, delta = 0) => {
      const session = await decodePaymentRequest(code)
      const { derivationPrefix, derivationSuffix } = session
      const dest = await buyer.getPublicKey({
        protocolID: [2, '3241645161d8'],
        keyID: derivationPrefix + ' ' + derivationSuffix,
        counterparty: merchant,
        forSelf: false
      })
      const tx = new Transaction()
      tx.addOutput({
        satoshis: session.amount! + delta,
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
        session.psk
      )
      return { tx, frame, session }
    }
    const { tx, frame, session } = await makeFrame(code)
    const { derivationPrefix, derivationSuffix } = session
    const saved = receive(ticket, frame)
    const store = lab
      ? await till.store(cfg, { id: ticket.id, device: 'register', action: ticket.action }, ticket)
      : fresh()
    if (pos && order) {
      const endpoint = 'http://127.0.0.1:' + (server!.address() as { port: number }).port + '/api/v1/present'
      const present = async (key: string, frame?: string) =>
        original(endpoint, { method: 'POST', body: JSON.stringify({ key, frame }) })
      assert.equal((await present('0'.repeat(64))).status, 400)
      const key = ticket.capability!
      const link = await (await present(key)).json()
      assert.equal(link.amount, 500)
      assert.equal((await present(key, 'AAA=')).status, 400)
      let response = ''
      await authorizePurchase(
        Object.assign(buyer, {
          getNetwork,
          createAction: async (a: any) => {
            assert.equal(a.options.noSend, true)
            return { signableTransaction: { reference: 'test', tx: [] } }
          },
          signAction: async () => ({ tx: tx.toAtomicBEEF() }),
          abortAction: async () => ({ aborted: true })
        }),
        link.code,
        v => {
          response = v
        }
      )
      assert.equal((await present(key, response)).status, 200)
      assert.equal((await present(key, response)).status, 200)
      const waiting = await (await present(key)).json()
      assert.equal(waiting.status, 'pending')
      assert.equal(waiting.receipt, undefined)
      assert.equal(await admin.collect(shop, ticket.action.invoice!), undefined)
      const collected = await till.collect(cfg, ticket.action.invoice!)
      assert.equal(receive(ticket, collected!).txid, saved.txid)
      await assert.rejects(till.store(cfg, { id: 'cancel', action: { type: 'cancel', sale: ticket.id } }), /response/)
      assert.equal((await pos.getPayment(order.id)).status, 'pending')
      await assert.rejects(pos.cancel(order.id))
      await admin.store(shop, { device: 'admin', id: 'open', action: { type: 'open', float: 0 } })
      const duplicate = await admin.issue(shop, store, ticket.action.basket, 0, await admin.quote(shop))
      await assert.rejects(
        admin.store(shop, { device: 'admin', id: duplicate.id, action: duplicate.action }, duplicate),
        /already taken/
      )
    }
    if (!lab)
      store.sales.push({
        ...ticket.action.basket,
        id: ticket.id,
        user: cfg.user,
        paid: false,
        tender: 'BSV',
        invoice: ticket.action.invoice,
        sats: session.amount!,
        quote: ticket.action.quote,
        total: 650,
        cash: 150,
        at: Date.now(),
        shift: 'fixture',
        config: store.config,
        subtotal: 596,
        tax: 54,
        gross: 700
      })
    await assert.rejects(
      till.settle(cfg, saved, 'submit', { ...store, sales: [{ ...store.sales[0], total: 649 }] }),
      /Invalid saved invoice/
    )
    assert.equal(await till.settle(cfg, saved, 'check', store), undefined)
    assert.equal(credits, 0)
    await assert.rejects(till.settle(cfg, saved, 'submit', store), /Simulated network loss/)
    const rows = () => admin.gateway<GatewaySale[]>(url, 'sales')
    const sale = store.sales[0]
    const sweep = () =>
      recoverOutstanding([sale], merchant, 'test', rows, async (x, receipt) => {
        if (lab)
          await admin.store(
            shop,
            {
              id: 'pay-' + x.id,
              device: 'manager',
              action: { type: 'accept', sale: x.id, txid: receipt.payload.txid }
            },
            { receipt }
          )
      })
    // Owner has lost the original device. No frame or cashier private key
    // is passed to the recovery path.
    disconnected = true
    await assert.rejects(sweep(), /unavailable/)
    disconnected = false
    const history = await rows()
    const inspect = (list: GatewaySale[]) =>
      recoverOutstanding(
        [sale],
        merchant,
        'test',
        async () => list,
        async () => assert.fail('unexpected commit')
      )
    assert.equal((await inspect([]))[sale.id].state, 'unknown')
    assert.equal((await inspect([{ ...history[0], receipt: undefined, pending: true }]))[sale.id].state, 'pending')
    assert.equal((await inspect([...history, ...history]))[sale.id].state, 'unknown')
    if (lab) {
      assert.equal((await sweep())[sale.id].state, 'confirming')
      assert.equal((await admin.store(shop)).sales[0].paid, false)
      delayed = false
      assert.equal((await sweep())[sale.id].state, 'confirming')
      assert.equal(dropCommit, false)
    }
    assert.equal((await sweep())[sale.id].state, 'recorded')
    if (lab) {
      const [a, b] = await Promise.all([admin.store(shop), till.store(cfg)])
      assert.deepEqual(a.sales, b.sales)
      assert.equal(a.sales.length, pos ? 2 : 1)
      assert.equal(a.sales[0].paid, true)
      if (pos && order) {
        const customer = await (
          await original('http://127.0.0.1:' + (server!.address() as { port: number }).port + '/api/v1/present', {
            method: 'POST',
            body: JSON.stringify({ key: ticket.capability })
          })
        ).json()
        assert.equal(customer.status, 'accepted')
        assert.equal(customer.receipt.txid, tx.id('hex'))
        assert.deepEqual(Object.keys(customer.receipt).sort(), [
          'at',
          'merchant',
          'network',
          'reference',
          'sats',
          'txid'
        ])
        assert.equal(a.sales[0].cash, 0)
        assert.equal(a.sales[0].tax, 0)
        assert.equal(a.sales[0].receiptNo, undefined)
        assert.equal(a.items[0].stock, menu[0].stock)
        const paid = await pos.getPayment(order.id)
        assert.equal(paid.txid, tx.id('hex'))
        assert.ok(paid.receipt)
        assert.equal((await pos.reconcile()).totals[0].amount, '500')
        await pos.dispatch()
        const events = await pos.deliveries(order.id)
        assert.equal(events.length, 3)
        const failed = events.find(e => e.error)!
        assert.equal(failed.history[0].status, 503)
        assert.equal(received.size, 0)
        await pos.replay(failed.event.id)
        await pos.dispatch()
        assert.equal(received.size, 1)
        assert.equal((await pos.deliveries(order.id)).find(e => e.event.id === failed.event.id)!.history.length, 2)
        console.log(
          'External POS recovered one signed payment. Duplicate till blocked, webhook retried and ledger reconciled.'
        )
      } else {
        assert.equal(a.sales[0].cash, 150)
        assert.equal(a.sales[0].total, 650)
        assert.equal(a.sales[0].txid, tx.id('hex'))
        assert.equal(a.items[0].stock, menu[0].stock - 2)
        assert.equal(a.sequence, 1)
        console.log(
          'Two devices agree on one receipt, one stock change and the original cash split after network and store reply loss.'
        )
      }
    }
    const result = await till.settle(cfg, JSON.parse(JSON.stringify(saved)), 'check', store)
    assert.ok(result)
    assert.equal(result.receipt.payload.txid, tx.id('hex'))
    assert.equal(credits, 1)
    if (process.argv.includes('--pressure')) {
      assert.ok(lab && !integrated, 'Use --store without --integrated')
      await admin.store(shop, { device: 'manager', id: 'manager-shift', action: { type: 'open', float: 0 } })
      const transactions = new Set<string>()
      let expected = 0
      for (let index = 0; index < 40; index++) {
        const [device, operator, config] =
          index % 2 ? (['register', till, cfg] as const) : (['manager', admin, shop] as const)
        loseSettlement = index >= 30
        const current = await operator.store(config)
        const basket = { ...empty(), lines: [{ id: 'custom', name: 'Pressure test', price: 500 + index, qty: 1 }] }
        const request = await operator.issue(
          config,
          current,
          basket,
          index < 10 ? 100 : 0,
          await operator.quote(config)
        )
        const held = await operator.store(config, { id: request.id, device, action: request.action }, request)
        const { frame } = await makeFrame(encodePos(request.invoice))
        const candidate = receive(request, frame)
        if (loseSettlement)
          await assert.rejects(operator.settle(config, candidate, 'submit', held), /Simulated network loss/)
        const complete = await operator.settle(
          config,
          JSON.parse(JSON.stringify(candidate)),
          loseSettlement ? 'check' : 'submit',
          held
        )
        assert.ok(complete && complete.txid)
        const pay = {
          device,
          id: 'pay-' + request.id,
          action: { type: 'accept' as const, sale: request.id, txid: complete.txid }
        }
        await operator.store(config, pay, complete)
        const replay = await operator.store(config, pay, complete)
        const row = replay.sales.find(x => x.id === request.id)
        assert.ok(row?.paid && row.txid === complete.txid && row.sats === complete.receipt.payload.amount)
        expected += complete.receipt.payload.amount
        transactions.add(complete.txid)
      }
      const [left, right] = await Promise.all([admin.store(shop), till.store(cfg)])
      assert.deepEqual(
        left.sales.filter(x => x.user === cfg.user),
        right.sales
      )
      assert.equal(right.sales.length, 21)
      const batch = left.sales.filter(x => x.id !== ticket.id)
      assert.equal(batch.length, 40)
      assert.equal(batch.filter(x => x.cash > 0).length, 10)
      assert.equal(
        batch.reduce((sum, x) => sum + x.sats, 0),
        expected
      )
      assert.equal(transactions.size, 40)
      assert.equal(credits, 41)
      console.log(
        'Simulation only. Two tills reconciled 30 orders including 10 splits, plus 10 interrupted replies. No broadcasts.'
      )
    }
    if (pos && server) {
      const guide = 'http://127.0.0.1:' + (server.address() as { port: number }).port + '/api/v1/wallet-tests'
      const trial = {
        type: 'walletTrial' as const,
        sale: sale.id,
        wallet: 'Test provider',
        version: '1.0',
        network: 'test' as const,
        route: 'Payment link' as const,
        loyalty: false
      }
      await assert.rejects(till.store(cfg, { id: randomUUID(), action: trial }))
      await assert.rejects(admin.store(shop, { id: randomUUID(), action: { ...trial, network: 'main' } }))
      await admin.store(shop, { id: randomUUID(), action: trial })
      const published = await (await original(guide)).json()
      assert.deepEqual(published, [
        {
          wallet: trial.wallet,
          version: trial.version,
          network: 'test',
          route: trial.route,
          loyalty: false,
          date: new Date((await admin.store(shop)).sales.find(x => x.id === sale.id)!.at).toISOString().slice(0, 10)
        }
      ])
      assert.equal((await till.store(cfg)).walletTrials?.[0].sale, '')
      await admin.store(shop, { id: randomUUID(), action: { type: 'removeTrial', sale: sale.id } })
      assert.deepEqual(await (await original(guide)).json(), [])
      console.log('Owner published and removed a receipt-backed wallet test without exposing the receipt.')
      const online = PrivateKey.fromRandom()
      process.env.CHECKOUT_CASHIER_KEY = online.toHex()
      const webId = online.toPublicKey().toString()
      const webTill = async (method?: string, id = webId, signer = owner) => {
        const recovery = method
          ? await sign<Rpc>(owner, {
              version: 1,
              method,
              nonce: randomId(),
              time: Date.now(),
              body: method === 'invite' ? {} : { cashier: id }
            })
          : undefined
        return backend!.service(
          await sign<Rpc>(signer, {
            version: 1,
            method: 'mt.onlineTill',
            nonce: randomId(),
            time: Date.now(),
            body: { owner: merchant, chain: 'test', ...(recovery ? { recovery } : {}) }
          })
        ) as Promise<{ state: string }>
      }
      await assert.rejects(webTill(undefined, webId, cashier))
      assert.equal((await webTill('invite')).state, 'pending')
      await assert.rejects(webTill('approve', info.user))
      assert.equal((await webTill('approve')).state, 'active')
      assert.equal((await webTill('revoke')).state, 'revoked')
      assert.equal((await admin.probe(shop)).healthy, true)
      process.env.CHECKOUT_CASHIER_KEY = cashierKey.toHex()
      process.env.CHECKOUT_ORIGIN = 'https://store.invalid'
      process.env.CHECKOUT_SECRET = randomUUID()
      process.env.CHECKOUT_RETURN_ORIGINS = 'https://cart.invalid'
      const terms = {
        externalOrderId: 'WEB-1',
        currency: 'EUR',
        amount: 650,
        locationId: 'cafe',
        successUrl: 'https://cart.invalid/done'
      }
      await assert.rejects(pos.createCheckout({ ...terms, successUrl: 'https://other.invalid' }))
      const [a, b] = await Promise.all([pos.createCheckout(terms), pos.createCheckout(terms)])
      assert.equal(a.url, b.url)
      await assert.rejects(pos.createCheckout({ ...terms, amount: 660 }))
      const endpoint = 'http://127.0.0.1:' + (server.address() as { port: number }).port + '/api/v1/checkout'
      const key = new URL(a.url).hash.slice(1)
      const poll = async (body = {}) => original(endpoint, { method: 'POST', body: JSON.stringify({ key, ...body }) })
      assert.equal((await poll({ key: key + 'a' })).status, 404)
      const web = await (await poll()).json()
      assert.equal(web.amount, 650)
      const payment = await makeFrame(web.code)
      const payload = { frame: Buffer.from(payment.frame).toString('base64'), invoice: web.invoice }
      assert.equal((await poll({ ...payload, invoice: 'wrong' })).status, 400)
      delayed = true
      assert.equal((await (await poll(payload)).json()).status, 'pending')
      assert.equal(credits, 2)
      await assert.rejects(pos.cancel(a.payment.id))
      const due = async () => {
        const { client } = await import('../server/db')
        await client`UPDATE mt_checkouts SET next_check=0 WHERE payment_id=${a.payment.id}`
      }
      await due()
      assert.equal((await pos.refreshCheckout(a.payment.id)).status, 'pending')
      delayed = false
      await due()
      const job = endpoint.replace('/checkout', '/jobs/recover')
      process.env.MT_JOB_SECRET = randomUUID()
      assert.equal((await original(job, { method: 'POST' })).status, 403)
      assert.equal(
        (await original(job, { method: 'POST', headers: { authorization: 'Bearer ' + process.env.MT_JOB_SECRET } }))
          .status,
        200
      )
      assert.equal((await pos.getPayment(a.payment.id)).status, 'accepted')
      const paid = await (await poll()).json()
      assert.equal(paid.status, 'accepted')
      assert.equal(paid.receipt.txid, payment.tx.id('hex'))
      assert.equal(paid.returnUrl, terms.successUrl)
      assert.equal((await pos.getPayment(a.payment.id)).txid, payment.tx.id('hex'))
      assert.equal((await (await poll(payload)).json()).status, 'accepted')
      assert.equal(credits, 2)
      const bills = async (query: Record<string, unknown>, signer = owner) =>
        backend!.service(
          await sign<Rpc>(signer, {
            version: 1,
            method: 'mt.requests',
            nonce: randomId(),
            time: Date.now(),
            body: { owner: merchant, chain: 'test', query }
          })
        ) as Promise<import('../server/requests').Bill[]>
      const intent = {
        action: 'create',
        id: randomUUID(),
        terms: { amount: 650, currency: 'EUR', reference: 'Repair', memo: '', days: 7 }
      }
      await assert.rejects(bills(intent, cashier))
      const [bill] = await bills(intent)
      assert.equal((await bills(intent))[0].id, bill.id)
      await assert.rejects(bills({ ...intent, terms: { ...intent.terms, amount: 900 } }))
      const resolve = (amount?: number, token = bill.url.split('#')[1]) =>
        original(endpoint.replace('/checkout', '/request'), {
          method: 'POST',
          body: JSON.stringify({ key: token, amount })
        })
      assert.equal((await resolve(1)).status, 400)
      assert.equal((await resolve(650, 'invalid')).status, 400)
      const [first, again] = await Promise.all([resolve(650), resolve(650)])
      const link = (await first.json()).url
      assert.ok(link)
      assert.equal((await again.json()).url, link)
      await bills({ action: 'cancel', id: bill.id })
      assert.equal((await resolve(650)).status, 400)
      assert.equal((await (await poll({ key: link.split('#')[1] })).json()).status, 'cancelled')
      console.log(
        'Private requests serialized concurrent quotes, enforced signed ownership and revoked unused invoices.'
      )
      await assert.rejects(bills({ action: 'renew', id: bill.id }))
      const depositId = randomUUID()
      const deposit = (await bills({ ...intent, id: depositId, terms: { ...intent.terms, partial: true } })).find(
        r => r.id === depositId
      )!
      const reserve = async (amount: number, expectedPaid: number) =>
        original(endpoint.replace('/checkout', '/request'), {
          method: 'POST',
          body: JSON.stringify({ key: deposit.url.split('#')[1], amount, expectedPaid })
        })
      assert.equal((await reserve(250, 1)).status, 400)
      const reservation = (await (await reserve(250, 0)).json()).url
      assert.ok(reservation)
      assert.equal((await reserve(100, 0)).status, 400)
      const dbForTest = await import('../server/db')
      await dbForTest.client`UPDATE mt_checkouts SET expires=0 WHERE payment_id=${reservation.split('#')[1].split('.')[0]}`
      assert.ok((await (await reserve(100, 0)).json()).url)
      assert.equal((await (await poll({ key: reservation.split('#')[1] })).json()).status, 'cancelled')
      await bills({ action: 'cancel', id: depositId })
      // Attach the simulated accepted checkout as an existing instalment in this disposable database.
      const recurring = randomUUID()
      await bills({ ...intent, id: recurring, terms: { ...intent.terms, amount: a.payment.amount, repeatDays: 30 } })
      await dbForTest.client`INSERT INTO mt_contributions VALUES(${recurring},${a.payment.id})`
      const repeat = () => bills({ action: 'renew', id: recurring })
      const [next1, next2] = await Promise.all([repeat(), repeat()])
      const child = next1.find(x => x.id === recurring)?.next
      assert.ok(child)
      assert.equal(next2.find(x => x.id === recurring)?.next, child)
      assert.equal(next2.find(x => x.id === child)?.paid, 0)
      const buttonId = randomUUID()
      const [button] = (
        await bills({ ...intent, id: buttonId, terms: { ...intent.terms, mode: 'fixed', listed: true } })
      ).filter(r => r.id === buttonId)
      const buy = (attempt: string, amount = 650) =>
        original(endpoint.replace('/checkout', '/request'), {
          method: 'POST',
          body: JSON.stringify({ key: button.url.split('#')[1], amount, attempt })
        })
      const attempt = randomUUID()
      assert.equal((await buy(attempt, 649)).status, 400)
      const one = (await (await buy(attempt)).json()).url
      assert.ok(one)
      assert.equal((await (await buy(attempt)).json()).url, one)
      assert.notEqual((await (await buy(randomUUID())).json()).url, one)
      const menu = async (order?: unknown) =>
        original(endpoint.replace('/checkout', '/menu'), {
          method: 'POST',
          body: JSON.stringify({ key: button.menu!.split('#')[1], order })
        })
      assert.equal((await (await menu()).json()).items.length, 1)
      const cart = { attempt: randomUUID(), amount: 1300, items: [{ id: button.id, qty: 2 }] }
      assert.equal((await menu({ ...cart, amount: 1 })).status, 400)
      const cartUrl = (await (await menu(cart)).json()).url
      assert.ok(cartUrl)
      const sales = (await backend!.service(
        await sign<Rpc>(owner, {
          version: 1,
          method: 'mt.dashboard',
          nonce: randomId(),
          time: Date.now(),
          body: { owner: merchant, chain: 'test', query: { search: 'cart-' } }
        })
      )) as import('../server/dashboard').Dashboard
      assert.deepEqual(sales.payments[0].lines, ['2 × Repair'])
      assert.equal((await (await menu(cart)).json()).url, cartUrl)
      await bills({ action: 'cancel', id: buttonId })
      assert.equal((await (await menu()).json()).items.length, 0)
      assert.equal((await menu(cart)).status, 400)
      assert.equal((await buy(randomUUID())).status, 400)
      const terminal = async (query: Record<string, unknown>, signer = owner) =>
        backend!.service(
          await sign<Rpc>(signer, {
            version: 1,
            method: 'mt.terminal',
            nonce: randomId(),
            time: Date.now(),
            body: { owner: merchant, chain: 'test', query }
          })
        ) as Promise<{ url?: string; currency: string }>
      const charge = { action: 'charge', amount: 250, currency: 'EUR', id: randomUUID() }
      await assert.rejects(terminal(charge, cashier))
      const tillLink = await terminal(charge)
      assert.ok(tillLink.url)
      assert.equal((await terminal(charge)).url, tillLink.url)
      await terminal({ action: 'cancel', id: charge.id })
      assert.equal((await terminal(charge)).url, undefined)
      const reader = randomUUID()
      process.env.MT_GRANTS = JSON.stringify([
        {
          name: 'ledger',
          token: reader,
          location: 'cafe',
          expires: new Date(Date.now() + 60000).toISOString(),
          permissions: ['read']
        }
      ])
      const reports = createMerchant({ url: endpoint.split('/api/')[0], token: reader })
      assert.equal((await reports.getPayment(a.payment.id)).status, 'accepted')
      await assert.rejects(reports.createCheckout(terms))
      await assert.rejects(reports.changes())
      const observer = randomUUID()
      process.env.MT_GRANTS = JSON.stringify([
        ...JSON.parse(process.env.MT_GRANTS!),
        {
          name: 'alerts',
          location: 'buttons',
          token: observer,
          permissions: ['events'],
          expires: new Date(Date.now() + 60000).toISOString()
        }
      ])
      const alerts = createMerchant({ url: endpoint.split('/api/')[0], token: observer })
      const feed = await alerts.changes()
      assert.ok(feed.changes.length > 1 && feed.changes.every(c => c.locationId === 'buttons'))
      assert.equal(feed.changes.filter(c => c.type === 'request.created').length, 1)
      await assert.rejects(alerts.getPayment(a.payment.id))
      process.env.MT_WEBHOOKS = JSON.stringify(
        ['https://ledger.invalid/', 'https://shop.invalid/notify'].map((url, i) => ({
          name: 'hook-' + i,
          url,
          secret: randomUUID(),
          events: ['payment.pending'],
          locations: ['cafe']
        }))
      )
      const abandoned = await pos.createCheckout({ ...terms, externalOrderId: 'WEB-2' })
      assert.equal((await pos.cancel(abandoned.payment.id)).status, 'cancelled')
      await pos.dispatch()
      assert.equal(delivered.length, 2)
      const connection = await import('../server/db')
      await connection.client`UPDATE mt_deliveries SET due=now() WHERE delivered IS NULL`
      await pos.dispatch()
      assert.equal(delivered.length, 3)
      assert.equal(delivered[2], 'https://ledger.invalid/')
      const status = async (signer = owner) =>
        backend!.service(
          await sign<Rpc>(signer, {
            version: 1,
            method: 'mt.system',
            time: Date.now(),
            nonce: randomId(),
            body: { owner: merchant, chain: 'test' }
          })
        ) as Promise<Awaited<ReturnType<typeof import('../server/system').system>>>
      await assert.rejects(status(cashier))
      const report = await status()
      const inspect = async (method: string, query: unknown) =>
        backend!.service(
          await sign<Rpc>(owner, {
            version: 1,
            method,
            nonce: randomId(),
            time: Date.now(),
            body: { owner: merchant, chain: 'test', query }
          } as Rpc)
        )
      const q = (await inspect('mt.system', 'rate')) as { rate?: number }
      assert.ok(q.rate)
      const add = { action: 'note', id: a.payment.id, event: randomUUID(), note: 'Journal 11' }
      await inspect('mt.timeline', add)
      const log = (await inspect('mt.timeline', add)) as { state: string }[]
      assert.equal(log.filter(entry => entry.state.includes('Journal 11')).length, 1)
      await assert.rejects(inspect('mt.timeline', { ...add, note: 'Changed' }))
      assert.equal(report.hooks.find(h => h.name === 'hook-0')?.failed, 1)
      assert.ok(report.grants[0].last)
      assert.ok(!JSON.stringify(report).includes(reader) && !JSON.stringify(report).includes('.invalid'))
      {
        const setup = async (query: import('../server/launch').LaunchCommand, signer = owner) =>
          backend!.service(
            await sign<Rpc>(signer, {
              version: 1,
              method: 'mt.launch',
              nonce: randomId(),
              time: Date.now(),
              body: { owner: merchant, chain: 'test', query }
            })
          ) as Promise<import('../server/launch').Launch>
        await assert.rejects(setup({ action: 'status' }, cashier))
        const [one, two] = await Promise.all([setup({ action: 'trial' }), setup({ action: 'trial' })])
        assert.ok(one.trial?.url)
        assert.equal(one.trial.url, two.trial?.url)
        const trialLink = (await (await resolve(100, one.trial.url.split('#')[1])).json()).url
        const trialKey = trialLink.split('#')[1]
        const quote = await (await poll({ key: trialKey })).json()
        assert.equal(quote.amount, 100)
        const buyer = await makeFrame(quote.code)
        delayed = true
        const sent = await (
          await poll({ key: trialKey, invoice: quote.invoice, frame: Buffer.from(buyer.frame).toString('base64') })
        ).json()
        assert.equal(sent.status, 'pending')
        assert.deepEqual((await setup({ action: 'trial' })).trial, { state: 'submitted' })
        delayed = false
        await connection.client`UPDATE mt_checkouts SET next_check=0 WHERE expected_txid=${buyer.tx.id('hex')}`
        assert.equal((await (await poll({ key: trialKey })).json()).status, 'accepted')
        const trial = (await setup({ action: 'trial' })).trial
        assert.equal(trial?.state, 'accepted')
        assert.equal(trial?.txid, buyer.tx.id('hex'))
        const checkOpening = async (method = 'mt.statement') => {
          const recovery = await sign<Rpc>(owner, {
            version: 1,
            method,
            time: Date.now(),
            nonce: randomId(),
            body: { invoice: quote.invoice }
          })
          const req = await sign<Rpc>(owner, {
            version: 1,
            method: 'mt.launchCheck',
            time: Date.now(),
            nonce: randomId(),
            body: { owner: merchant, chain: 'test', recovery }
          })
          return backend!.service(req) as Promise<import('../server/launchCheck').LaunchCheck>
        }
        const now = Date.now()
        assert.ok(trial?.state === 'accepted' && trial.sats && trial.invoice && trial.txid)
        statement = {
          kind: 'mt.statement',
          gateway: url,
          chain: 'test',
          nonce: '',
          at: now,
          sats: trial.sats,
          receipt: { status: 'accepted', invoice: trial.invoice, amount: trial.sats, txid: trial.txid },
          health: { checked: now, backup: now, drill: now, expiry: now + 90 * 86400000 }
        }
        await setup({ action: 'route', route: 'terminal' })
        const checked = await checkOpening()
        assert.deepEqual(checked.recovery, [])
        assert.equal(checked.review, undefined)
        assert.ok((await checkOpening('approve')).recovery.length)
        statement.health.drill = now - 31 * 86400000
        assert.match((await checkOpening()).recovery.join(), /Restore/)
        statement.health.drill = now
        statement.receipt!.amount++
        assert.match((await checkOpening()).recovery.join(), /receipt/)
        statement.chain = 'main'
        assert.equal((await checkOpening()).wallet, undefined)
        statement = undefined
        await assert.rejects(
          connection.db.transaction(async tx =>
            (await import('../server/launch')).launch(tx, merchant, 'main', { action: 'trial' })
          )
        )
        const token = 'mt1_' + randomId() + randomId()
        const digest = createHash('sha256').update(token).digest('hex')
        const partner = createMerchant({ url: endpoint.split('/api/')[0], token })
        const auth = { action: 'pair', route: 'register', location: 'front', digest } as const
        await setup({ action: 'route', route: 'register' })
        await assert.rejects(setup(auth, cashier))
        const linked = await setup(auth)
        assert(!JSON.stringify(linked).includes(digest))
        await assert.rejects(setup(auth))
        await assert.rejects(partner.getPayment(a.payment.id))
        await assert.rejects(partner.createCheckout({ ...terms, locationId: 'front' }))
        await assert.rejects(partner.changes())
        assert.equal((await setup({ action: 'status' })).connections[0].used, null)
        const ticket = await partner.createPayment({
          externalOrderId: 'test',
          locationId: 'front',
          amount: 100,
          currency: 'EUR'
        })
        assert.ok((await setup({ action: 'status' })).connections[0].used)
        await partner.cancel(ticket.id)
        await setup({ action: 'revoke', id: linked.connections[0].id })
        await assert.rejects(partner.getPayment(ticket.id))
        await setup({ action: 'route', route: 'checkout' })
        const webToken = 'mt1_' + randomId() + randomId()
        const webDigest = createHash('sha256').update(webToken).digest('hex')
        const checkout = await setup({ action: 'pair', digest: webDigest, location: 'website', route: 'checkout' })
        const webClient = createMerchant({ url: endpoint.split('/api/')[0], token: webToken })
        await assert.rejects(
          webClient.createPayment({ externalOrderId: 'test', locationId: 'website', amount: 100, currency: 'EUR' })
        )
        await assert.rejects(webClient.createCheckout(terms))
        const hostedOrder = await webClient.createCheckout({ ...terms, locationId: 'website' })
        await webClient.cancel(hostedOrder.payment.id)
        const inventory = await status()
        assert.ok(inventory.paired[0].used)
        assert(!JSON.stringify(inventory).includes(webDigest))
        const { reviewScope } = await import('../server/liveReview')
        assert.notEqual(
          reviewScope(merchant, checkout, webId),
          reviewScope(merchant, { ...checkout, route: 'terminal' }, webId)
        )
        await connection.client`UPDATE mt_pairings SET expires=0 WHERE id=${checkout.connections[0].id}`
        await assert.rejects(webClient.getPayment(hostedOrder.payment.id))
        assert.deepEqual((await status()).paired, [])
        console.log(
          'Owner setup recovered a single signed rehearsal and scoped, tested and revoked a register connection.'
        )
      }
      {
        const queue = async (queue: string, search: string) =>
          ((await inspect('mt.dashboard', { queue, search })) as import('../server/dashboard').Dashboard).payments
        const expired = await pos.createCheckout({ ...terms, externalOrderId: 'expired-response' })
        const key = expired.url.split('#')[1]
        const quote = await (await poll({ key })).json()
        const offer = async (delta: number) => {
          const { frame } = await makeFrame(quote.code, delta)
          return poll({ key, frame: Buffer.from(frame).toString('base64'), invoice: quote.invoice })
        }
        const before = credits
        assert.equal((await offer(-1)).status, 409)
        assert.equal((await queue('exceptions', expired.payment.id))[0].reason, 'short_response')
        assert.equal((await offer(1)).status, 409)
        assert.equal((await queue('exceptions', expired.payment.id))[0].reason, 'excess_response')
        await connection.client`UPDATE mt_checkouts SET expires=0 WHERE payment_id=${expired.payment.id}`
        assert.equal((await offer(0)).status, 409)
        assert.equal((await queue('expired', expired.payment.id))[0].reason, 'late_response')
        assert.equal(credits, before)
        assert.equal((await queue('checking', expired.payment.id)).length, 0)
        const renewed = await pos.createCheckout({ ...terms, externalOrderId: 'expired-response' })
        assert.notEqual(renewed.url, expired.url)
        assert.equal((await queue('exceptions', expired.payment.id)).length, 0)
        const history = (await inspect('mt.timeline', { action: 'view', id: expired.payment.id })) as {
          state: string
        }[]
        assert.ok(history.some(x => x.state === 'late_response'))
        console.log('Wrong amounts and late responses held without settlement. Renewal retains history.')
      }
      {
        const id = randomUUID()
        const bill = (await bills({ ...intent, id, terms: { ...intent.terms, partial: true } })).find(b => b.id === id)!
        const request = async (amount?: number, expectedPaid?: number) =>
          original(endpoint.replace('/checkout', '/request'), {
            method: 'POST',
            body: JSON.stringify({ key: bill.url.split('#')[1], amount, expectedPaid })
          })
        const balances = async () => (await bills({ action: 'list', outstanding: true })).find(b => b.id === id)
        const pay = async (url: string) => {
          const key = url.split('#')[1]
          const quote = await (await poll({ key })).json()
          const { frame } = await makeFrame(quote.code)
          const res = await poll({ key, frame: Buffer.from(frame).toString('base64'), invoice: quote.invoice })
          // The simulator drops each settlement response. Neither an unverified
          // part nor a second tab may start another collection while it recovers.
          assert.equal((await res.json()).status, 'pending')
          assert.equal((await (await request()).json()).submitted, true)
          assert.equal((await request(1, quote.amount === 250 ? 0 : 250)).status, 400)
          await connection.client`UPDATE mt_checkouts SET next_check=0 WHERE payment_id=${key.split('.')[0]}`
          return (await poll({ key })).json()
        }
        const start = credits
        const part = await pay((await (await request(250, 0)).json()).url)
        assert.equal(part.status, 'accepted')
        assert.equal((await balances())?.paid, 250)
        assert.equal((await (await request()).json()).remaining, 400)
        assert.equal((await request(400, 0)).status, 400)
        assert.equal((await request(401, 250)).status, 400)
        await connection.client`UPDATE mt_requests SET due=1 WHERE id=${id}`
        assert.equal((await request(400, 250)).status, 400)
        const extend = { action: 'extend', id, due: 1 }
        await assert.rejects(bills(extend, cashier))
        await bills(extend)
        await assert.rejects(bills(extend))
        const urls = await Promise.all([1, 2].map(async () => (await (await request(400, 250)).json()).url))
        assert.ok(urls[0])
        assert.equal(urls[0], urls[1])
        const final = await pay(urls[0])
        assert.equal(final.status, 'accepted')
        assert.equal(final.amount, 400)
        assert.equal(await balances(), undefined)
        assert.equal((await (await request()).json()).remaining, 0)
        assert.equal((await request(400, 250)).status, 400)
        assert.equal(credits, start + 2)
        console.log('Deposits, overdue balances and competing tabs settled exactly once per instalment.')
      }
      {
        process.env.BSV_SECOND_BROADCASTER_URL = 'https://second.invalid'
        secondary = 'DOUBLE_SPEND_ATTEMPTED'
        const held = await pos.createCheckout({ ...terms, externalOrderId: 'dual-hold' })
        const key = held.url.split('#')[1]
        const quote = await (await poll({ key })).json()
        const { frame } = await makeFrame(quote.code)
        assert.equal(
          (await (await poll({ key, frame: Buffer.from(frame).toString('base64'), invoice: quote.invoice })).json())
            .status,
          'pending'
        )
        const recheck = async () => {
          await connection.client`UPDATE mt_checkouts SET next_check=0 WHERE payment_id=${held.payment.id}`
          return (await (await poll({ key })).json()).status
        }
        assert.equal(await recheck(), 'pending')
        const exceptions = (await inspect('mt.dashboard', {
          queue: 'exceptions',
          search: held.payment.id
        })) as import('../server/dashboard').Dashboard
        assert.equal(exceptions.payments[0].reason, 'conflict')
        secondary = 'offline'
        assert.equal(await recheck(), 'pending')
        secondary = 'SEEN_ON_NETWORK'
        assert.equal(await recheck(), 'accepted')
        console.log('A second source going offline cannot clear a previously observed transaction conflict.')
      }
      console.log('Read-only grant and independent destination retries passed.')
      console.log(
        'Hosted checkout verified once after lost settlement reply, delayed visibility, duplicate create and upload.'
      )
    }
    console.log('Passed signed pairing, QR invoice, BRC-29 output and lost-response settlement recovery')
  } finally {
    server?.close()
    global.fetch = original
    if (lab) await (await import('../server/db')).client.end()
  }
}
void main()
