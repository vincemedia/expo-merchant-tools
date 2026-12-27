import { execFileSync } from 'node:child_process'
import { mkdirSync, rmSync } from 'node:fs'
import { resolve } from 'node:path'
const folder = resolve('integrations/woocommerce'),
  file = resolve('dist/merchant-tools-bsv.zip')
mkdirSync('dist', { recursive: true })
rmSync(file, { force: true })
execFileSync(
  'docker',
  [
    'run',
    '--rm',
    '-v',
    folder + ':/plugin:ro',
    'php:8.3-cli-alpine',
    'sh',
    '-ec',
    'for f in $(find /plugin -name "*.php"); do php -l "$f"; done; php -d zend.assertions=1 -d assert.exception=1 /plugin/test.php'
  ],
  { stdio: 'inherit' }
)
execFileSync('zip', ['-qr', file, 'merchant-tools-bsv', '-x', '*/.DS_Store'], { cwd: folder })
console.log(file)
