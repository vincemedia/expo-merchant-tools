import { build } from 'esbuild'
import { mkdirSync, cpSync, writeFileSync } from 'node:fs'

export const out = 'dist/merchant-tools-docs/public'
export async function demos() {
  mkdirSync(out, { recursive: true })
  cpSync('assets/cafe', out + '/photos', { recursive: true })
  await build({
    entryPoints: [
      'site/till.tsx',
      'holder/dashboard.tsx',
      'holder/playground.tsx',
      'holder/commerce.css',
      'site/demo.css'
    ],
    bundle: true,
    platform: 'browser',
    outdir: out,
    entryNames: '[name]',
    loader: { '.ttf': 'dataurl' },
    minify: true,
    define: { __MT_DOCS__: 'true' },
    plugins: [
      {
        name: 'offline',
        setup(b) {
          b.onResolve({ filter: /^\.\/owner$/ }, () => ({ path: 'owner', namespace: 'offline' }))
          b.onLoad({ filter: /.*/, namespace: 'offline' }, () => ({
            contents: 'export function connectOwner(){throw Error("Demo only")}'
          }))
        }
      }
    ]
  })
  for (const [key, title] of Object.entries({
    checkout: 'Online checkout',
    till: 'Mobile till',
    dashboard: 'Dashboard',
    playground: 'Developer playground'
  })) {
    writeFileSync(
      out + '/' + key + '.html',
      `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} demo · Merchant Tools</title><link rel="stylesheet" href="/commerce.css"><link rel="stylesheet" href="/demo.css"><script defer src="/${key === 'checkout' ? 'till' : key}.js"></script></head><body>
 <nav class="demo-nav"><a href="/">← All guides</a><a href="/checkout.html">Shop</a><a href="/till.html">Till</a><a href="/dashboard.html">Dashboard</a><a href="/playground.html">Playground</a></nav>
 <main id="root" aria-label="${title}">Opening the demo…</main></body></html>`
    )
  }
}
