// Install the till network budget and native crypto before any wallet import.
// Before any dependency can capture fetch: one final budget for all WoC calls,
// including the wallet-toolbox Services clients and their internal retries.
require('./src/net/wocFetch').installWocFetch()

// Plural rules before i18next loads: Hermes has no Intl.PluralRules, and without
// it i18next only knows one/other, so Russian, Polish and Arabic counts take the
// wrong form. The polyfill installs itself only when the runtime lacks it.
require('intl-pluralrules')

// Sets global.Buffer and global.crypto via JSI before the SDK loads.
const QuickCrypto = require('react-native-quick-crypto')
QuickCrypto.install()

if (typeof globalThis === 'undefined') {
  global.globalThis = global
}

// The toolbox uses this backend for encrypted storage. The BSV SDK keeps its
// standard implementation and reads randomness from globalThis.crypto.
globalThis.__bsvNativeCrypto = QuickCrypto

// The SDK's Random looks for getRandomValues on globalThis, self and window.
if (global.crypto && typeof global.crypto.getRandomValues === 'function') {
  globalThis.crypto = global.crypto
  if (typeof global.self === 'undefined') global.self = global
  else if (!global.self.crypto) global.self.crypto = global.crypto
  if (typeof global.window === 'undefined') global.window = global
  else if (!global.window.crypto) global.window.crypto = global.crypto
} else {
  throw new Error('Secure randomness is unavailable. Restart Merchant Tools.')
}

require('expo-router/entry')
