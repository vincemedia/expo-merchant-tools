const { total } = require('../scripts/i18n-coverage.cjs')
test('merchant screens keep new text in the shared copy dictionary', () => {
  expect(total).toBeLessThanOrEqual(42)
})
