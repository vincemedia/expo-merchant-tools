import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { JSDOM } from 'jsdom'
import manifest from '../public/manifest.json'
import vercel from '../vercel.json'

test('the holder only groups collectibles access and both hosts serve the same permission policy', () => {
  const grant = manifest.metanet.groupPermissions
  assert.deepEqual(manifest.babbage.groupPermissions, grant)
  assert.deepEqual(Object.keys(grant), ['basketAccess'])
  assert.deepEqual(
    grant.basketAccess.map(entry => entry.basket),
    ['collectibles']
  )
  const headers = (path: string) =>
    Object.fromEntries(vercel.headers.find(route => route.source === path)!.headers.map(h => [h.key, h.value]))
  const policy = headers('/manifest.json')
  assert.equal(policy['Access-Control-Allow-Origin'], '*')
  assert.equal(policy['Content-Type'], 'application/manifest+json')
  assert.equal(policy['Cache-Control'], 'no-store')
  assert.ok(headers('/card.html')['Content-Security-Policy'].includes("script-src 'self'"))
})

test('card help links to existing starter guides without navigating away from a wallet session', () => {
  const dom = new JSDOM(readFileSync('public/card.html', 'utf8'))
  try {
    const links = dom.window.document.querySelectorAll<HTMLAnchorElement>('footer a')
    const guides = new Set(['README.md', 'docs/merchant-guide.md', 'docs/wallet.md'])
    const prefix = 'https://github.com/vincemedia/expo-merchant-tools/blob/main/'
    for (const link of links) {
      assert.ok(link.href.startsWith(prefix), link.href)
      assert.equal(link.target, '_blank')
      assert.ok(link.relList.contains('noopener') && link.relList.contains('noreferrer'))
      const [path, anchor] = link.href.slice(prefix.length).split('#')
      assert.ok(['README.md', 'docs/merchant-guide.md', 'docs/wallet.md'].includes(path))
      const headings = readFileSync(path, 'utf8')
        .split('\n')
        .filter(line => /^#+ /.test(line))
      assert.ok(
        headings.some(
          line =>
            line
              .replace(/^#+ /, '')
              .toLowerCase()
              .replace(/[^a-z0-9 -]/g, '')
              .replaceAll(' ', '-') === anchor
        ),
        link.href
      )
      guides.delete(path)
    }
    assert.equal(guides.size, 0)
  } finally {
    dom.window.close()
  }
})
