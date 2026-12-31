import { parseEnv } from 'node:util'
import { tmpdir } from 'node:os'
import { mkdtempSync, rmSync, existsSync } from 'node:fs'
import { createServer } from 'node:http'
import { createHash, randomBytes } from 'node:crypto'
import { cpSync, writeFileSync, readFileSync, realpathSync, mkdirSync, copyFileSync, chmodSync } from 'node:fs'
import { resolve, relative } from 'node:path'
import { execFileSync } from 'node:child_process'
import QRCode from 'qrcode'
import { PrivateKey, ProtoWallet } from '@bsv/sdk'
import { randomId, sign, type Rpc } from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import { broadcasterUrl } from '../src/pos/broadcaster'
import { verifyActivity, verifyStatement } from '../src/pos/receiving'
import { ownerCode } from '../src/pos/ownerSetup'
import { z } from 'zod'
const preview = Number(process.env.MT_TESTNET_PREVIEW) === 1
const host = z
  .string()
  .toLowerCase()
  .max(200)
  .regex(/^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/)
const fields = z
  .object({
    store: host,
    gateway: host,
    shop: z
      .string()
      .trim()
      .regex(/^[\p{L}\p{N} ._-]{1,60}$/u),
    network: z.enum(['test', 'main'])
  })
  .strict()
  .refine(x => x.store !== x.gateway)
const [folder, keyPath, backupPath, option] = process.argv.slice(2)
const lab = folder === '--smoke'
const verify = folder === '--verify'
if (!folder || (!lab && !keyPath) || option)
  throw Error('Use npm run install:shop -- /new/directory /path/to/merchant.key')
const temp = lab ? mkdtempSync(resolve(tmpdir(), 'merchant-lab-')) : undefined
let dir = temp ? resolve(temp, 'shop') : verify ? realpathSync(keyPath) : resolve(folder)
if (!relative(process.cwd(), realpathSync(resolve(dir, '..')) + '/' + dir.split('/').pop()).startsWith('../'))
  throw Error('Choose a new private directory outside the repository.')
process.umask(0o077)
let created = false
let cashierIdentity = ''
const secret = () => randomBytes(32).toString('hex')
const key = lab
  ? PrivateKey.fromRandom().toHex()
  : readFileSync(realpathSync(verify ? resolve(dir, 'merchant.key') : keyPath), 'utf8').trim()
