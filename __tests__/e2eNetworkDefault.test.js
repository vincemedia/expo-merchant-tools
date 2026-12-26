/**
 * A fresh E2E install starts on testnet because index.js sets
 * globalThis.__BSV_E2E_CHAIN before the toolbox loads, and the toolbox
 * (0.26.0 and newer) reads it. Production never sets the global, so the
 * default stays main.
 */
const fs = require('fs')
const path = require('path')

describe('e2e network default', () => {
  const store = fs.readFileSync(
    path.join(__dirname, '../node_modules/@bsv/expo-wallet-toolbox/core/profiles/profileStore.ts'),
    'utf8'
  )
  const entry = fs.readFileSync(path.join(__dirname, '../index.js'), 'utf8')

  test('the toolbox default follows the e2e global and otherwise stays main', () => {
    expect(store).toMatch(/__BSV_E2E_CHAIN\?: string/)
    expect(store).toMatch(/__BSV_E2E_CHAIN === 'test' \? 'test' : DEFAULT_CHAIN/)
  })

  test('only the e2e entry sets the global', () => {
    expect(entry).toMatch(/EXPO_PUBLIC_E2E === '1'/)
    expect(entry).toMatch(/globalThis\.__BSV_E2E_CHAIN = 'test'/)
  })
})
