import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync, cpSync, rmSync, statSync } from 'node:fs'
import { dirname, join, normalize } from 'node:path'
import { JSDOM } from 'jsdom'
import { marked } from 'marked'
import GithubSlugger from 'github-slugger'
import { demos, out } from './demos.mjs'

const repo = 'https://github.com/vincemedia/expo-merchant-tools'
const live = 'https://merchant-tools-docs.vercel.app'
const revision = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
const groups = {
  'Get started': {
    index: 'Overview',
    'shop-setup': 'Open a test shop',
    'operator-guide': 'Choose your route',
    'payment-links': 'Payment links and QR',
    customisation: 'Make it your shop',
    capabilities: 'Is it a fit?',
    'shopify-benchmark': 'Compare with Shopify',
    'getting-started': 'Local quick start',
    architecture: 'How it works',
    'recovery-lab': 'Recover a payment',
    'first-payment': 'First testnet payment'
  },
  Integrate: {
    checkout: 'Connect your checkout',
    commerce: 'Hosted payments',
    woocommerce: 'WooCommerce',
    integrations: 'Existing register',
    proprietary: 'Custom adapters',
    accounting: 'Accounting',
    connectors: 'Journal API'
  },
  'Run a shop': {
    'build-your-own': 'Build your own till',
    'merchant-guide': 'Merchant handbook',
    wallet: 'Wallet and loyalty',
    trust: 'Payment policy'
  },
  Operate: {
    distribution: 'Install a preview',
    deployment: 'Deployment',
    verification: 'Testing',
    'release-criteria': 'Release criteria',
    'pilot-operations': 'Pilot checklist',
    'security-review': 'Security review',
    testing: 'QA record',
    disclaimer: 'Warranty and liability',
    readme: 'Repository guide'
  }
}
const pages = Object.assign({}, ...Object.values(groups))
const files = Object.fromEntries(
  Object.keys(pages).map(k => [
    k,
    { index: 'site/home.md', readme: 'README.md', disclaimer: 'DISCLAIMER.md', testing: 'TESTING.md' }[k] ||
      'docs/' + k + '.md'
  ])
)
const url = k => (k === 'index' ? '/' : k === 'checkout' ? '/storefront.html' : '/' + k + '.html')
const escape = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')
const write = (name, body) => writeFileSync(join(out, name), body)
rmSync(out, { recursive: true, force: true })
await demos()
write('build.json', JSON.stringify({ revision }))
for (const name of ['guides.css', 'search.js']) cpSync('site/' + name, out + '/' + name)
cpSync('public/icon.png', out + '/icon.png')
cpSync('docs/openapi.yaml', out + '/openapi.yaml')
const index = []
const nav = Object.entries(groups)
  .map(
    ([group, items]) =>
      `<h3>${group}</h3>` +
      Object.entries(items)
        .map(([key, title]) => `<a href="${url(key)}">${title}</a>`)
        .join('')
  )
  .join('')
