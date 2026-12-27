import { test } from 'node:test'
import assert from 'node:assert/strict'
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
