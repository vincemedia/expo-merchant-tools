import { JSDOM } from 'jsdom'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { setTimeout as wait } from 'node:timers/promises'

async function openDemo(name) {
  const read = ext => readFileSync('public/' + name + '.' + ext, 'utf8')
  const { window: w } = new JSDOM(read('html'), {
    url: 'https://demo.invalid/' + name + '.html',
    runScripts: 'outside-only',
    pretendToBeVisual: true
  })
  let requests = 0
  Object.assign(w, {
    TextEncoder,
    TextDecoder,
    fetch: () => {
      requests++
      throw Error('Unexpected request')
    },
    Request,
    Response,
    structuredClone,
    AbortSignal
  })
  w.eval(read('js'))
  const d = w.document
  const button = label => [...d.querySelectorAll('button')].find(b => b.textContent.includes(label))
  async function click(label) {
    const el = button(label)
    assert.ok(el && !el.disabled, label)
    el.click()
    await wait(35)
  }
  await wait(50)
  return {
    click,
    d,
    button,
    close() {
      w.close()
      assert.equal(requests, 0)
    }
  }
}
{
  const { d, button, click, close } = await openDemo('dashboard')
  await click('Explore demo')
  assert.equal(d.querySelectorAll('details').length, 20)
  await click('Next')
  await click('pending')
  assert.ok(d.querySelectorAll('details').length > 0)
  for (const el of d.querySelectorAll('details')) assert.match(el.textContent, /pending/)
  await click('Review')
  await click('Approve')
  assert.match(d.body.textContent, /approved/)
  await click('Exit demo')
  assert.doesNotMatch(d.body.textContent, /ORDER-/)
  await click('Explore demo')
  assert.ok(button('Review'))
  close()
  console.log('Dashboard filters, pagination, refund review and reset passed offline.')
}
{
  const { d, button, click, close } = await openDemo('playground')
  const label = () => d.body.textContent
  const event = () => JSON.parse(d.querySelector('pre').textContent)
  const amount = d.querySelectorAll('input')[1]
  function change(value) {
    const w = d.defaultView
    Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, 'value').set.call(amount, value)
    amount.dispatchEvent(new w.Event('input', { bubbles: true }))
  }
  change('0')
  await wait(25)
  assert.ok(button('Create checkout').disabled)
  change('5,01')
  await wait(25)
  await click('GBP')
  await click('Create checkout')
  assert.equal(event().payment.amount, 501)
  assert.equal(event().payment.currency, 'GBP')
  assert.equal(event().payment.sats, 10020000)
  await click('Simulate approval')
  const accepted = event()
  assert.equal(accepted.type, 'payment.accepted')
  await click('Replay event')
  assert.deepEqual(event(), accepted)
  assert.match(label(), /Orders released · 1/)
  await click('Start over')
  await click('Lost reply')
  await click('Create checkout')
  await click('Simulate approval')
  assert.equal(event().type, 'payment.pending')
  await click('Recover receipt')
  assert.equal(event().type, 'payment.accepted')
  await click('Start over')
  await click('Conflicting transaction')
  await click('Create checkout')
  await click('Simulate approval')
  assert.equal(event().type, 'payment.pending')
  assert.match(label(), /Orders released · 0/)
  assert.equal(button('Recover receipt'), undefined)
  await click('Start over')
  await click('Create checkout')
  await click('Cancel order')
  assert.equal(event().type, 'payment.cancelled')
  close()
  console.log(
    'Offline playground passed amount validation, quotation, cancellation, recovery, conflict and webhook replay.'
  )
}