if (!/^[a-f0-9]{64}$/i.test(key)) throw Error('Expected a 32-byte hex merchant key file.')
const merchant = PrivateKey.fromHex(key)
if (!merchant.isValid() || merchant.isZero()) throw Error('Invalid merchant key')
const identity = merchant.toPublicKey().toString()
// Check the encrypted recovery copy before offering a live installation.
// age prompts on the controlling terminal. Never log the decrypted bytes.
let restored = false
if (backupPath && !verify && !lab) {
  try {
    const recovered = execFileSync('age', ['--decrypt', realpathSync(backupPath)], {
      stdio: ['inherit', 'pipe', 'inherit'],
      maxBuffer: 1024
    })
    restored = recovered.toString().trim().toLowerCase() === key.toLowerCase()
    recovered.fill(0)
  } catch {
    /* Fail closed without logging child process buffers. */
  }
  if (!restored) throw Error('Could not restore a matching receiving key from the encrypted backup.')
}
const write = (file: string, data: string | Buffer) => writeFileSync(resolve(dir, file), data, { flag: 'wx' })
function compose(...args: string[]) {
  const env = { ...process.env }
  for (const variable of [
    'CHECKOUT_CASHIER_KEY',
    'CHECKOUT_SECRET',
    'CHECKOUT_RETURN_ORIGINS',
    'POS_LOCATION_KEYS',
    'WEBHOOK_URL',
    'WEBHOOK_SECRET',
    'MT_BROADCASTER',
    'BSV_SECOND_BROADCASTER_URL',
    'BSV_VERIFICATION',
    'MT_GRANTS',
    'MT_WEBHOOKS',
    'TILL_LOCATIONS',
    'RATE_URL',
    'SECOND_RATE_URL',
    'HISTORICAL_RATE_URL',
    'COMPOSE_PROJECT_NAME',
    'COMPOSE_PROFILES',
    'STORE_DB_PASSWORD',
    'WALLET_DB_PASSWORD',
    'BSV_NETWORK',
    'CHAIN',
    'MERCHANT_ID',
    'STORE_HOST',
    'GATEWAY_HOST',
    'SHOP'
  ])
    delete env[variable]
  return execFileSync('docker', ['compose', '--env-file', '.env', '-f', 'compose.yaml', ...args], {
    env,
    cwd: dir,
    stdio: ['ignore', 'pipe', 'inherit'],
    timeout: 240000
  })
    .toString()
    .trim()
}
async function install(data: unknown) {
  const { store, gateway, network, shop } = fields.parse(data)
  if (preview && network !== 'test') throw Error('Preview requires testnet')
  if (network === 'main' && !restored) throw Error('Verify a receiving key backup before live installation.')
  mkdirSync(dir, { mode: 0o700 })
  created = true
  mkdirSync(dir + '/health')
  const cashier = PrivateKey.fromRandom()
  cashierIdentity = cashier.toPublicKey().toString()
  const db = secret(),
    storage = secret()
  write(
    '.env',
    [
      'COMPOSE_PROJECT_NAME=merchant-' + secret().slice(0, 12),
      'STORE_DB_PASSWORD=' + db,
      'WALLET_DB_PASSWORD=' + storage,
      'BSV_NETWORK=' + network + 'net',
      'CHAIN=' + network,
      'MT_BROADCASTER=' + broadcasterUrl(network),
      'BSV_SECOND_BROADCASTER_URL=',
      'BSV_VERIFICATION=network',
      'MERCHANT_ID=' + identity,
      'CHECKOUT_CASHIER_KEY=' + cashier.toHex(),
      'CHECKOUT_SECRET=' + secret(),
      'STORE_HOST=' + store,
      'GATEWAY_HOST=' + gateway,
      'SHOP=' + shop
    ].join('\n') + '\n'
  )
  write('merchant.key', key)
  write(
    'infra-config.yaml',
    JSON.stringify({
      server_private_key: PrivateKey.fromRandom().toHex(),
      bsv_network: network,
      db: {
        engine: 'postgres',
        postgresql: {
          host: 'wallet-db',
          port: '5432',
          user: 'postgres',
          password: storage,
          db_name: 'merchant',
          ssl_mode: 'disable'
        }
      },
      monitor: { enabled: true }
    })
  )
  execFileSync(
    'openssl',
    [
      'req',
      '-x509',
      '-newkey',
      'rsa:3072',
      '-nodes',
      '-days',
      '365',
      '-subj',
      '/CN=secure-storage',
      '-addext',
      'subjectAltName=DNS:secure-storage',
      '-keyout',
      'storage.key',
      '-out',
      'storage.crt'
    ],
    { cwd: dir, stdio: 'ignore' }
  )
  for (const file of ['Storagefile', 'Caddyfile', 'compose.yaml']) copyFileSync('deploy/' + file, dir + '/' + file)
  cpSync('dist/receiver', dir + '/bin', { recursive: true })
  cpSync('dist/selfhost', dir + '/app', { recursive: true })
  // Only the compiled store artifacts must be readable by the node container user.
  execFileSync('chmod', ['-R', 'a+rX', dir + '/app'])
  chmodSync(dir + '/merchant.key', 0o400)
  compose(...(lab ? [] : ['--profile', 'public']), 'up', '-d', '--wait', '--wait-timeout', '170')
  return checkDeployment()
}
async function checkDeployment() {
  const env = parseEnv(readFileSync(resolve(dir, '.env'), 'utf8'))
  const { store, gateway, network } = fields.parse({
    store: env.STORE_HOST,
    gateway: env.GATEWAY_HOST,
    network: env.CHAIN,
    shop: env.SHOP
  })
  if (preview && network !== 'test') throw Error('Preview requires testnet')
  if (env.MERCHANT_ID !== identity || env.BSV_NETWORK !== network + 'net')
    throw Error('Deployment configuration mismatch')
  const base = broadcasterUrl(network, env.MT_BROADCASTER)
  for (const service of ['storage', 'store']) {
    const actual = compose('exec', '-T', service, 'node', '-p', 'process.env.BSV_BROADCASTER_URL')
    if (actual !== base) throw Error('Broadcaster mismatch')
    if (!lab)
      compose(
        'exec',
        '-T',
        service,
        'node',
        '-e',
        `fetch(process.env.BSV_BROADCASTER_URL+'/health',{redirect:'error',signal:AbortSignal.timeout(8000)}).then(async r=>{if(!r.ok||!(await r.json()).healthy)process.exit(1)})`
      )
  }
  console.log('Receiver and store use ' + base)
  async function query(method: string, signer: PrivateKey, nonce: string) {
    const rpc = await sign(new ProtoWallet(signer), {
      version: 1,
      method,
      time: Date.now(),
      nonce,
      body: {}
    } as Rpc)
    const raw = compose(
      'exec',
      '-T',
      'store',
      'node',
      '-e',
      `fetch('http://gateway:8787/rpc',{method:'POST',headers:{'Content-Type':'application/json'},body:process.argv[1]}).then(r=>r.text()).then(console.log)`,
      JSON.stringify(rpc)
    )
    return JSON.parse(raw)
  }
  const info = (await query('info', PrivateKey.fromRandom(), randomId())).result
  const nonce = randomId()
  const balance = await verifyStatement(
    (await query('mt.statement', merchant, nonce)).result,
    identity,
    'https://' + gateway,
    network,
    nonce
  )
  const activityNonce = randomId()
  const activity = await verifyActivity(
    (await query('mt.activity', merchant, activityNonce)).result,
    identity,
    'https://' + gateway,
    network,
    activityNonce,
    0
  )
  if (lab && (activity.total !== 0 || !(await query('mt.activity', PrivateKey.fromRandom(), randomId())).error))
    throw Error('Owner activity checks failed')
  if (lab && (balance.sats !== 0 || !(await query('mt.statement', PrivateKey.fromRandom(), randomId())).error))
    throw Error('Owner statement checks failed')
  if (lab && existsSync(dir + '/health/status.json') && (!balance.health.drill || !balance.health.backup))
    throw Error('Missing backup evidence')
  if (verify) console.log('Gateway spendable balance · ' + balance.sats + ' sat · ' + identity)
  if (info?.merchant !== identity || info.chain !== network) throw Error('Gateway identity or network mismatch')
  if (!lab) {
    for (let attempt = 0; ; attempt++) {
      try {
        const probe = await fetch('https://' + store + '/api/store', {
          method: 'HEAD',
          redirect: 'error',
          signal: AbortSignal.timeout(10000)
        })
        const result = await fetch('https://' + gateway + '/rpc', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(
            await sign(new ProtoWallet(PrivateKey.fromRandom()), {
              version: 1,
              method: 'info',
              time: Date.now(),
              nonce: randomId(),
              body: {}
            } as Rpc)
          ),
          redirect: 'error',
          signal: AbortSignal.timeout(10000)
        })
        const published = (await result.json()).result
        if (
          !probe.ok ||
          !result.ok ||
          probe.headers.get('x-store-network') !== network + 'net' ||
          published?.merchant !== identity ||
          published.chain !== network
        )
          throw Error('Public checks failed')
        break
      } catch (error) {
        if (attempt >= 11) throw error
        await new Promise(resolve => setTimeout(resolve, 5000))
      }
    }
  }
  const png = await QRCode.toBuffer(
    ownerCode({ api: 'https://' + store, gateway: 'https://' + gateway, network, owner: identity }),
    { width: 840, margin: 4 }
  )
  if (!existsSync(resolve(dir, 'owner-setup.png'))) write('owner-setup.png', png)
  else if (!readFileSync(resolve(dir, 'owner-setup.png')).equals(png)) throw Error('Saved owner setup differs.')
  return png
}
async function wizard() {
  if (verify) {
    await checkDeployment()
    console.log('Verified the store and gateway. The owner setup code is in owner-setup.png.')
    return
  }
  if (lab) {
    try {
      await install({ store: 'shop.example', gateway: 'gateway.example', network: 'test', shop: 'Smoke test' })
      if (process.env.MT_RESTORE_DRILL && temp) {
        const id = temp + '/backup.id',
          restoredDir = temp + '/restored'
        execFileSync('age-keygen', ['-o', id], { stdio: 'ignore' })
        const recipient = execFileSync('age-keygen', ['-y', id], { encoding: 'utf8' }).trim()
        for (const service of ['db', 'wallet-db'])
          compose(
            'exec',
            '-T',
            service,
            'psql',
            '-U',
            'postgres',
            'merchant',
            '-c',
            'create table drill(id int); insert into drill values(1)'
          )
        compose(
          'exec',
          '-T',
          'db',
          'psql',
          '-v',
          'ON_ERROR_STOP=1',
          '-U',
          'postgres',
          'merchant',
          '-c',
          `
          INSERT INTO stores(owner,data) VALUES ('drill','{}');
          INSERT INTO mt_launch(owner,network,review_scope,review_ref) VALUES ('drill','test','old','old');
          INSERT INTO mt_pairings(id,owner,network,route,location,digest,expires,created)
            VALUES(gen_random_uuid(),'drill','test','register','front','drill',9999999999999,1);`
        )
        const snapshot = execFileSync('bash', ['scripts/shop.sh', 'backup', dir, recipient, temp], {
          encoding: 'utf8',
          stdio: ['ignore', 'pipe', 'inherit']
        }).match(/^Snapshot (.+)$/m)![1]
        const digest = createHash('sha256').update(readFileSync(snapshot)).digest('hex')
        const source = dir
        try {
          execFileSync('bash', ['scripts/shop.sh', 'restore', restoredDir, snapshot, id, digest], { stdio: 'inherit' })
          execFileSync('bash', ['scripts/shop.sh', 'record-drill', dir, restoredDir + '/restore-report.json'], {
            stdio: 'inherit'
          })
          await checkDeployment()
          compose('stop')
          dir = restoredDir
          if (readFileSync(dir + '/merchant.key', 'utf8') !== key) throw Error('Wrong restored identity')
          compose('up', '-d', '--wait', '--wait-timeout', '170')
          for (const service of ['db', 'wallet-db'])
            if (
              compose('exec', '-T', service, 'psql', '-U', 'postgres', 'merchant', '-Atc', 'select id from drill') !==
              '1'
            )
              throw Error('Missing restored row')
          await checkDeployment()
          if (
            compose(
              'exec',
              '-T',
              'db',
              'psql',
              '-U',
              'postgres',
              'merchant',
              '-Atc',
              `SELECT revoked IS NOT NULL AND review_scope IS NULL AND review_ref IS NULL FROM mt_pairings JOIN mt_launch USING(owner,network) WHERE owner='drill'`
            ) !== 't'
          )
            throw Error('Restored access was not disabled')
          console.log('Restored wallet, shop and gateway restarted and verified.')
        } finally {
          dir = source
          if (
            existsSync(restoredDir + '/compose.yaml') &&
            parseEnv(readFileSync(restoredDir + '/.env', 'utf8')).COMPOSE_PROJECT_NAME !==
              parseEnv(readFileSync(dir + '/.env', 'utf8')).COMPOSE_PROJECT_NAME
          ) {
            dir = restoredDir
            try {
              compose('down', '-v')
            } finally {
              dir = source
            }
          }
        }
      }
      console.log('Private test stack passed storage, gateway identity, network, store and QR checks.')
    } finally {
      if (created && existsSync(resolve(dir, 'compose.yaml'))) compose('down', '-v')
      if (temp) rmSync(temp, { recursive: true, force: true })
    }
    return
  }
  const token = secret()
  const icon = 'data:image/png;base64,' + readFileSync('dist/selfhost/public/icon.png').toString('base64')
  let started = false
  let output: Buffer | undefined
  const server = createServer(async (req, res) => {
    const address = server.address()
    if (!address || typeof address === 'string') return res.end()
    const preview = Number(process.env.MT_TESTNET_PREVIEW) === 1
    const host = '127.0.0.1:' + address.port
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'none'; img-src data:; style-src 'unsafe-inline'; frame-ancestors 'none'; form-action 'self'; base-uri 'none'"
    )
    res.setHeader('Referrer-Policy', 'no-referrer')
    if (req.headers.host !== host || req.url !== '/' + token) {
      res.statusCode = 404
      return res.end()
    }
    res.setHeader('Content-Type', 'text/html;charset=utf-8')
    if (output) {
      res.setHeader('Content-Type', 'image/png')
      res.setHeader('Content-Disposition', 'attachment; filename="owner-setup.png"')
      return res.end(output)
    }
    if (started) return res.end('Check the installer terminal and project directory.')
    if (req.method === 'GET')
      return res.end(
        readFileSync('deploy/wizard.html', 'utf8')
          .replaceAll('APP_ICON', icon)
          .replace('OWNER_ID', identity)
          .replace('BACKUP_GATE', !preview && restored ? '' : 'disabled')
          .replace(
            'BACKUP_STATUS',
            preview
              ? 'Testnet preview. Mainnet is disabled.'
              : restored
                ? 'Receiving key restored and matched.'
                : 'Mainnet locked. Supply a matching encrypted key backup as the third installer argument to unlock.'
          )
      )
    if (
      req.method !== 'POST' ||
      req.headers.origin !== 'http://' + host ||
      Number(req.headers['content-length'] ?? Infinity) > 2048
    ) {
      res.statusCode = 403
      return res.end()
    }
    let input = ''
    for await (const part of req) input += part
    const form = fields.safeParse(Object.fromEntries(new URLSearchParams(input)))
    if (form.success && preview && form.data.network !== 'test') return res.end('Preview requires testnet')
    if (form.success && form.data.network === 'main' && !restored)
      return res.end('Mainnet requires a verified encrypted key backup.')
    if (!form.success) return res.end('Check the shop name and two different public hostnames. Go back to edit.')
    if (started) return res.end()
    started = true
    try {
      output = await install(form.data)
      res.end(
        `<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer">
        <link rel="icon" type="image/png" href="${icon}">
        <main style="max-width:34rem;margin:6vh auto;padding:1rem;font:18px/1.5 system-ui;overflow-wrap:anywhere">
        <strong>Merchant Tools · ${form.data.network === 'test' ? 'Testnet' : 'Mainnet · real money'}</strong>
        <h1>Shop services connected</h1>
        <p>Keep this page open. Compare both public identities before approving access.</p>
        <p>Owner · ${form.data.gateway}<br><code>${identity}</code></p>
        <p>Online cashier<br><code>${cashierIdentity}</code></p>
        <p><a target="_blank" rel="noreferrer" href="https://${form.data.store}/dashboard.html#setup">Continue setup at ${form.data.store}</a> with the owner wallet.</p>
        <p>For a mobile till, <a href="/${token}">download the owner setup QR</a> and check the addresses in the app. Stop this wizard when you finish.</p></main>`
      )
      console.log('Verified. Download the owner QR, then stop the wizard with Ctrl+C.')
    } catch {
      console.error(
        'Install incomplete. Inspect docker compose ps in the new directory. Check DNS and certificates, then run npm run check:shop -- /deployment/directory.'
      )
      res.end('Setup incomplete. Check the operator terminal. No owner QR was issued.')
    }
  })
  server.listen(0, '127.0.0.1', () => {
    const addr = server.address()
    if (addr && typeof addr !== 'string')
      console.log('Open on the operator computer http://127.0.0.1:' + addr.port + '/' + token)
  })
}
wizard().catch(error => {
  if (lab) console.error(error.message)
  console.error('Stack checks failed.')
  process.exitCode = 1
})
