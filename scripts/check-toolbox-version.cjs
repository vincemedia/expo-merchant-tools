#!/usr/bin/env node
// The app needs @bsv/expo-wallet-toolbox 2.1.2 or newer: the Vault hardening (0.25.0), the changes the app
// used to patch in (0.26.0, 0.29.0, 0.30.0 and 2.0.0), paymail send with the resolver capability map (0.27.0), the
// paymail sender label on incoming payments (0.28.0), German and Icelandic (0.29.0), no wallet build during
// Delete Wallet (1.0.0), the backup log's own encryption key from the seed (2.0.0), and the Post-quantum Vault's
// canonical script with the enroll wizard's termsAccepted (2.1.0). 2.1.2 goes with this app's copy of
// react-native-yubikey: both pass the slot as a plain number, and an older toolbox sends null.
//
//   node scripts/check-toolbox-version.cjs installed   fails unless node_modules holds 2.1.2 or newer
//   node scripts/check-toolbox-version.cjs declared    fails unless package.json asks for 2.1.2 or newer
//
// `declared` guards the release scripts: a store build runs `npm ci` from package.json, so it gets what is
// declared there.
const fs = require('fs')
const path = require('path')

const MIN = [2, 1, 2]
const NAME = '@bsv/expo-wallet-toolbox'

/** "0.25.0", "^0.25.1", "~0.26.0", "0.25.0-beta.1" -> [0, 25, 0]; anything else (file:, tarball, tag) -> null */
function parse(spec) {
  const m = /^[\^~=v\s]*(\d+)\.(\d+)\.(\d+)(?:[-+].*)?$/.exec(String(spec).trim())
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null
}

function atLeast(spec, min = MIN) {
  const v = parse(spec)
  if (!v) return false
  for (let i = 0; i < 3; i++) {
    if (v[i] !== min[i]) return v[i] > min[i]
  }
  return true
}

function run(mode, root) {
  if (mode === 'installed') {
    const version = JSON.parse(fs.readFileSync(path.join(root, 'node_modules', NAME, 'package.json'), 'utf8')).version
    if (atLeast(version)) return { ok: true, message: `toolbox ${version} is installed` }
    return {
      ok: false,
      message: `toolbox ${version} is installed, this branch needs ${MIN.join('.')} or newer. Run: npm ci`
    }
  }
  if (mode === 'declared') {
    const spec = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).dependencies[NAME]
    if (atLeast(spec)) return { ok: true, message: `package.json asks for ${spec}` }
    return {
      ok: false,
      message: `package.json asks for ${NAME} ${spec}. A release build installs from package.json, so it would not get ${MIN.join('.')}. Update package.json first (see docs/vault-toolbox.md).`
    }
  }
  return { ok: false, message: 'usage: check-toolbox-version.cjs installed|declared' }
}

module.exports = { parse, atLeast, run }

if (require.main === module) {
  const result = run(process.argv[2], path.join(__dirname, '..'))
  console.log(result.message)
  process.exit(result.ok ? 0 : 1)
}
