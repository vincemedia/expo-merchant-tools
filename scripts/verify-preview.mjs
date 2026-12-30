import { execFileSync } from 'node:child_process'
import { readFileSync, readdirSync, mkdtempSync, rmSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { tmpdir } from 'node:os'
import { resolve, join } from 'node:path'
import { createRequire } from 'node:module'
import assert from 'node:assert/strict'
const revision = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
const out = resolve(process.argv[2] || 'dist/preview-' + revision)
const sdk = 'merchant-tools-payments-' + JSON.parse(readFileSync('packages/payments/package.json')).version + '.tgz'
const bundle = [
  'BUILD.txt',
  'INSTALL.md',
  sdk,
  'merchant-tools-bsv.zip',
  'merchant-tools-linux-amd64.tar.gz',
  'merchant-tools-linux-arm64.tar.gz'
]
const read = name => readFileSync(join(out, name))
const sums = 'installer-SHA256SUMS'
assert.deepEqual(readdirSync(out).sort(), [...bundle, sums].sort())
assert(
  read('BUILD.txt')
    .toString()
    .includes('Revision ' + revision + '\n')
)
const hash = name => createHash('sha256').update(read(name)).digest('hex')
assert.deepEqual(read(sums).toString().trim().split('\n').sort(), bundle.map(n => hash(n) + '  ' + n).sort())
const work = mkdtempSync(join(tmpdir(), 'mt-verify-'))
const run = (bin, ...args) => execFileSync(bin, args, { cwd: out, encoding: 'utf8' })
try {
  run('unzip', '-tq', 'merchant-tools-bsv.zip')
  for (const name of ['COPYING', 'readme.txt']) {
    const file = 'merchant-tools-bsv/' + name
    assert.equal(
      run('unzip', '-p', 'merchant-tools-bsv.zip', file),
      readFileSync('integrations/woocommerce/' + file, 'utf8')
    )
  }
  const notices = ['LICENSE', 'NOTICE', 'PATENTS', 'DISCLAIMER.md']
  run('tar', '-xzf', sdk, '-C', work)
  for (const name of notices) assert.deepEqual(readFileSync(join(work, 'package', name)), readFileSync(name))
  const client = createRequire(import.meta.url)(join(work, 'package'))
  assert.equal(typeof client.createMerchant, 'function')
  for (const arch of ['amd64', 'arm64']) {
    const file = 'merchant-tools-linux-' + arch + '.tar.gz'
    const entries = run('tar', '-tzf', file).trim().split('\n')
    for (const path of entries)
      assert(
        (notices.includes(path) || /^(scripts\/|deploy\/|dist\/)/.test(path)) &&
          !/(^|\/)\.|\.key$|\.env|\.pem$/.test(path),
        path
      )
    for (const name of notices) assert.equal(run('tar', '-xOzf', file, name), readFileSync(name, 'utf8'))
    for (const name of [
      'scripts/install.cjs',
      'scripts/preflight.mjs',
      'scripts/connect.mjs',
      'dist/selfhost/server/schema.sql',
      'dist/receiver/pos',
      'dist/receiver/infra'
    ])
      assert(entries.includes(name), name)
    for (const bin of ['pos', 'infra']) {
      const buf = execFileSync('tar', ['-xOzf', file, 'dist/receiver/' + bin], {
        cwd: out,
        maxBuffer: 160 * 1024 * 1024
      })
      assert.equal(buf.toString('hex', 0, 4), '7f454c46')
      assert.equal(buf.readUInt16LE(18), arch === 'amd64' ? 62 : 183)
    }
  }
  console.log(
    'Verified revision, contents, checksums, SDK import, Woo ZIP and Linux executable architectures.',
    revision
  )
  console.log('SHA256', hash(sums), sums)
} finally {
  rmSync(work, { force: true, recursive: true })
}
