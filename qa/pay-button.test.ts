import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { beginCheckout } from '../examples/storefront'

test('button serialises clicks, sends no amount and restricts navigation to the checkout host', async () => {
  let ctor: any,
    calls = 0,
    redirect = ''
  const button: any = {},
    msg: any = {}
  class Element {
    getAttribute() {
      return '/start'
    }
    attachShadow() {
      return { querySelector: (tag: string) => (tag === 'button' ? button : msg) }
    }
  }
  let url = 'https://wrong.invalid/pay.html'
  runInNewContext(readFileSync('public/pay-button.js', 'utf8'), {
    URL,
    AbortSignal,
    HTMLElement: Element,
    customElements: { get: () => null, define: (_: string, c: unknown) => (ctor = c) },
    document: { currentScript: { src: 'https://pay.invalid/pay-button.js' } },
    location: {
      origin: 'https://shop.invalid',
      href: 'https://shop.invalid/cart',
      assign: (s: string) => (redirect = s)
    },
    fetch: async (endpoint: URL, opts: RequestInit) => {
      calls++
      assert.equal(endpoint.href, 'https://shop.invalid/start')
      assert.equal(opts.body, '{}')
      return Response.json({ url })
    }
  })
  new ctor().connectedCallback()
  await Promise.all([button.onclick(), button.onclick()])
  assert.equal(calls, 1)
  assert.equal(redirect, '')
  assert.equal(button.disabled, false)
  url = 'https://pay.invalid/pay.html#' + 'b'.repeat(36) + '.' + 'e'.repeat(64)
  await button.onclick()
  assert.equal(redirect, url)
})
test('example blocks cross-origin attempts before reading the cart', async () => {
  const r = await beginCheckout(
    new Request('https://shop.invalid/start', {
      method: 'POST',
      headers: { origin: 'https://other.invalid', 'x-mt-checkout': '1' }
    }),
    'https://shop.invalid',
    async () => {
      throw Error()
    },
    async () => {}
  )
  assert.equal(r.status, 403)
})
