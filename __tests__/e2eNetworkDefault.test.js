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

  test('the till uses explicit network configuration and rejects mismatched wallets', () => {
    expect(entry).not.toContain('__BSV_E2E_CHAIN')
    const config = fs.readFileSync(path.join(__dirname, '../app.config.js'), 'utf8')
    expect(config).toContain("process.env.BSV_NETWORK || 'testnet'")
    expect(fs.readFileSync(path.join(__dirname, '../src/pos/transport.ts'), 'utf8')).toContain(
      "check(network === chain, 'Wallet network mismatch')"
    )
  })
})