for (const network of ['testnet', 'mainnet']) {
  const { window: w } = new JSDOM(readFileSync('public/pay.html', 'utf8'), {
    url: 'https://shop.invalid/pay.html?network=' + network,
    runScripts: 'outside-only'
  })
  const requests = []
  const calls = []
  Object.assign(w, {
    CWI: {
      getVersion: async () => {
        calls.push('version')
        return w.JSON.parse(JSON.stringify({ version: 'provider-1.0' }))
      },
      waitForAuthentication: async () => {
        calls.push('unlock')
        return w.JSON.parse(JSON.stringify({ authenticated: true }))
      },
      getNetwork: async () => {
        calls.push('network')
        return w.JSON.parse(JSON.stringify({ network: 'testnet' }))
      }
    },
    TextEncoder,
    TextDecoder,
    Request,
    Response,
    structuredClone,
    AbortSignal,
    fetch: async (url, options) => {
      requests.push([url, options.referrerPolicy])
      if (url.endsWith('wallet-tests'))
        return Response.json([
          {
            wallet: 'Verified build',
            network: 'test',
            version: '1.2',
            route: 'Payment link',
            date: '2026-01-02',
            loyalty: true
          }
        ])
      return Response.json([{ slug: 'test', name: '<b>Wallet</b>', rating: 4.9, reviews: 12 }])
    }
  })
  w.eval(readFileSync('public/pay.js', 'utf8'))
  await wait(60)
  const d = w.document
  assert.deepEqual(requests, [
    ['/api/v1/wallet-tests', 'no-referrer'],
    ['/api/v1/wallets', 'no-referrer']
  ])
  assert.equal(d.getElementById('trials').textContent.includes('Verified build'), network === 'testnet')
  assert.equal(d.getElementById('guide').hidden, false)
  assert.equal(d.getElementById('evidence').hidden, network !== 'testnet')
  assert.equal(d.getElementById('evidence').open, false)
  assert.match(d.getElementById('guide').textContent, /own BRC-100 wallet/)
  assert.doesNotMatch(d.getElementById('guide').textContent, /ask the cashier before ordering|BSV Browser|BSV Desktop/i)
  assert.equal(d.getElementById('buy').hidden, network === 'testnet')
  assert.equal(d.querySelector('#buy a').href, 'https://www.buybsv.com/')
  assert.equal(d.querySelector('#rankings a').href, 'https://bsvradar.com/apps/test')
  assert.equal(d.querySelector('#rankings b'), null)
  assert.match(d.getElementById('status').textContent, /No payment/)
  assert.deepEqual(calls, [])
  await d.getElementById('proceed').onclick()
  assert.match(
    d.getElementById('status').textContent,
    network === 'testnet' ? /provider-1\.0.*scan the payment QR/ : /Switch networks/
  )
  assert.deepEqual(calls, ['version', 'unlock', 'network', 'version'])
  w.close()
}
console.log('Public wallet guide checked both networks without a payment request.')

for (const state of ['part', 'submitted', 'full', 'expired', 'forwarded']) {
  const key = 'web.' + 'c'.repeat(64),
    parent = 'r.private'
  const { window: w } = new JSDOM(readFileSync('public/pay.html', 'utf8'), {
    url: 'https://shop.invalid/pay.html#' + key,
    runScripts: 'outside-only'
  })
  w.crypto.randomUUID = () => globalThis.crypto.randomUUID()
  if (state !== 'forwarded') w.sessionStorage.setItem('mt.balance.' + key, parent)
  const requests = []
  Object.assign(w, {
    TextEncoder,
    TextDecoder,
    Request,
    Response,
    structuredClone,
    AbortSignal,
    fetch: async (url, params) => {
      if (url === '/api/v1/checkout')
        return Response.json({
          status: 'accepted',
          submitted: true,
          amount: 250,
          currency: 'GBP',
          receipt: {
            merchant: 'Example',
            network: 'test',
            txid: 'f'.repeat(64),
            sats: 50000,
            reference: 'Part',
            at: Date.now()
          }
        })
      assert.equal(url, '/api/v1/request')
      const body = JSON.parse(params.body)
      requests.push(body)
      assert.equal(body.key, parent)
      if (body.amount) return new Response(null, { status: 409 })
      return Response.json({
        currency: 'GBP',
        partial: true,
        mode: 'private',
        remaining: state === 'full' ? 0 : 400,
        paid: 250,
        submitted: state === 'submitted',
        due: state === 'expired' ? 1 : Date.now() + 100000
      })
    }
  })
  w.eval(readFileSync('public/pay.js', 'utf8'))
  await wait(55)
  const d = w.document,
    button = d.getElementById('proceed')
  assert.equal(requests.length, state === 'forwarded' ? 0 : 1)
  assert.ok(requests.every(x => x.amount === undefined))
  if (state === 'part') {
    assert.match(button.textContent, /Get BSV price for £4.00/)
    await button.onclick()
    assert.equal(requests[1].amount, 400)
    assert.equal(requests[1].expectedPaid, 250)
    assert.equal(button.textContent, 'Refresh balance')
  } else if (state === 'full' || state === 'forwarded') assert.ok(button.hidden)
  else assert.equal(button.textContent, 'Review original request')
  w.close()
}
console.log('Receipt offers only the outstanding balance to the original tab and handles stale quotes.')
for (const hosted of [false, true]) {
  const key = (hosted ? 'web.' : '') + 'a'.repeat(64)
  const { window: w } = new JSDOM(readFileSync('public/pay.html', 'utf8'), {
    url: 'https://shop.invalid/pay.html#' + key,
    runScripts: 'outside-only'
  })
  const txid = 'f'.repeat(64)
  let calls = 0
  Object.assign(w, {
    TextEncoder,
    TextDecoder,
    Request,
    Response,
    structuredClone,
    AbortSignal,
    fetch: async (url, params) => {
      assert.equal(url, hosted ? '/api/v1/checkout' : '/api/v1/present')
      assert.deepEqual(JSON.parse(params.body), { key })
      const response = { amount: 1080, currency: 'GBP', submitted: true }
      return Response.json(
        ++calls === 1
          ? { ...response, status: 'pending' }
          : {
              ...response,
              status: 'accepted',
              receipt: {
                merchant: 'Example <b>shop</b>',
                network: 'test',
                txid,
                sats: 12345,
                reference: 'R123',
                at: Date.now()
              }
            }
      )
    }
  })
  w.eval(readFileSync('public/pay.js', 'utf8'))
  await wait(60)
  const d = w.document
  assert.match(d.getElementById('status').textContent, /Do not pay again/)
  assert.equal(d.getElementById('receipt').hidden, true)
  assert.equal(d.getElementById('handoff'), null)
  await d.getElementById('proceed').onclick()
  assert.equal(d.getElementById('name').textContent, 'Payment verified')
  assert.match(d.getElementById('detail').textContent, /Example <b>shop/)
  assert.equal(d.querySelector('#receipt a').href, 'https://test.whatsonchain.com/tx/' + txid)
  assert.match(d.getElementById('receipt').textContent, /R123/)
  assert.equal(d.querySelector('#receipt button').textContent, 'Save payment receipt')
  assert.equal(calls, 2)
  w.close()
}
console.log(
  'In-person and hosted links recover a pending payment and offer a verified receipt without opening a wallet.'
)

