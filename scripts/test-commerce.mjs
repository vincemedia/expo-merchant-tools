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
