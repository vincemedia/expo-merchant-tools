import { test } from 'node:test'
import assert from 'node:assert/strict'
import { paymentLanguage } from '../src/pos/paymentLanguage'
test('Dutch payment instructions preserve amounts and hold states, unknown languages fall back to English', () => {
  const nl = paymentLanguage('nl-BE')
  assert.equal(nl.sign(23001), 'Bevestig 23001 sat in je wallet')
  assert.match(nl.submitted, /Betaal niet opnieuw/)
  assert.match(nl.unknown, /open/)
  assert.equal(paymentLanguage('de').verified, 'Payment verified')
  assert.deepEqual(Object.keys(paymentLanguage('en')).sort(), Object.keys(nl).sort())
})