{
  const { window: w } = new JSDOM(readFileSync('public/dashboard.html', 'utf8'), {
    url: 'https://shop.invalid/dashboard.html',
    runScripts: 'outside-only',
    pretendToBeVisual: true
  })
  const d = w.document
  const { PrivateKey, ProtoWallet } = await import('@bsv/sdk')
  const signer = new ProtoWallet(PrivateKey.fromRandom())
  w.crypto.randomUUID = () => crypto.randomUUID()
  const wrap = fn => async args => w.JSON.parse(JSON.stringify(await fn(structuredClone(args))))
  let created
  const setup = { currency: 'GBP', route: null, connections: [] }
  const invoice = 'a'.repeat(32)
  Object.defineProperty(w.crypto, 'subtle', { value: crypto.subtle })
  let network = 'mainnet'
  let live = false,
    reviewed = false
  let approved = false,
    linked = false
  Object.assign(w, {
    TextEncoder,
    TextDecoder,
    Request,
    Response,
    structuredClone,
    AbortSignal,
    CWI: {
      getVersion: wrap(() => ({ version: 'provider-1.0' })),
      waitForAuthentication: wrap(() => ({ authenticated: true })),
      getNetwork: wrap(() => ({ network: live ? 'mainnet' : 'testnet' })),
      getPublicKey: wrap(args => signer.getPublicKey(args)),
      createSignature: wrap(args => signer.createSignature(args))
    },
    fetch: async (url, params) => {
      if (url === '/api/v1/terminal')
        return Response.json({ owner: (await signer.getPublicKey({ identityKey: true })).publicKey })
      assert.equal(url, '/api/store')
      if (params.method === 'HEAD') return new Response(null, { status: 204, headers: { 'x-store-network': network } })
      const { payload, signature } = JSON.parse(params.body)
      assert.ok(signature.length)
      assert.equal(payload.body.chain, live ? 'main' : 'test')
      if (payload.method === 'mt.setup') {
        if (payload.body.command) created = payload.body.command.action.settings
        return Response.json({ result: { configured: live, online: true } })
      }
      if (payload.method === 'mt.onlineTill')
        return Response.json({ result: { state: 'active', id: 'cashier', gateway: 'https://gateway.invalid' } })
      if (payload.method === 'mt.launch') {
        const q = payload.body.query
        assert(!params.body.includes('mt1_'))
        if (live) {
          assert.equal(q.action, 'status')
          return Response.json({ result: setup })
        }
        if (q.action === 'trial') setup.trial = { state: 'submitted' }
        if (approved) setup.trial = { state: 'accepted', invoice, txid: 'b'.repeat(64), sats: 3000 }
        if (q.action === 'route') setup.route = q.route
        if (q.action === 'pair') {
          assert.match(q.digest, /^[0-9a-f]{64}$/)
          setup.connections = [{ id: 'one', location: q.location, route: q.route, expires: Date.now() + 100000 }]
        }
        if (linked) setup.connections[0].used = Date.now()
        return Response.json({ result: setup })
      }
      if (payload.method === 'mt.launchCheck') {
        assert.equal(payload.body.recovery.payload.method, 'mt.statement')
        assert.equal(payload.body.recovery.payload.body.invoice, live ? undefined : invoice)
        return Response.json({
          result: {
            network: live ? 'main' : 'test',
            review: reviewed ? 'release-1' : undefined,
            checkout: w.location.origin,
            until: Date.now() + 60000,
            issues: [],
            recovery: [],
            state: setup,
            wallet: { at: Date.now(), sats: 3000, health: {} }
          }
        })
      }
      assert.equal(payload.method, 'mt.dashboard')
      return Response.json({
        result: {
          name: created.name,
          currency: created.currency,
          network: live ? 'main' : 'test',
          days: [],
          payments: [],
          refunds: [],
          at: Date.now()
        }
      })
    }
  })
  w.eval(readFileSync('public/dashboard.js', 'utf8'))
  const click = async label => {
    const button = [...d.querySelectorAll('button')].find(x => x.textContent === label)
    assert.ok(button && !button.disabled, label + ' unavailable ' + d.body.textContent.slice(-180))
    button.click()
    await wait(100)
  }
  await wait(80)
  await click('Connect owner wallet')
  assert.match(d.body.textContent, /This shop uses mainnet/)
  network = 'testnet'
  await click('Connect owner wallet')
  const inputs = d.querySelectorAll('input')
  assert.equal(inputs.length, 2, d.body.textContent.slice(-160))
  ;['Bakery', '7.25'].forEach((value, i) => {
    Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, 'value').set.call(inputs[i], value)
    inputs[i].dispatchEvent(new w.Event('input', { bubbles: true }))
  })
  await wait(40)
  await click('GBP')
  await click('Review settings')
  assert.equal(created, undefined)
  await click('Create shop')
  assert.deepEqual(created, { name: 'Bakery', currency: 'GBP', included: true, tax: 725 })
  assert.match(d.body.textContent, /Check cashier/)
  await click('Check cashier')
  await click('Create GBP 1.00 test request')
  assert.match(d.body.textContent, /Do not pay again/)
  assert.doesNotMatch(d.body.textContent, /Create GBP/)
  approved = true
  await click('Check receipt')
  await click('Choose how to sell')
  await click('Existing register')
  await click('Approve connection')
  const token = d.querySelector('[aria-label="Private credential"]').value
  assert.match(token, /^mt1_[a-f0-9]{64}$/)
  assert(!JSON.stringify(w.localStorage).includes(token))
  await click('Hide credential')
  assert(!d.querySelector('[aria-label="Private credential"]'))
  assert.match(d.body.textContent, /Waiting for the first successful request/)
  linked = true
  await click('Check connection')
  await click('Check recovery')
  await click('Verify wallet and recovery')
  assert.match(d.body.textContent, /Gateway receipt matches/)
  await click('Review opening checks')
  assert.match(d.body.textContent, /Test shop checks passed/)
  assert.doesNotMatch(d.body.textContent, /Start selling/)
  d.dispatchEvent(new w.Event('visibilitychange'))
  await wait(50)
  assert.doesNotMatch(d.body.textContent, /Test shop checks passed/)
  await click('Lock')
  assert.doesNotMatch(d.body.textContent, /Bakery/)
  live = true
  network = 'mainnet'
  w.location.hash = 'setup'
  setup.route = 'terminal'
  setup.connections = []
  delete setup.trial
  await click('Connect owner wallet')
  await click('Review opening checks')
  await click('Run opening checks')
  assert.match(d.body.textContent, /Hold live sales/)
  assert.doesNotMatch(d.body.textContent, /Start selling|Create GBP/)
  reviewed = true
  await click('Run opening checks')
  assert.match(d.body.textContent, /Start selling/)
  await click('Lock')
  w.close()
}
console.log('Owner wallet created a test shop after review, then locked the dashboard.')
