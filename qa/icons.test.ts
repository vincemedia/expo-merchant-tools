import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import manifest from '../public/manifest.json'
import vercel from '../vercel.json'

function checkPng(path: string, size: number, transparent: boolean) {
  const png = readFileSync(path)
  assert.equal(png.toString('ascii', 1, 4), 'PNG', path)
  assert.equal(png.readUInt32BE(16), size, path)
  assert.equal(png.readUInt32BE(20), size, path)
  // PNG IHDR colour types 2 (RGB) and 6 (RGBA).
  assert.equal(png[25], transparent ? 6 : 2, path)
}

test('the base icon and adaptive background are opaque and both Android overlays have alpha', () => {
  const app = require('../app.config.js')
  const layers = app.android.adaptiveIcon
  checkPng(app.icon, 1024, false)
  checkPng(layers.backgroundImage, 1024, false)
  checkPng(layers.foregroundImage, 1024, true)
  checkPng(layers.monochromeImage, 1024, true)
})

test('the README uses a separate masked icon for presentation', () => {
  const badge = 'docs/images/merchant-tools-badge.png'
  checkPng(badge, 512, true)
  assert.ok(readFileSync('README.md', 'utf8').includes('src="' + badge + '"'))
})

test('the wallet manifest and hosted pages point to the same web icon served as PNG', () => {
  const [icon] = manifest.icons
  checkPng('public' + icon.src, 192, false)
  assert.equal(icon.sizes, '192x192')
  const route = vercel.headers.find(entry => entry.source === icon.src)
  assert.equal(route?.headers.find(header => header.key === 'Content-Type')?.value, 'image/png')
  for (const page of ['pay', 'card', 'dashboard', 'playground']) {
    const html = readFileSync('public/' + page + '.html', 'utf8')
    assert.ok(html.includes('rel="icon" type="image/png" href="' + icon.src + '"'), page)
    assert.ok(html.includes('rel="apple-touch-icon" href="' + icon.src + '"'), page)
  }
})
