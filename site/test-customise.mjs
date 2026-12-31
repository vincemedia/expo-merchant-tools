import { JSDOM } from 'jsdom'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { setTimeout as wait } from 'node:timers/promises'
import { out } from './demos.mjs'
const draft = {
  version: 1,
  name: 'Harbour Flowers',
  currency: 'GBP',
  taxPercent: '10',
  included: false,
  footer: 'Thanks!',
  products: [{ name: 'Roses', category: 'Flowers', price: '12.50', stock: 9 }]
}
for (const mode of ['paste', 'device', 'manual']) {
  const offline = mode === 'manual'
  const { window: w } = new JSDOM(
    readFileSync(out + (offline ? '/../Merchant Tools.html' : '/customise.html'), 'utf8'),
    {
      url: offline ? 'file:///Merchant%20Tools.html' : 'https://demo.invalid/customise.html',
      runScripts: 'outside-only',
      pretendToBeVisual: true
    }
  )
  let requests = 0,
    sessionClosed = false,
    file,
    clipboard
  Object.assign(w, {
    TextEncoder,
    TextDecoder,
    Blob,
    scrollTo() {},
    fetch() {
      requests++
      throw Error('Network access')
    }
  })
  w.URL.createObjectURL = blob => {
    file = blob
    return 'blob:demo'
  }
  w.HTMLAnchorElement.prototype.click = () => {}
  Object.defineProperty(w.navigator, 'clipboard', {
    value: {
      writeText: async text => {
        clipboard = text
      }
    }
  })
  if (mode === 'device')
    w.LanguageModel = {
      availability: async () => 'available',
      create: async () => ({
        prompt: async () => JSON.stringify(draft),
        destroy() {
          sessionClosed = true
        }
      })
    }
  const d = w.document
  const button = label => [...d.querySelectorAll('button')].find(el => el.textContent.includes(label))
  async function click(label) {
    const el = button(label)
    assert(el && !el.disabled, label)
    el.click()
    await wait(30)
  }
  async function type(el, value) {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, value)
    el.dispatchEvent(new w.Event('input', { bubbles: true }))
    await wait(30)
  }
  const check = re => assert.match(d.body.textContent, re)
  const icon = 'data:image/png;base64,' + readFileSync('public/icon.png').toString('base64')
  if (offline) {
    assert.equal(d.querySelectorAll('script[src]').length, 0)
    for (const link of d.querySelectorAll('link[href]')) {
      assert.ok(['icon', 'apple-touch-icon'].includes(link.rel))
      assert.equal(link.href, icon)
    }
  }
  w.eval(offline ? d.querySelector('script').textContent : readFileSync(out + '/customise.js', 'utf8'))
  await wait(80)
  if (offline) assert.equal(d.querySelector('.brand img')?.src, icon)
  if (mode === 'manual') {
    await click('Florist')
    const field = d.querySelector('input')
    await type(field, 'My shop')
    check(/My shop/)
    await click('Undo')
    assert.equal(field.value, 'Wildflower')
    await click('Other starting points')
    const picker = d.querySelector('[type=file]')
    Object.defineProperty(picker, 'files', { value: [{ size: 256, text: async () => JSON.stringify(draft) }] })
    picker.dispatchEvent(new w.Event('change', { bubbles: true }))
    await wait(40)
    await click('Edit this shop')
  } else {
    await click('Describe my shop with AI')
    assert.equal(d.activeElement.id, 'ai-heading')
    await click('Use an example request')
    assert.match(d.querySelector('textarea').value, /Blooms/)
    await type(d.querySelector('textarea'), 'My flower shop')
    if (mode === 'device') {
      await click('Draft with on-device AI')
      assert(sessionClosed)
    } else {
      assert(!button('Draft with on-device AI'))
      await click('Copy AI request')
      assert.match(clipboard, /My flower shop/)
      const area = d.querySelectorAll('textarea')[1]
      await type(area, JSON.stringify({ ...draft, privateKey: 'untrusted' }))
      await click('Review reply')
      check(/extra fields/)
      assert(!button('Use this draft'))
      await type(area, JSON.stringify(draft))
      await click('Review reply')
    }
    check(/Review the suggestion/)
    await click('Use this draft')
  }
  await click('Ask AI to change it')
  await type(d.querySelectorAll('textarea')[1], JSON.stringify({ ...draft, taxPercent: '50' }))
  await click('Review reply')
  check(/changed currency or tax/)
  await type(
    d.querySelectorAll('textarea')[1],
    JSON.stringify({ ...draft, products: [{ ...draft.products[0], price: '99.99' }] })
  )
  await click('Review reply')
  check(/Roses price changed from 12.50 to 99.99 GBP/)
  await click('Use this draft')
  await click('Undo')
  await click('Try a sale')
  check(/13.75/)
  await click('+')
  check(/27.50/)
  await click('Finish practice sale')
  assert(button('Download my shop file').disabled)
  d.querySelector('[type=checkbox]').click()
  await wait(25)
  await click('Download my shop file')
  assert.deepEqual(JSON.parse(await file.text()), draft)
  await type(d.querySelector('textarea'), 'Show bigger prices')
  await click('Copy feature request')
  assert.match(clipboard, /Show bigger prices/)
  assert.doesNotMatch(clipboard, /Harbour Flowers|Roses/)
  assert.equal(requests, 0)
  w.close()
  console.log('Shop draft journey passed', mode)
}
