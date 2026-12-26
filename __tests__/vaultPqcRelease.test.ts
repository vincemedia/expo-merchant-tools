// The Post-quantum Vault's switch. Toolbox 2.0.0 locks money to a script that later versions cannot spend, so no
// build may turn the switch on until package.json asks for a newer toolbox.
import fs from 'fs'
import path from 'path'

const read = (rel: string) => fs.readFileSync(path.join(__dirname, '..', rel), 'utf8')
const FLAG = 'EXPO_PUBLIC_VAULT_PQC_ENABLED'
type Profile = { env?: Record<string, string> }
const profiles = Object.entries(JSON.parse(read('eas.json')).build as Record<string, Profile>)
const { parse } = require('../scripts/check-toolbox-version.cjs') as { parse: (v: string) => number[] | null }
const toolbox = JSON.parse(read('package.json')).dependencies['@bsv/expo-wallet-toolbox'] as string

const locksToOldScript = (version: string) => {
  const [major, minor, patch] = parse(version) ?? [0, 0, 0]
  return major < 2 || (major === 2 && minor === 0 && patch === 0)
}

test('the check knows which toolbox has the old script', () => {
  expect(locksToOldScript('2.0.0')).toBe(true)
  expect(locksToOldScript('1.0.0')).toBe(true)
  expect(locksToOldScript('file:../toolbox')).toBe(true)
  expect(locksToOldScript('2.0.1')).toBe(false)
  expect(locksToOldScript('2.1.0')).toBe(false)
  expect(locksToOldScript('3.0.0')).toBe(false)
})

test('no build profile or script turns the switch on while the toolbox locks to the old script', () => {
  if (!locksToOldScript(toolbox)) return
  expect(profiles.filter(([, p]) => p.env?.[FLAG] !== undefined).map(([name]) => name)).toEqual([])
  expect(read('scripts/e2e/env.sh')).not.toContain(FLAG)
  expect(read('package.json')).not.toContain(FLAG)
})

test('the app hands the switch to the toolbox, off unless it says true', () => {
  expect(read('app/_layout.tsx')).toContain(`vaultPqcEnabled: process.env.${FLAG} === 'true'`)
})

test('store builds offer it; the e2e build does not, because the toolbox refuses it there', () => {
  const on = profiles.filter(([, p]) => p.env?.[FLAG] === 'true').map(([name]) => name)
  expect(on).toContain('production')
  expect(on).not.toContain('e2e')
  expect(read('scripts/e2e/env.sh')).not.toContain(FLAG)
})

test('the templates patch that the toolbox needs is here while @bsv/templates is 2.4.0', () => {
  const installed = JSON.parse(read('node_modules/@bsv/templates/package.json')).version as string
  if (installed !== '2.4.0') return
  expect(fs.existsSync(path.join(__dirname, '../patches/@bsv+templates+2.4.0.patch'))).toBe(true)
  expect(fs.existsSync(path.join(__dirname, '../node_modules/@bsv/templates/dist/src/WotsPlusRfc8391.js'))).toBe(true)
})