function link(raw, file) {
  if (raw.startsWith(live + '/')) return raw.slice(live.length)
  if (/^(https?:|mailto:|#|\/)/.test(raw)) return raw
  const [relative, hash] = raw.split('#')
  const path = normalize(join(dirname(file), relative))
  const page = Object.keys(files).find(key => files[key] === path)
  const anchor = hash ? '#' + hash : ''
  if (page) return url(page) + anchor
  if (path === 'docs/openapi.yaml') return '/openapi.yaml'
  const meta = statSync(path)
  if (path.startsWith('docs/images/') || path === 'assets/merchant-tools.png') {
    const dest = '/media/' + path.split('/').pop()
    cpSync(path, out + dest)
    return dest
  }
  return repo + (meta.isDirectory() ? '/tree/' : '/blob/') + 'main/' + path + anchor
}
for (const [key, file] of Object.entries(files)) {
  const { window } = new JSDOM('<article>' + marked.parse(readFileSync(file, 'utf8')) + '</article>')
  const d = window.document,
    a = d.querySelector('article')
  a.querySelectorAll('script,iframe,object,embed,form,img[src^="https:"]').forEach(el => el.remove())
  for (const el of a.querySelectorAll('[href],[src]')) {
    const attr = el.hasAttribute('href') ? 'href' : 'src'
    el.setAttribute(attr, link(el.getAttribute(attr), file))
    if (el.tagName === 'IMG') el.loading = 'lazy'
  }
  for (const table of a.querySelectorAll('table')) {
    const wrap = d.createElement('div')
    wrap.className = 'table'
    wrap.tabIndex = 0
    table.replaceWith(wrap)
    wrap.append(table)
  }
  for (const el of a.querySelectorAll('code.language-mermaid')) {
    const list = d.createElement('ol')
    list.className = 'diagram'
    const labels = {}
    for (const line of el.textContent.trim().split('\n').slice(1)) {
      const parts = line.trim().match(/^(\w+)(?:\[([^\]]+)\])? -->\s*(?:\|([^|]+)\|)?\s*(\w+)(?:\[([^\]]+)\])?$/)
      if (!parts) throw Error(line)
      const [, from, left, via, to, right] = parts
      if (left) labels[from] = left
      if (right) labels[to] = right
      const row = d.createElement('li')
      for (const text of [labels[from], via ? '→ ' + via + ' →' : '→', labels[to]]) {
        const cell = d.createElement('span')
        cell.textContent = text
        row.append(cell)
      }
      list.append(row)
    }
    el.parentElement.replaceWith(list)
  }
  const slug = new GithubSlugger(),
    toc = []
  for (const h of a.querySelectorAll('h1,h2,h3,h4')) {
    h.id = slug.slug(h.textContent.trim())
    if (h.tagName === 'H2') toc.push(`<a href="#${h.id}">${escape(h.textContent)}</a>`)
    let body = ''
    for (let el = h.nextElementSibling; el && !/^H[1-4]$/.test(el.tagName); el = el.nextElementSibling)
      body += ' ' + el.textContent
    index.push({
      url: url(key) + '#' + h.id,
      page: pages[key],
      title: h.textContent,
      body: body.replace(/\s+/g, ' ').trim()
    })
  }
  const next = Object.keys(pages)[Object.keys(pages).indexOf(key) + 1]
  const title = escape(a.querySelector('h1').textContent)
  const sidebar = nav.replace('href="' + url(key) + '"', 'aria-current="page" href="' + url(key) + '"')
  write(
    key === 'index' ? 'index.html' : url(key).slice(1),
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="${escape(a.querySelector('p')?.textContent.slice(0, 160) || title)}"><title>${title} · Merchant Tools</title><link rel="icon" type="image/png" href="/icon.png" /><link rel="apple-touch-icon" href="/icon.png" /><link rel="stylesheet" href="/commerce.css"><link rel="stylesheet" href="/guides.css"><script defer src="/index-data.js"></script><script defer src="/search.js"></script></head><body>
 <a href="#content" class="skip">Skip to content</a><header><nav><a class="brand" href="/"><img src="/icon.png" alt="" width="34" height="34">Merchant Tools <small>Docs</small></a><label><input id="find" type="search" aria-label="Search guides" placeholder="Search guides  /" autocomplete="off"></label><a href="/playground.html">Playground</a><a href="${repo}">GitHub ↗</a></nav></header>
 <div class="shell"><aside><nav aria-label="Guides">${sidebar}<a href="/openapi.yaml">OpenAPI v1 ↓</a></nav></aside>
 <main id="content"><section id="matches" hidden><h2 role="status"></h2><div></div></section><div id="reading"><details class="mobile"><summary>Browse guides</summary><nav><a href="/playground.html">Playground</a><a href="/openapi.yaml">OpenAPI v1 ↓</a><a href="${repo}">GitHub ↗</a>${sidebar}</nav></details>
 <article class="${key}">${a.innerHTML}</article>
 <footer><a href="${repo}/blob/${revision}/${file}">Source · ${revision.slice(0, 8)} ↗</a>${next ? `<a href="${url(next)}">Next · ${pages[next]} →</a>` : ''}</footer></div></main>
 <nav class="toc" aria-label="On this page">${toc.length ? '<h3>On this page</h3>' + toc.join('') : ''}</nav></div></body></html>`
  )
  window.close()
}
write('index-data.js', 'window.guideIndex=' + JSON.stringify(index))
writeFileSync(
  dirname(out) + '/vercel.json',
  JSON.stringify({
    framework: null,
    outputDirectory: 'public',
    headers: [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value:
              "default-src 'self'; connect-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data:; object-src 'none'; form-action 'none'; frame-ancestors 'none'; base-uri 'none'"
          },
          { key: 'Referrer-Policy', value: 'no-referrer' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Cache-Control', value: 'public, max-age=0, must-revalidate' }
        ]
      }
    ]
  })
)
console.log('Built', Object.keys(pages).length, 'guides and', index.length, 'searchable sections.')
