import { randomBytes } from 'node:crypto'
import { writeFileSync } from 'node:fs'
import { isAbsolute } from 'node:path'

const profiles = {
  woo: ['read', 'create', 'cancel'],
  bookkeeper: ['read', 'events'],
  support: ['read'],
  manager: ['read', 'create', 'cancel', 'refund', 'events']
}
const [role, name, location, expires, origin, file, ...extra] = process.argv.slice(2)
if (
  !Object.hasOwn(profiles, role) ||
  ![name, location].every(x => x && /^[A-Za-z0-9-]{1,80}$/.test(x)) ||
  !/^\d{4}-\d{2}-\d{2}$/.test(expires) ||
  !(Date.parse(expires) > Date.now()) ||
  new Date(expires).toISOString().slice(0, 10) !== expires ||
  !origin ||
  extra.length
)
  throw Error('Use role name location YYYY-MM-DD shop-origin-or-dash [absolute-private-file]')
if (role === 'woo') {
  const url = new URL(origin)
  if (url.protocol !== 'https:' || url.origin !== origin)
    throw Error('Use the exact HTTPS WooCommerce origin without a trailing slash')
} else if (origin !== '-') throw Error('Use a dash for profiles without a webhook')
const permissions = profiles[role]
const until = new Date(expires).toISOString()
const target = role === 'woo' ? origin + '/wp-json/merchant-tools/v1/payment' : undefined
console.log('Review', name, '·', role, '· location', location, '·', permissions.join(', '), '· expires', until)
if (target) console.log('Accepted payments only →', target)
if (!file) console.log('No secrets generated. Repeat with an absolute private output filename to prepare credentials.')
else {
  if (!isAbsolute(file)) throw Error('Use an absolute private output path outside source control')
  const secret = () => randomBytes(32).toString('hex')
  const grant = { name, location, permissions, expires: until, token: secret() }
  const webhook = target
    ? { name, locations: [location], url: target, events: ['payment.accepted'], secret: secret() }
    : undefined
  writeFileSync(file, JSON.stringify({ grant, webhook, returnOrigin: target ? origin : undefined }, null, 2), {
    flag: 'wx',
    mode: 0o600
  })
  console.log('Private configuration written. Review and add to the shop secret manager. Nothing was activated.')
}
