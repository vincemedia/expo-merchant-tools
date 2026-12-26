// What the network charged (src/activity/fee.ts). The rule under test is the
// one the file exists for: a fee is only ever reported for a payment this
// wallet sent, because for a payment that arrived the same subtraction
// produces a number that looks like a fee and is nothing of the kind.
import { actionFee } from '../src/activity/fee'

const sent = {
  isOutgoing: true,
  inputs: [{ sourceSatoshis: 120_000 }, { sourceSatoshis: 5_000 }],
  outputs: [{ satoshis: 100_000 }, { satoshis: 24_800 }]
} as never

describe('a payment this wallet sent', () => {
  it('is what went in less what came out', () => {
    expect(actionFee(sent)).toBe(200)
  })

  it('has none to report where the action was listed without its sides', () => {
    expect(actionFee({ isOutgoing: true, outputs: [{ satoshis: 1 }] } as never)).toBeUndefined()
    expect(actionFee({ isOutgoing: true, inputs: [{ sourceSatoshis: 1 }] } as never)).toBeUndefined()
    expect(actionFee({ isOutgoing: true, inputs: [], outputs: [] } as never)).toBeUndefined()
  })

  it('says nothing rather than print a difference that cannot be a fee', () => {
    const backwards = { isOutgoing: true, inputs: [{ sourceSatoshis: 10 }], outputs: [{ satoshis: 1_000 }] } as never
    const absurd = { isOutgoing: true, inputs: [{ sourceSatoshis: 9_000_000 }], outputs: [{ satoshis: 10 }] } as never
    expect(actionFee(backwards)).toBeUndefined()
    expect(actionFee(absurd)).toBeUndefined()
  })
})

describe('a payment that arrived', () => {
  it('has no fee this wallet can speak for, whatever the arithmetic would say', () => {
    expect(actionFee({ ...(sent as object), isOutgoing: false } as never)).toBeUndefined()
  })
})
