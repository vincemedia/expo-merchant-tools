import { execFileSync } from 'node:child_process'
import { statfsSync } from 'node:fs'
import { lookup } from 'node:dns/promises'
import { resolve } from 'node:path'
import { connect } from 'node:tls'

const [directory, shop, gateway, ...extra] = process.argv.slice(2)
if (
  !directory ||
  !shop ||
  !gateway ||
  extra.length ||
  shop.toLowerCase() === gateway.toLowerCase() ||
  ![shop, gateway].every(h => /^(?:[a-z0-9][a-z0-9-]*\.)+[a-z]{2,}$/i.test(h) && h.length <= 200)
)
  throw Error('Supply a deployment parent directory and two different public hostnames.')
let failed = false
async function check(label, test) {
  try {
    console.log('OK', label, await test())
  } catch {
    failed = true
    console.error('CHECK', label)
  }
}
await check('Node 22.13 or later in the 22.x series', () => {
  const [major, minor] = process.versions.node.split('.').map(Number)
  if (major !== 22 || minor < 13) throw Error()
  return process.version
})
const run = (bin, ...args) =>
  execFileSync(bin, args, { encoding: 'utf8', timeout: 15000, stdio: ['ignore', 'pipe', 'pipe'] }).trim()
await check('Docker Linux engine', () => {
  const platform = run('docker', 'version', '--format', '{{.Server.Os}}/{{.Server.Arch}}')
  if (!/^linux\/(arm64|amd64)$/.test(platform)) throw Error()
  return platform
})
await check('Compose v2 or newer', () => {
  const v = run('docker', 'compose', 'version', '--short')
  if (!(parseInt(v.replace(/^v/, '')) >= 2)) throw Error()
  return v
})
for (const bin of ['age', 'age-keygen', 'bash', 'tar']) await check(bin, () => run(bin, '--version').split('\n')[0])
await check('OpenSSL', () => run('openssl', 'version'))
await check('Available space for data and backup', () => {
  const s = statfsSync(resolve(directory))
  if (!s.bavail) throw Error()
  return ((s.bavail * s.bsize) / 2 ** 30).toFixed(1) + ' GiB · compare with expected growth'
})
for (const host of [shop, gateway]) {
  await check('DNS ' + host, async () => (await lookup(host, { all: true })).map(x => x.address).join(', '))
  if (process.env.MT_VERIFY_TLS === '1')
    await check(
      'TLS ' + host,
      () =>
        new Promise((yes, no) => {
          const s = connect({ host, port: 443, servername: host, rejectUnauthorized: true }, () => {
            yes('expires ' + s.getPeerCertificate().valid_to)
            s.end()
          })
          s.setTimeout(8000, () => s.destroy(Error('timeout')))
          s.on('error', no)
        })
    )
}
if (failed) process.exitCode = 1
