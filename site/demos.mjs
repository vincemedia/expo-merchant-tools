import { build } from 'esbuild'
import { readFileSync, mkdirSync, cpSync, writeFileSync } from 'node:fs'

export const out = 'dist/merchant-tools-docs/public'
export async function demos() {
  mkdirSync(out, { recursive: true })
  cpSync('assets/cafe', out + '/photos', { recursive: true })
  await build({
    entryPoints: [
      'site/till.tsx',
      'site/customise.tsx',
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
    customise: 'Shop builder',
    checkout: 'Online checkout',
    till: 'Mobile till',
    dashboard: 'Dashboard',
    playground: 'Developer playground'
  })) {
    writeFileSync(
      out + '/' + key + '.html',
      `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} demo · Merchant Tools</title><link rel="icon" type="image/png" href="/icon.png" /><link rel="apple-touch-icon" href="/icon.png" /><link rel="stylesheet" href="/commerce.css"><link rel="stylesheet" href="/demo.css"><script defer src="/${key === 'checkout' ? 'till' : key}.js"></script></head><body>
 <nav class="demo-nav"><a href="/">← All guides</a><a href="/customise.html">Build my shop</a><a href="/checkout.html">Shop</a><a href="/till.html">Till</a><a href="/dashboard.html">Dashboard</a><a href="/playground.html">Playground</a></nav>
 <main id="root" aria-label="${title}">Opening the demo…</main></body></html>`
    )
  }

  // The downloaded copy runs from disk, separate from the site's no-inline-script policy.
  const read = name => readFileSync(out + '/' + name, 'utf8')
  const offline = read('customise.html')
    .replace(/<nav[\s\S]*?<\/nav>/, '')
    .replace(
      /<link rel="stylesheet".*?<\/script>/,
      () =>
        `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; img-src data:; form-action 'none'; base-uri 'none'">` +
        '<style>' +
        read('commerce.css') +
        read('demo.css') +
        '</style>'
    )
    .replace(
      '</body>',
      () => '<script>' + read('customise.js').replace(/<\/script/gi, '<\\/script') + '</script></body>'
    )
  const icon = 'data:image/png;base64,' + readFileSync('public/icon.png').toString('base64')
  writeFileSync(out + '/../Merchant Tools.html', offline.replaceAll('/icon.png', icon))
}
