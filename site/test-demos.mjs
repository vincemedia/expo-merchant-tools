import { JSDOM } from 'jsdom'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { setTimeout as wait } from 'node:timers/promises'
import { out } from './demos.mjs'
for (const name of ['till', 'checkout', 'dashboard', 'playground']) {
  const { window: w } = new JSDOM(readFileSync(out + '/' + name + '.html', 'utf8'), {
    url: 'https://demo.invalid/' + name + '.html',
    runScripts: 'outside-only',
    pretendToBeVisual: true
  })
  let requests = 0
  Object.assign(w, {
    TextEncoder,
    TextDecoder,
    scrollTo() {},
    fetch() {
      requests++
      throw Error('Network access')
    }
  })
  const d = w.document
  const js = readFileSync(out + d.querySelector('script').getAttribute('src'), 'utf8')
  assert(!js.includes('/api/store'))
  w.eval(js)
  async function click(label) {
    const el = [...d.querySelectorAll('button')].find(e => e.textContent.includes(label))
    assert(el && !el.disabled, label)
    el.click()
    await wait(35)
  }
  await wait(100)
  const check = pattern => assert.match(d.body.textContent, pattern)
  if (name === 'dashboard') {
    check(/Practice café/)
    assert(!d.body.textContent.includes('Connect owner wallet'))
    await click('Review')
    await click('Approve')
    check(/approved/)
  } else if (name === 'playground') {
    await click('Lost reply')
    await click('Create checkout')
    await click('Simulate approval')
    await click('Recover receipt')
    await click('Replay event')
    check(/Orders released · 1/)
  } else {
    if (name === 'till') {
      await click('Cappuccino')
      await click('Cappuccino')
      await click('Flat white')
      check(/10.80/)
      await click('Checkout')
      await click('Split with')
      check(/8.00/)
      check(/0.89/)
    } else check(/10.80/)
    await click('Simulate approval')
    check(/Hold the order/)
    await click('Simulate verification')
    check(/Practice receipt/)
    await click('Start over')
  }
  assert.equal(requests, 0)
  w.close()
  console.log('Offline demo passed', name)
}
