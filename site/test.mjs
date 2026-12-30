import { JSDOM } from 'jsdom'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { out } from './demos.mjs'
const read = name => readFileSync(out + '/' + name, 'utf8')
const anchors = new Map(),
  links = []
for (const name of readdirSync(out).filter(f => f.endsWith('.html'))) {
  const { window: w } = new JSDOM(read(name), { url: 'https://demo.invalid/' + name, runScripts: 'outside-only' })
  const d = w.document
  anchors.set('/' + name, new Set([...d.querySelectorAll('[id]')].map(e => e.id)))
  for (const el of d.querySelectorAll('a[href],link[href],img[src],script[src]')) {
    const u = new URL(el.href || el.src)
    if (u.hostname === 'demo.invalid') links.push([name, u])
  }
  if (name === 'index.html') {
    w.scrollTo = () => {}
    w.eval(read('index-data.js'))
    w.eval(read('search.js'))
    const field = d.querySelector('input')
    field.value = 'settlement'
    field.dispatchEvent(new w.Event('input'))
    assert(d.querySelector('#matches a[href*="settlement"]'))
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape' }))
    assert(d.querySelector('#matches').hidden)
    const shop = d.querySelector('#shop-host'),
      pay = d.querySelector('#pay-host')
    shop.value = pay.value = 'shop.example.org'
    shop.oninput()
    assert(!d.querySelector('#host-result a'))
    pay.value = 'pay.example.org'
    pay.oninput()
    assert.match(d.querySelector('#host-result code').textContent, /preflight.mjs .*shop.example.org pay.example.org/)
    d.querySelector('[data-route=ready]').click()
    assert.equal(d.querySelector('#host-result a').href, 'https://shop.example.org/dashboard.html#setup')
    for (const invalid of [
      'https://a.com@shop.example.org',
      'shop.example.org/path',
      'shop.example.org;whoami',
      'http://shop.example.org'
    ]) {
      shop.value = invalid
      shop.oninput()
      assert(!d.querySelector('#host-result a'))
    }
  }
  w.close()
}
let broken = 0
for (const [name, url] of links) {
  const path = url.pathname === '/' ? '/index.html' : url.pathname
  if (!existsSync(out + path) || (url.hash && !anchors.get(path)?.has(decodeURIComponent(url.hash.slice(1))))) {
    console.error(name, path, url.hash)
    broken++
  }
}
assert.equal(broken, 0)
console.log('Verified search, dismissal and', links.length, 'internal links and assets')
await import('./test-demos.mjs')
await import('./test-customise.mjs')
