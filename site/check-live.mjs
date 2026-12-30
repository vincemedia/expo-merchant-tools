import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
import { out } from './demos.mjs'
const origin = 'https://merchant-tools-docs.vercel.app/'
const hash = b => createHash('sha256').update(b).digest('hex')
const paths = readdirSync(out, { recursive: true, withFileTypes: true })
  .filter(x => x.isFile())
  .map(x => x.parentPath.slice(out.length + 1) + (x.parentPath === out ? '' : '/') + x.name)
assert.equal(
  JSON.parse(readFileSync(out + '/build.json')).revision,
  execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
)
async function check(path) {
  const r = await fetch(origin + (path === 'index.html' ? '' : path), {
    redirect: 'error',
    signal: AbortSignal.timeout(60000)
  })
  assert.equal(r.status, 200, path)
  const digest = hash(new Uint8Array(await r.arrayBuffer()))
  assert.equal(digest, hash(readFileSync(out + '/' + path)), path)
  console.log(path, digest)
}
for (let i = 0; i < paths.length; i += 5) await Promise.all(paths.slice(i, i + 5).map(check))
// Run only the locally built scripts after matching the deployed bytes.
await import('./test.mjs')
