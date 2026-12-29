import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { setTimeout as wait } from 'node:timers/promises'
import { buildSync } from 'esbuild'
import { JSDOM } from 'jsdom'
import { PrivateKey, ProtoWallet } from '@bsv/sdk'
import { encodePos, sign, randomId, type MerchantRequest } from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import { encodeSession, mintSession } from '@bsv/expo-wallet-toolbox/core/localpay/session'

const script = buildSync({ entryPoints: ['holder/pay.ts'], bundle: true, platform: 'browser', write: false })
  .outputFiles[0].text
for (const hosted of [false, true])
  test(
    (hosted ? 'Hosted' : 'Counter') +
      ' checkout accepts an unlisted wallet and hands off the original link before approval',
    async t => {
      const owner = new ProtoWallet(PrivateKey.fromRandom())
      const merchant = (await owner.getPublicKey({ identityKey: true })).publicKey
      const session = encodeSession(
        mintSession({
          identityKey: merchant,
          amount: 5000,
          network: 'test',
          derivationPrefix: btoa('abcdefghijklmnop'),
          derivationSuffix: btoa('qrstuvwxyz123456'),
          supportsAwdl: false
        })
      )
      const invoice = randomId()
      const expires = Date.now() + 100000
      const code = encodePos(
        await sign<MerchantRequest>(owner, {
          kind: 'payment',
          name: 'Test shop',
          session,
          invoice,
          expires,
          merchant,
          cashier: merchant,
          chain: 'test'
        })
      )
      const url = 'https://shop.invalid/pay.html#' + (hosted ? 'checkout.' : '') + 'a'.repeat(64)
      const { window: w } = new JSDOM(readFileSync('public/pay.html', 'utf8'), { url, runScripts: 'outside-only' })
      t.after(() => w.close())
      const requests: string[] = []
      let locked = true,
        clipboard = ''
      const d = w.document
      const button = (id: string) => d.getElementById(id) as HTMLButtonElement
      // WalletClient validates objects in the browser's own realm.
      const result = (v: unknown) => w.JSON.parse(JSON.stringify(v))
      Object.assign(w, {
        TextDecoder,
        TextEncoder,
        Request,
        Response,
        structuredClone,
        AbortSignal,
        CWI: {
          getVersion: async () => result({ version: 'unlisted-1.0' }),
          waitForAuthentication: async () => {
            if (locked) throw Error('locked')
            return result({ authenticated: true })
          },
          getNetwork: async () => result({ network: 'testnet' })
        },
        fetch: async (path: string) => {
          if (!path.startsWith('/')) throw Error('No external wallet service')
          requests.push(path)
          return Response.json({ code, invoice, amount: 200, currency: 'USD', expires })
        }
      })
      Object.assign(w.navigator, {
        clipboard: {
          writeText: async (value: string) => {
            clipboard = value
          }
        }
      })
      // No camera or canvas is needed to copy the link.
      w.HTMLCanvasElement.prototype.getContext = (() => null) as typeof w.HTMLCanvasElement.prototype.getContext
      w.eval(script)
      const proceed = button('proceed')
      for (let i = 0; i < 50 && proceed.hidden; i++) await wait(20)
      assert.equal(proceed.textContent, 'Connect wallet', d.getElementById('status')!.textContent!)
      assert.deepEqual(requests, [hosted ? '/api/v1/checkout' : '/api/v1/present'])
      proceed.click()
      for (let i = 0; i < 100 && proceed.disabled; i++) await wait(20)
      assert.equal(proceed.disabled, false)
      assert.equal(button('phone').hidden, false)
      button('copy-link').click()
      assert.equal(clipboard, url)
      button('other').click()
      locked = false
      proceed.click()
      for (let i = 0; i < 100 && proceed.disabled; i++) await wait(20)
      assert.equal(proceed.disabled, false)
      assert.match(proceed.textContent!, /^Approve 5000 sat/)
      assert.equal(requests.length, 1)
    }
  )
