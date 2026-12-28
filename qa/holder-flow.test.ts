import { scanQR } from '../holder/scan'
import QRCode from 'qrcode'
import { test, type TestContext } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { JSDOM } from 'jsdom'
import { createClaim, matchingCode } from '../src/pos/rewards/claim'
import { mount } from '../holder/app'
import type { Session } from '../holder/wallet'

const now = Date.now()
const request = createClaim({
  serial: 'a'.repeat(32),
  network: 'test',
  goal: 10,
  reward: 'Tea <b> & cake',
  tip: '1'.repeat(64),
  nonce: '9'.repeat(32),
  expires: now + 180000
})
const link = 'https://shop.example/card.html#' + request.fragment
const flush = () => new Promise<void>(resolve => setImmediate(resolve))

function page(t: TestContext, url = 'https://shop.example/card.html') {
  const dom = new JSDOM(readFileSync('public/card.html', 'utf8'), { url })
  Object.assign(globalThis, { window: dom.window, document: dom.window.document })
  t.after(() => {
    dom.window.close()
    Reflect.deleteProperty(globalThis, 'window')
    Reflect.deleteProperty(globalThis, 'document')
  })
  const card = {
    serial: request.serial,
    title: 'Rewards',
    shop: 'Tea shop',
    outpoint: 'f'.repeat(64) + '.1',
    script: '',
    instructions: ''
  }
  const wallet: Session = { network: 'test', identity: 'wallet', cards: [card] }
  const state = { txid: request.tip, points: 12, goal: 10, shop: card.shop }
  const ui = {
    time: now,
    signs: 0,
    reads: 0,
    stops: 0,
    found: (_raw: string) => {},
    denied: () => {},
    sign: async () => 'confirmation',
    state,
    wallet,
    text: () => document.querySelector('#view')!.textContent!,
    qr: () => document.querySelector('canvas')?.dataset.value,
    click: async (label: string) => {
      const b = Array.from(document.querySelectorAll('button')).find(b => b.textContent === label)
      assert.ok(b, 'Missing ' + label + ' in ' + ui.text())
      b.click()
      await flush()
    }
  }
  mount(
    {
      connect: async () => wallet,
      inspect: async c => {
        ui.reads++
        assert.equal(c, card)
        return { ...state }
      },
      sign: async (_s, _c, _r, active) => {
        assert.ok(active())
        ui.signs++
        return ui.sign()
      },
      read: async () => ({ network: 'test', state }),
      qr: async (c, text) => {
        c.width = c.height = 640
        c.style.width = c.style.height = '640px'
        c.dataset.value = text
      },
      scan: (_v, found, failed) => {
        ui.found = found
        ui.denied = failed
        return () => {
          ui.stops++
        }
      }
    },
    () => ui.time
  )
  return ui
}

test('the receive QR keeps the full bitmap while the page controls its display size', async t => {
  const p = page(t)
  await p.click('Connect wallet')
  await p.click('Receive a new card')
  const canvas = document.querySelector<HTMLCanvasElement>('.receive-qr canvas')!
  assert.equal(p.qr(), p.wallet.identity)
  assert.equal(canvas.width, 640)
  assert.equal(canvas.height, 640)
  assert.equal(canvas.style.width, '')
  assert.equal(canvas.style.height, '')
  await p.click('Back to my cards')
  await p.click('Tea shopRewards')
  assert.equal(document.querySelector('.receive-qr'), null)
})

