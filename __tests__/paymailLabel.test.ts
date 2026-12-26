import { paymailFromLabels } from '../src/activity/paymailLabel'

describe('paymailFromLabels', () => {
  it('reads the address from a paymail: label and lower-cases it', () => {
    expect(paymailFromLabels(['peerpay', 'paymail:Deggen@HandCash.io'])).toBe('deggen@handcash.io')
  })
  it('ignores the bare paymail label', () => {
    expect(paymailFromLabels(['paymail'])).toBeUndefined()
  })
  it('ignores no label', () => {
    expect(paymailFromLabels([])).toBeUndefined()
  })
  it('refuses a label that is not an address', () => {
    for (const l of [
      'paymail:x',
      'paymail:a b@c.io',
      'paymail:' + 'a'.repeat(300) + '@c.io',
      'paymail:ceo@bitcoinsv.com‮',
      'paymail:a@b.io\n',
      'paymail:a@b.io ',
      'paymail:@rosa@handcash.io',
      'paymail:ce⁦o@bitcoinsv.com'
    ]) {
      expect(paymailFromLabels([l])).toBeUndefined()
    }
  })
  it('takes the first valid one', () => {
    expect(paymailFromLabels(['paymail:bad', 'paymail:a@b.io', 'paymail:c@d.io'])).toBe('a@b.io')
  })
})
