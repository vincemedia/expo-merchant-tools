const fs = require('fs')
const path = require('path')

const entry = fs.readFileSync(path.join(__dirname, '../index.js'), 'utf8')

test('the native build defaults to testnet and rejects unknown networks', () => {
  expect(entry).not.toContain('__BSV_E2E_CHAIN')
  const previous = process.env.BSV_NETWORK
  try {
    delete process.env.BSV_NETWORK
    jest.isolateModules(() => expect(require('../app.config.js').extra.network).toBe('testnet'))
    process.env.BSV_NETWORK = 'mainnet'
    jest.isolateModules(() => expect(require('../app.config.js').extra.network).toBe('mainnet'))
    process.env.BSV_NETWORK = 'unsupported'
    jest.isolateModules(() => expect(() => require('../app.config.js')).toThrow('Invalid BSV_NETWORK'))
  } finally {
    if (previous === undefined) delete process.env.BSV_NETWORK
    else process.env.BSV_NETWORK = previous
  }
})
