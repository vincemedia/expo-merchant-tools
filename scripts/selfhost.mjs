import { build } from 'esbuild'
import { cpSync, mkdirSync, copyFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
const dir = 'dist/selfhost'
mkdirSync(dir + '/server', { recursive: true })
copyFileSync('server/schema.sql', dir + '/server/schema.sql')
cpSync('public', dir + '/public', { recursive: true })
await build({
  entryPoints: ['server/start.ts', 'server/migrate.ts'],
  outdir: dir,
  platform: 'node',
  banner:
    process.env.MT_PREVIEW === '1'
      ? { js: "if (process.env.BSV_NETWORK !== 'testnet') throw Error('Preview requires testnet')" }
      : {},
  bundle: true,
  target: 'node22',
  outExtension: { '.js': '.cjs' }
})
if (!process.argv.includes('--build-only'))
  execFileSync('docker', ['compose', 'up', '-d', '--wait'], { stdio: 'inherit' })
