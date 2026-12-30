// Render only the shipped React components. The browser has no network or wallet.
import { build } from 'esbuild'
import { chromium } from 'playwright-core'
import { fileURLToPath } from 'node:url'
import { mkdirSync, readFileSync } from 'node:fs'

process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const dir = 'qa/results/launch/setup'
mkdirSync(dir, { recursive: true })
const bundle = await build({
  stdin: {
    resolveDir: process.cwd(),
    loader: 'jsx',
    contents: `
    import React from 'react'
    import {createRoot} from 'react-dom/client'
    import {LaunchGuide} from './holder/LaunchGuide'
    import {ShopSetup} from './holder/ShopSetup'
    const state = {currency:'EUR',connections:[],route:null}
    const api = {
      owner:'02'+'cafe'.repeat(16),network:'testnet',
      online:async()=>({state:'active',id:'03'+'babe'.repeat(16),gateway:'https://pay.example.org'}),
      async launch(cmd){
        if(cmd.action==='trial') state.trial={state:'submitted'}
        if(cmd.action==='status' && state.trial) state.trial={state:'accepted',sats:200000,invoice:'0'.repeat(32),txid:'0'.repeat(64)}
        if(cmd.action==='route'){
          state.route=cmd.route
        }
        if(cmd.action==='status' && state.route){
          state.connections=[{id:'sample',location:'front',route:state.route,used:Date.UTC(2026,5,11,12),expires:Date.UTC(2026,8,9,12)}]
        }
        return structuredClone(state)
      },
      async launchCheck(){
        const at=Date.UTC(2026,5,11,14)
        return {state,at,until:at+60000,network:'test',checkout:location.origin,
          wallet:{gateway:'https://pay.example.org',at,sats:200000,health:{backup:at-3600000,drill:at-3000000,expiry:Date.UTC(2027,5,10)}},
          issues:[],recovery:[]}
      }
    }
    const root=createRoot(document.querySelector('main'))
    function guide(){root.render(<LaunchGuide api={api} online go={()=>{}}/>)}
    root.render(<ShopSetup api={api} create={guide} busy={false} lock={()=>{}}/>)
  `
  },
  bundle: true,
  write: false,
  define: { 'process.env.NODE_ENV': '"production"' }
})
const browser = await chromium.launch()
try {
  const page = await browser.newPage({
    viewport: { width: 990, height: 1100 },
    deviceScaleFactor: 2,
    colorScheme: 'light',
    locale: 'en-GB',
    timezoneId: 'UTC',
    serviceWorkers: 'block'
  })
  await page.clock.setFixedTime(new Date('2026-06-11T14:00:00Z'))
  const url = 'https://shop.example.org/dashboard.html'
  await page.route('**/*', route =>
    route.request().url() === url
      ? route.fulfill({ contentType: 'text/html', body: '<!doctype html><main id="root"></main>' })
      : route.abort()
  )
  await page.goto(url)
  await page.addStyleTag({ content: readFileSync('public/commerce.css', 'utf8') })
  await page.addScriptTag({ content: bundle.outputFiles[0].text })
  const click = name => page.getByRole('button', { name, exact: true }).click()
  const shot = async (name, selector = '.launch > article:last-child') => {
    await page.mouse.move(0, 0)
    await page.evaluate(() => document.fonts.ready)
    const panel = page.locator(selector)
    await panel.screenshot({ path: dir + '/' + name + '.png', omitBackground: true })
    const { width, height } = await panel.boundingBox()
    console.log(name, width, height)
  }
  await page.getByLabel('Shop name').fill('Caffeine Corner')
  await click('EUR')
  await page.getByLabel('Default tax rate (%)').fill('9')
  await shot('business', '.welcome')
  await click('Review settings')
  await shot('review', '.welcome')
  await click('Create shop')
  const step = i =>
    page
      .locator('.launch nav button')
      .nth(i - 1)
      .click()
  await step(1)
  await shot('host')
  await step(2)
  await shot('wallet')
  await step(4)
  await click('Check cashier')
  await shot('request')
  await click('Create EUR 1.00 test request')
  await shot('pending')
  await click('Check receipt')
  await shot('receipt')
  await click('Choose how to sell')
  await shot('choices')
  await click('Existing register')
  await shot('approve')
  await click('Check connection')
  await shot('register')
  await click('Check recovery')
  await click('Verify wallet and recovery')
  await shot('recovery')
  await click('Review opening checks')
  await page.getByText('Test shop checks passed').waitFor()
  await shot('opening')
  await shot('guide', '.launch')
  await page.goto(url)
  await page.addStyleTag({ content: readFileSync('public/commerce.css', 'utf8') })
  await page.addScriptTag({ path: 'public/dashboard.js' })
  await shot('connect', '.welcome')
  await page.goto(url)
  const docs = 'dist/merchant-tools-docs/public/'
  await page.setContent(readFileSync(docs + 'index.html', 'utf8').replace(/<script[^>]*><\/script>/g, ''))
  await page.addStyleTag({
    content: readFileSync(docs + 'commerce.css', 'utf8') + readFileSync(docs + 'guides.css', 'utf8')
  })
  await page.addScriptTag({ path: docs + 'search.js' })
  await page.locator('#shop-host').fill('shop.example.org')
  await page.locator('#pay-host').fill('pay.example.org')
  await page.locator('#pay-host').blur()
  await shot('planner', '#hosting')
} finally {
  await browser.close()
}
