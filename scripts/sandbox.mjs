import { execFileSync, spawn } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { setTimeout as delay } from 'node:timers/promises'
const docker = (...args) => execFileSync('docker', args, { encoding: 'utf8' }).trim()
const password = randomBytes(24).toString('hex')
const id = docker(
  'run',
  '--rm',
  '-d',
  '-p',
  '127.0.0.1::5432',
  '-e',
  'POSTGRES_PASSWORD=' + password,
  'postgres:16-alpine'
)
let child
let stopped = false
function cleanup() {
  if (!stopped) {
    stopped = true
    child?.kill()
    docker('stop', '-t', '1', id)
  }
}
for (const sig of ['SIGINT', 'SIGTERM'])
  process.once(sig, () => {
    cleanup()
    process.exit(1)
  })
try {
  const port = docker('port', id, '5432/tcp').split(':').pop()
  const db = 'postgres://postgres:' + password + '@127.0.0.1:' + port + '/postgres'
  const env = { ...process.env, BSV_NETWORK: 'testnet', TEST_DATABASE_URL: db, DATABASE_URL: db }
  for (const name of [
    'MT_GRANTS',
    'MT_WEBHOOKS',
    'MT_JOB_SECRET',
    'MT_WORKERS',
    'RATE_URL',
    'SECOND_RATE_URL',
    'BSV_SECOND_BROADCASTER_URL',
    'BSV_VERIFICATION',
    'TILL_LOCATIONS',
    'POS_LOCATION_KEYS',
    'POS_API_TOKEN',
    'MERCHANT_ID',
    'WEBHOOK_URL',
    'WEBHOOK_SECRET'
  ])
    delete env[name]
  const run = (...args) => execFileSync('npm', ['run', ...args], { env, stdio: 'inherit' })
  for (let i = 0; ; i++) {
    try {
      docker('exec', id, 'pg_isready', '-h', '127.0.0.1', '-U', 'postgres')
      break
    } catch {
      if (i === 45) throw Error('Postgres unavailable')
      await delay(1000)
    }
  }
  console.log('Isolated testnet protocol lab. Wallet funding, rate, network and delivery responses are simulated.')
  run('db:migrate')
  if (process.argv.includes('--serve')) {
    child = spawn('node', ['--import', 'tsx', 'qa/simulator/commerce.ts', ...process.argv.slice(3)], {
      stdio: 'inherit',
      env: { ...env, MT_DISPOSABLE: '1' }
    })
    process.exitCode = await new Promise(resolve => child.once('exit', code => resolve(code ?? 1)))
  } else {
    const gateway = process.argv[2] || 'qa/simulator'
    run('test:recovery', '--', gateway, '--store', '--integrated')
    run('test:recovery', '--', gateway, '--store')
    run('test:app', '--', 'merchantLoyaltyLifecycle')
  }
} finally {
  cleanup()
}