test('collecting points never asks for approval and hides redemption until the goal', async t => {
  const p = page(t)
  p.state.points = 9
  assert.equal(document.querySelector('textarea'), null)
  await p.click('Connect wallet')
  await p.click('Tea shopRewards')
  assert.match(p.text(), /1 point to go/)
  assert.doesNotMatch(p.text(), /Claim a reward/)
  assert.match(p.qr()!, /^mt-card:test:/)
  p.state.points = 12
  await p.click('Refresh points')
  await p.click('Claim a reward')
  assert.equal(p.qr(), undefined)
  p.found(link)
  await flush()
  assert.equal(p.stops, 1)
  assert.equal(p.signs, 0)
  assert.match(p.text(), /Use 10 points/)
})
test('deep link reviews the right card and cost before a single explicit signature, then waits for the cashier', async t => {
  const p = page(t, link)
  p.wallet.cards.unshift({ ...p.wallet.cards[0], serial: 'b'.repeat(32) })
  assert.equal(window.location.hash, '')
  assert.equal(document.querySelector('#view b'), null)
  assert.ok(p.text().includes(request.reward))
  assert.ok(p.text().includes(matchingCode(request)))
  assert.equal(p.reads, 0)
  await p.click('Connect wallet')
  assert.equal(p.signs, 0)
  assert.equal(p.reads, 1)
  assert.match(p.text(), /2 points left/)
  await p.click('Use 10 points')
  assert.equal(p.signs, 1)
  assert.equal(p.qr(), 'confirmation')
  assert.match(p.text(), /Wait for the cashier/)
  await p.click('Check updated points')
  assert.equal(p.qr(), 'confirmation')
  p.state.txid = '3'.repeat(64)
  p.state.points = 2
  await p.click('Check updated points')
  assert.equal(p.qr(), undefined)
  assert.match(p.text(), /2 \/ 10 points/)
  assert.equal(p.signs, 1)
})
test('a late approval cannot reopen a cancelled confirmation', async t => {
  const p = page(t, link)
  let resolve!: (raw: string) => void
  p.sign = () =>
    new Promise(done => {
      resolve = done
    })
  await p.click('Connect wallet')
  await p.click('Use 10 points')
  await p.click('Cancel')
  resolve('late proof')
  await flush()
  assert.equal(p.qr(), undefined)
  assert.match(p.text(), /My cards/)
})
test('a displayed confirmation disappears at the deadline', async t => {
  const p = page(t, link)
  await p.click('Connect wallet')
  await p.click('Use 10 points')
  assert.equal(p.qr(), 'confirmation')
  p.time = request.expires
  await new Promise(resolve => setTimeout(resolve, 560))
  assert.equal(p.qr(), undefined)
  assert.match(p.text(), /Time’s up/)
})
test('denied camera access leads to a paste fallback and rejects unrelated links', async t => {
  const p = page(t)
  await p.click('Scan a reward code')
  p.denied()
  assert.equal(p.stops, 1)
  const field = document.querySelector('textarea')!
  field.value = 'https://another.example/card.html#' + request.fragment
  await p.click('Review reward')
  assert.match(p.text(), /different site/)
  assert.equal(p.signs, 0)
  await p.click('Use a till link')
  document.querySelector('textarea')!.value = request.nonce
  await p.click('Review reward')
  assert.match(p.text(), /Older till/)
  assert.doesNotMatch(p.text(), /Time left/)
})
for (const kind of ['network', 'card', 'stamps', 'history'] as const) {
  test('no approval for mismatched ' + kind, async t => {
    const p = page(t, link)
    if (kind === 'network') p.wallet.network = 'main'
    if (kind === 'card') p.wallet.cards = []
    if (kind === 'stamps') p.state.points = 9
    if (kind === 'history') p.state.txid = '4'.repeat(64)
    await p.click('Connect wallet')
    assert.doesNotMatch(p.text(), /Use 10 points/)
    assert.match(p.text(), /Different wallet network|Card not found|more points|balance changed/)
    assert.equal(p.signs, 0)
    assert.equal(p.qr(), undefined)
  })
}

test('the local camera decoder reads a full till QR and releases the stream even on late permission', async t => {
  page(t)
  const { modules } = QRCode.create(link, { errorCorrectionLevel: 'Q' })
  const width = (modules.size + 8) * 5
  const data = new Uint8ClampedArray(width * width * 4).fill(255)
  for (let y = 0; y < width; y++)
    for (let x = 0; x < width; x++) {
      const row = Math.floor(y / 5) - 4,
        col = Math.floor(x / 5) - 4
      if (row >= 0 && col >= 0 && row < modules.size && col < modules.size && modules.data[row * modules.size + col]) {
        const start = (y * width + x) * 4
        data.fill(0, start, start + 3)
      }
    }
  const video = document.createElement('video')
  Object.defineProperties(video, {
    videoWidth: { value: width },
    videoHeight: { value: width },
    play: { value: async () => {} }
  })
  Object.defineProperty(window.HTMLCanvasElement.prototype, 'getContext', {
    value: () => ({ drawImage: () => {}, getImageData: () => ({ data, width, height: width }) })
  })
  let stops = 0,
    result = ''
  const mediaDevices = { getUserMedia: async () => ({ getTracks: () => [{ stop: () => stops++ }] }) }
  Object.defineProperty(window.navigator, 'mediaDevices', { value: mediaDevices })
  const start = () =>
    scanQR(
      video,
      raw => {
        result = raw
      },
      () => assert.fail('camera error')
    )
  start()
  await flush()
  assert.equal(result, link)
  assert.equal(stops, 1)
  result = ''
  start()()
  await flush()
  assert.equal(stops, 2)
  assert.equal(result, '')
})

test('profile approval works with zero points and never invites redemption', async t => {
  const profile = createClaim({ ...request, reward: 'Private profile', goal: 0 })
  const p = page(t, 'https://shop.example/card.html#' + profile.fragment)
  p.state.points = 0
  assert.match(p.text(), /No points spent/)
  await p.click('Connect wallet')
  assert.equal(p.signs, 0)
  assert.match(p.text(), /newsletter/)
  await p.click('Allow profile access')
  assert.equal(p.signs, 1)
  assert.equal(p.qr(), 'confirmation')
  assert.doesNotMatch(p.text(), /Check updated points/)
})
