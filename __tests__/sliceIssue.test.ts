import { Mnemonic } from '@bsv/sdk'
import { attachPrintId, generateEntropyShares, generatePrintId } from '@bsv/expo-wallet-toolbox/core/recovery/shares'
import { collectShare, emptyShareCollection } from '@bsv/expo-wallet-toolbox/core/recovery/shareCollector'
import { secretFromShares } from '@bsv/expo-wallet-toolbox/core/recovery/secret'
import { SLICE_ISSUE_COPY, sliceIssueCopy } from '../src/print/sliceCopy'

const entropy = Mnemonic.fromRandom(128).toEntropy()
const printOf = () => {
  const id = generatePrintId()
  return generateEntropyShares(entropy).map(s => attachPrintId(s, id))
}

describe('the restore check of the Print ID', () => {
  test('two slices of one print are accepted and combine', () => {
    const [a, b] = printOf()
    const first = collectShare(emptyShareCollection, a)
    expect(first.event.kind).toBe('added')
    const done = collectShare(first.collection, b).event
    expect(done.kind).toBe('complete')
    if (done.kind === 'complete') expect(() => secretFromShares(done.shareStrings)).not.toThrow()
  })

  test('slices of two prints are refused when the second is scanned, with the print message', () => {
    const first = collectShare(emptyShareCollection, printOf()[0])
    const second = collectShare(first.collection, printOf()[1])
    expect(second.event).toEqual({ kind: 'incompatible', issue: 'print-mismatch' })
    expect(sliceIssueCopy('print-mismatch')).toBe(
      'These slices are from different prints and do not combine. Use slices with the same Print ID.'
    )
  })

  test('an old four-part slice and a five-part slice never mix', () => {
    const old = generateEntropyShares(entropy)[0]
    const first = collectShare(emptyShareCollection, old)
    const second = collectShare(first.collection, printOf()[1])
    expect(second.event).toEqual({ kind: 'incompatible', issue: 'print-mismatch' })
  })

  test('two old four-part slices still restore', () => {
    const [a, b] = generateEntropyShares(entropy)
    const first = collectShare(emptyShareCollection, a)
    expect(collectShare(first.collection, b).event.kind).toBe('complete')
  })
})

describe('the toast for each refusal', () => {
  test('has a line for every issue', () => {
    expect(Object.keys(SLICE_ISSUE_COPY).sort()).toEqual([
      'duplicate',
      'integrity-mismatch',
      'print-mismatch',
      'threshold-mismatch'
    ])
    expect(sliceIssueCopy('duplicate')).toBe('You’ve scanned that slice already. Scan another one.')
    expect(sliceIssueCopy('integrity-mismatch')).toBe('That slice is from a different wallet.')
  })
})
