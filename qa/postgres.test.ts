import { voucherID } from '../src/pos/rewards/program'
import { mergeStore } from '../src/pos/sync'
import { encodeSession, mintSession } from '@bsv/expo-wallet-toolbox/core/localpay/session'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PrivateKey, ProtoWallet } from '@bsv/sdk'
import { sign, randomId, type Rpc } from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import { fresh, defaults, empty, menu, type Action, type Store } from '../src/pos/store'
import { readLabel } from '../src/pos/passport'
test(
  'two clients race for final stock, replay and denied access',
  { skip: !process.env.TEST_DATABASE_URL },
  async t => {
    process.env.DATABASE_URL = process.env.TEST_DATABASE_URL
    const w = new ProtoWallet(PrivateKey.fromRandom()),
      other = new ProtoWallet(PrivateKey.fromRandom())
    const owner = (await w.getPublicKey({ identityKey: true })).publicKey,
      key = (await other.getPublicKey({ identityKey: true })).publicKey
    process.env.MERCHANT_ID = owner
    process.env.BSV_NETWORK = 'testnet'
    const { service, OrderRejected } = await import('../server/service'),
      { client } = await import('../server/db')
    async function call(action?: Action, who = w, id = randomId(), proof = {}) {
      const req = await sign(who, {
        version: 1,
        method: 'mt.store',
        time: Date.now(),
        nonce: randomId(),
        body: { ...proof, owner, chain: 'test', command: action ? { id, action } : undefined }
      } as Rpc)
      return (await service(req)) as Store
    }
    try {
      async function setup(who = w, name?: string) {
        return service(
          await sign(who, {
            version: 1,
            method: 'mt.setup',
            time: Date.now(),
            nonce: randomId(),
            body: {
              owner,
              chain: 'test',
              command: name
                ? { id: randomId(), action: { type: 'settings', settings: { ...defaults, name } } }
                : undefined
            }
          } as Rpc)
        )
      }
      assert.equal(((await setup()) as { configured: boolean }).configured, false)
      await assert.rejects(setup(other, 'Unauthorised'), /Owner access/)
      const legacy = fresh()
      legacy.items = [menu[2]]
      await client`insert into stores(owner,data) values (${owner},${JSON.stringify(legacy)}::jsonb)`
      const start = await call({ type: 'settings', settings: defaults })
      assert.ok(start.revision)
      assert.deepEqual(await setup(), { configured: true, name: defaults.name })
      assert.deepEqual(((await setup(w, 'Different')) as Store).config, defaults)
      assert.deepEqual((await call()).items, legacy.items)
      assert.deepEqual(await call(undefined, w, undefined, { since: start.revision }), { unchanged: true })
      const added = await call({
        type: 'item',
        item: { ...menu[2], options: [{ name: 'Large', price: 100 }] },
        expected: menu[2]
      })
      const delta = await call(undefined, w, undefined, { since: start.revision })
      assert.ok('base' in delta)
      assert.deepEqual(JSON.parse(JSON.stringify(mergeStore(start, delta))), JSON.parse(JSON.stringify(added)))
      await call({ type: 'item', item: menu[2], expected: added.items[0] })
      await call({ type: 'item', item: { ...menu[0], stock: 1 } })
      await assert.rejects(call(undefined, other))
      await call({ type: 'staff', key, name: 'Ella', active: true })
      await call({ type: 'open', float: 0 }, other)
      await call({ type: 'open', float: 0 })
      const a: Action = {
        type: 'checkout',
        tender: 'Cash',
        cash: 350,
        basket: { ...empty(), lines: [{ ...menu[0], qty: 1 }] }
      }
      const results = await Promise.allSettled([call(a, w, 'one'), call(a, other, 'two')])
      assert.equal(results.filter(r => r.status === 'fulfilled').length, 1)
      assert.ok(results.some(r => r.status === 'rejected' && r.reason instanceof OrderRejected))
      const s = await call()
      assert.equal(s.items.find(i => i.id === menu[0].id)!.stock, 0)
      await assert.rejects(
        call({ type: 'item', expected: { ...menu[0], stock: 1 }, item: { ...menu[0], stock: 6 } }),
        /Product changed/
      )
      assert.equal((await call()).items.find(i => i.id === menu[0].id)!.stock, 0)
      assert.equal(s.sales.length, 1)
      const replay = await call(a, s.sales[0].user === owner ? w : other, s.sales[0].id)
      assert.equal(replay.sales.length, 1)
      await assert.rejects(call({ type: 'item', item: menu[1] }, other))
      const quote = { rate: 5000, expires: Date.now() + 100000, source: randomId() }
      await client`insert into quotes (id,currency,rate,expires) values (${quote.source},'EUR',5000,${quote.expires})`
      const session = encodeSession(
        mintSession({
          identityKey: owner,
          amount: 7_000_000,
          derivationPrefix: btoa('abcdefghijklmnop'),
          derivationSuffix: btoa('qrstuvwxyz123456'),
          supportsAwdl: false,
          network: 'test'
        })
      )
      const inv = {
        kind: 'payment',
        merchant: owner,
        cashier: key,
        invoice: randomId(),
        session,
        chain: 'test',
        expires: quote.expires
      }
      const invoice = await sign(w, inv),
        order = randomId()
      const tea = { ...menu[1], id: 'tea', name: 'Tea', price: 350 }
      await call({ type: 'item', item: tea })
      const checkout: Action = {
        ...a,
        basket: { ...empty(), lines: [{ ...tea, qty: 1 }] },
        tender: 'BSV',
        cash: 0,
        quote,
        invoice: inv.invoice
      }
      for (const field of [
        { chain: 'main' },
        {
          session: encodeSession(
            mintSession({
              identityKey: owner,
              amount: 7_000_000,
              derivationPrefix: btoa('abcdefghijklmnop'),
              derivationSuffix: btoa('qrstuvwxyz123456'),
              supportsAwdl: false,
              network: 'main'
            })
          )
        },
        { cashier: owner },
        { invoice: randomId() },
        { merchant: key },
        { expires: 1 },
        { tip: 1, subtotal: 6999999 },
        { subtotal: 10 }
      ]) {
        await assert.rejects(call(checkout, other, order, { invoice: await sign(w, { ...inv, ...field }) }))
      }
      await call(checkout, other, order, { invoice })
      const txid = randomId() + randomId()
      const a2: Action = { type: 'accept', sale: order, txid }
      const payload = { invoice: inv.invoice, txid, amount: 7_000_000, status: 'accepted' }
      process.env.BSV_BROADCASTER_URL = 'https://broadcaster.invalid'
      let status = 'ACCEPTED_BY_NETWORK',
        reads = 0
      t.mock.method(global, 'fetch', (url: string) => {
        assert.equal(url, 'https://broadcaster.invalid/tx/' + txid)
        reads++
        return Response.json({ txid, txStatus: status })
      })
      for (const field of [{ amount: 7 }, { txid: 'f'.repeat(64) }, { status: 'pending' }, { invoice: randomId() }]) {
        await assert.rejects(call(a2, other, 'accept', { receipt: await sign(w, { ...payload, ...field }) }))
      }
      await assert.rejects(call(a2, other, 'accept', { receipt: await sign(other, payload) }))
      const receipt = await sign(w, payload)
      await assert.rejects(call(a2, other, 'accept', { receipt }), /Waiting for network/)
      assert.equal((await call()).sales.find(x => x.id === order)?.paid, false)
      status = 'SEEN_ON_NETWORK'
      await Promise.all([call(a2, other, 'accept', { receipt }), call(a2, w, 'owner-recover', { receipt })])
      const beforeReplay = reads
      status = 'UNKNOWN'
      await call(a2, other, 'accept', { receipt })
      assert.equal(reads, beforeReplay)
      assert.equal((await call()).sales.filter(x => x.paid && x.txid === txid).length, 1)
      await t.test(
        'cashier sees remaining refund capacity without owner notes, including incremental sync',
        async () => {
          const before = await call(undefined, other)
          const requested = await call({ type: 'request', sale: order, reason: 'Owner only', amount: 150 })
          const req = requested.requests[0]
          const patch = await call(undefined, other, undefined, { since: before.revision })
          const visible = mergeStore(before, patch)
          assert.equal(visible.otherRefunds?.[order], 150)
          assert.ok(!JSON.stringify(visible).includes('Owner only'))
          await assert.rejects(
            call({ type: 'request', sale: order, reason: 'Counter', amount: 250 }, other),
            /remaining/
          )
          await call({ type: 'resolve', request: req.id, status: 'Approved', note: 'Checked' })
          const row: Action = { type: 'return', line: 0, request: req.id, previous: 0, qty: 1, restock: true }
          const results = await Promise.allSettled([call(row), call(row)])
          assert.equal(results.filter(x => x.status === 'fulfilled').length, 1)
          assert.equal((await call()).requests[0].returns?.length, 1)
          const credit: Action = { type: 'credit', request: req.id, reference: 'Private reference', method: 'External' }
          await assert.rejects(call(credit, other), /Owner access/)
          const snapshot = await call()
          const race = await Promise.allSettled([call(credit), call(credit)])
          assert.equal(race.filter(r => r.status === 'fulfilled').length, 1)
          const changes = await call(undefined, w, undefined, { since: snapshot.revision })
          assert.equal(mergeStore(snapshot, changes).books?.length, 1)
          assert.deepEqual((await call(undefined, other)).books, [])
          assert.ok(
            !JSON.stringify(await call(undefined, other, undefined, { since: before.revision })).includes(
              'Private reference'
            )
          )
        }
      )
      await t.test(
        'read-only exports include committed credits exactly once and omit buyer data from journal lines',
        async () => {
          const { readBooks } = await import('../server/books')
          const { postingGroups } = await import('../src/pos/exports')
          const current = await call()
          await call({ type: 'settings', settings: { ...current.config, zone: 'UTC' } })
          const day = new Date().toISOString().slice(0, 10)
          const data = await readBooks(day, day)
          assert.equal(data.refunds, 150)
          assert.equal(postingGroups(data).filter(x => x.lines[0].source === 'credit').length, 1)
          assert.equal(data.demo, false)
          assert.equal(data.scope, 'test/' + owner)
          await assert.rejects(readBooks('2026-02-31', day), /dates/)
        }
      )
      await t.test('two tills sell the same serial with enough stock for both', async () => {
        const item = { ...menu[0], stock: 5, barcode: '09522156492290' }
        await call({ type: 'item', item, expected: (await call()).items.find(i => i.id === item.id)! })
        const unit = (url: string): Action => ({
          ...a,
          basket: { ...empty(), lines: [{ ...item, qty: 1, passport: readLabel(url) }] }
        })
        const path = '/01/' + item.barcode + '/21/792B7797E3D8'
        const race = await Promise.allSettled([call(unit(path)), call(unit('https://dpp.bsvb.net' + path), other)])
        assert.equal(race.filter(r => r.status === 'fulfilled').length, 1)
        assert.ok(race.some(r => r.status === 'rejected' && r.reason instanceof OrderRejected))
        const saved = await call()
        assert.equal(saved.items.find(i => i.id === item.id)!.stock, 4)
        assert.equal(saved.sales.filter(x => x.lines[0].passport?.serial === '792B7797E3D8').length, 1)
      })
      await t.test(
        'lost till with a split payment: only a fresh final gateway check releases stock and cash once',
        async child => {
          const { wasReleased } = await import('../src/pos/recovery')
          const before = await call()
          const stock = (data: Store) => data.items.find(x => x.id === tea.id)!.stock
          const id = randomId()
          const request = await sign(w, { ...inv, invoice: randomId(), subtotal: 7000000, tip: 0 })
          const pending = await call(
            { ...checkout, basket: { ...checkout.basket, tip: 100 }, cash: 100, invoice: request.payload.invoice },
            other,
            id,
            { invoice: await sign(w, { ...request.payload, tip: 2000000, subtotal: 5000000 }) }
          )
          assert.equal(stock(pending), stock(before) - 1)
          await assert.rejects(call(a, other), /Resolve the existing payment/)
          await assert.rejects(call({ type: 'close', count: 0 }, other), /pending payments/)
          const release: Action = {
            type: 'release',
            invoice: request.payload.invoice,
            sale: id,
            returned: 100,
            reason: 'Customer left after cash return'
          }
          const relay = async (method = 'sales') => ({
            recovery: await sign(w, { method, time: Date.now(), nonce: randomId(), version: 1, body: {} } as Rpc)
          })
          const commandId = randomId()
          const send = async () => call(release, w, commandId, await relay())
          await assert.rejects(call(release, other, commandId, await relay()), /Owner/)
          await assert.rejects(call(release, w, commandId), /Owner/)
          process.env.MERCHANT_GATEWAY_URL = 'https://gateway.invalid'
          await assert.rejects(call(release, w, commandId, await relay('invite')), /request/)
          let mode = 'open'
          const original = global.fetch
          const signed = await sign(w, { ...request.payload, tip: 2000000, subtotal: 5000000 })
          child.mock.method(global, 'fetch', async (url: string, opts: RequestInit) => {
            assert.equal(url, 'https://gateway.invalid/rpc')
            assert.equal(JSON.parse(String(opts.body)).payload.method, 'sales')
            assert.equal(opts.redirect, 'error')
            if (mode === 'timeout') throw Error('Connection lost')
            return Response.json({
              result:
                mode === 'missing'
                  ? []
                  : [{ request: signed, pending: mode === 'pending', receipt: mode === 'paid' ? receipt : undefined }]
            })
          })
          await assert.rejects(send(), /gateway/)
          child.mock.method(Date, 'now', () => inv.expires + 91000)
          for (mode of ['missing', 'pending', 'paid', 'timeout']) await assert.rejects(send())
          mode = 'expired'
          await assert.rejects(call({ ...release, returned: 0 }, w, commandId, await relay()), /cash/)
          const released = await send()
          assert.equal(stock(released), stock(before))
          assert.equal(stock(await send()), stock(before))
          assert.ok(wasReleased(released, id, release.invoice))
          assert.ok(wasReleased(await call(undefined, other), id, release.invoice))
          assert.equal(released.audit.filter(x => x.released?.invoice === release.invoice).length, 1)
          assert.ok(!released.sales.find(x => x.id === id))
          assert.equal(released.sequence, before.sequence)
          global.fetch = original
        }
      )
      await t.test('simultaneous voucher scans at two tills produce one sale and one stock change', async () => {
        const code = randomId().slice(0, 20),
          digest = voucherID(code)
        const issue: Action = { type: 'issueVoucher', reward: 'p2', digest, days: 2 }
        await assert.rejects(call(issue, other), /Owner/)
        const before = await call(issue)
        const stock = (s: Store) => s.items.find(i => i.id === 'p2')!.stock
        const action: Action = { type: 'useVoucher', code }
        const results = await Promise.allSettled([call(action, w, 'voucherA'), call(action, other, 'voucherB')])
        assert.equal(results.filter(r => r.status === 'fulfilled').length, 1)
        const after = await call()
        assert.equal(after.sales.length, before.sales.length + 1)
        assert.equal(stock(after), stock(before) - 1)
        assert.equal(after.vouchers![0].sale, after.sales[0].id)
        assert.equal(after.sales[0].total, 0)
        assert.ok(!JSON.stringify(after).includes(code))
      })
      await t.test(
        'one shared wallet reference survives retries and simultaneous sales on different tills',
        async () => {
          const target = 'id:' + '9'.repeat(64)
          async function grant(who: typeof w, data: object) {
            return (await service(
              await sign(who, {
                version: 1,
                method: 'mt.reward',
                time: Date.now(),
                nonce: randomId(),
                body: { owner, chain: 'test', grant: { target, device: 'register', ...data } }
              } as Rpc)
            )) as { membership?: unknown; registered?: boolean }
          }
          assert.equal((await grant(w, { find: true })).membership, null)
          const pair = [w, other]
          const sales = pair.map((_, i) => ({
            sale: randomId(),
            membership: {
              issuer: i ? key : owner,
              origin: randomId() + randomId(),
              serial: randomId(),
              keyID: 'abcdefghijklmnopqrstuv=='
            }
          }))
          for (const [i, who] of pair.entries())
            await call(
              {
                type: 'checkout',
                basket: { ...empty(), lines: [{ id: 'custom', name: 'Custom', price: 1000, qty: 1 }] },
                tender: 'Cash',
                cash: 1000
              },
              who,
              sales[i].sale
            )
          const attempts = await Promise.all(pair.map((who, i) => grant(who, sales[i])))
          assert.equal(attempts.filter(x => x.registered).length, 1)
          const i = attempts.findIndex(x => x.registered)
          assert.equal((await grant(pair[i], sales[i])).registered, true)
          assert.deepEqual((await grant(pair[1 - i], { find: true })).membership, sales[i].membership)
          await assert.rejects(grant(new ProtoWallet(PrivateKey.fromRandom()), { find: true }), /approval/)
        }
      )
      await t.test('a revoked till cannot read new data, poll a known revision or submit another sale', async () => {
        const before = await call(undefined, other)
        const revoked = await call({ type: 'staff', key, name: 'Ella', active: false })
        for (const since of [before.revision, revoked.revision, undefined]) {
          await assert.rejects(call(undefined, other, undefined, { since }), /Waiting for cashier approval/)
        }
        await assert.rejects(call(a, other), /Waiting for cashier approval/)
      })
      await t.test('two setup forms create one shop and both return the saved settings', async () => {
        const merchant = new ProtoWallet(PrivateKey.fromRandom())
        const id = (await merchant.getPublicKey({ identityKey: true })).publicKey
        process.env.MERCHANT_ID = id
        async function create(name: string) {
          return (await service(
            await sign(merchant, {
              version: 1,
              method: 'mt.setup',
              time: Date.now(),
              nonce: randomId(),
              body: {
                owner: id,
                chain: 'test',
                command: { id: randomId(), action: { type: 'settings', settings: { ...defaults, name } } }
              }
            } as Rpc)
          )) as Store
        }
        const [first, second] = await Promise.all([create('One'), create('Two')])
        assert.equal(first.config.name, second.config.name)
        assert.ok(['One', 'Two'].includes(first.config.name))
        assert.equal(first.audit.length, 1)
        assert.equal(second.audit.length, 1)
      })
    } finally {
      await client.end()
    }
  }
)
