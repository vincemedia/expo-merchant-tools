import { execFileSync } from 'node:child_process'
import { writeFileSync, readFileSync, copyFileSync } from 'node:fs'
const root = 'dist/sdk'
const { name, version, license } = JSON.parse(readFileSync('packages/payments/package.json', 'utf8'))
execFileSync(
  'node_modules/.bin/tsc',
  [
    'packages/payments/index.ts',
    '--skipLibCheck',
    '--target',
    'ES2022',
    '--module',
    'Node16',
    '--types',
    'node',
    '--declaration',
    '--outDir',
    root,
    '--ignoreConfig'
  ],
  { stdio: 'inherit' }
)
const notices = ['LICENSE', 'NOTICE', 'PATENTS', 'DISCLAIMER.md']
for (const name of notices) copyFileSync(name, root + '/' + name)
writeFileSync(
  root + '/package.json',
  JSON.stringify({
    name,
    version,
    license,
    main: 'index.js',
    types: 'index.d.ts',
    files: ['index.d.ts', 'index.js', ...notices],
    engines: { node: '>=22' }
  })
)
execFileSync('npm', ['pack', './' + root, '--pack-destination', 'dist'], { stdio: 'inherit' })
