import {
  PRINT_ID_ALPHABET,
  PRINT_ID_LENGTH,
  attachPrintId,
  formatPrintId,
  generatePrintId,
  isPrintId
} from '../src/print/printId'
import { parseShare } from '@bsv/expo-wallet-toolbox/core/recovery/shares'
import { Mnemonic } from '@bsv/sdk'
import { generateEntropyShares } from '@bsv/expo-wallet-toolbox/core/recovery/shares'

describe('print ID (made by the toolbox)', () => {
  test('makes 6 characters from the alphabet', () => {
    const id = generatePrintId()
    expect(PRINT_ID_LENGTH).toBe(6)
    expect(id).toHaveLength(6)
    expect(isPrintId(id)).toBe(true)
    for (const c of id) expect(PRINT_ID_ALPHABET).toContain(c)
  })

  test('never uses I, L, O or U', () => {
    expect(PRINT_ID_ALPHABET).toHaveLength(32)
    for (let i = 0; i < 200; i++) expect(generatePrintId()).not.toMatch(/[ILOU]/)
  })

  test('two calls differ', () => {
    const ids = new Set(Array.from({ length: 50 }, () => generatePrintId()))
    expect(ids.size).toBe(50)
  })

  test('formatPrintId puts a dash after three characters', () => {
    expect(formatPrintId('K7Q3MF')).toBe('K7Q-3MF')
  })
})

describe('the ID sits inside the slice', () => {
  test('a four-part slice gets the ID as a fifth part, and parses back with it', () => {
    const slices = generateEntropyShares(Mnemonic.fromRandom(128).toEntropy())
    const id = generatePrintId()
    const five = slices.map(s => attachPrintId(s, id))
    for (const [i, s] of five.entries()) {
      expect(s).toBe(`${slices[i]}.${id}`)
      expect(parseShare(s)).toMatchObject({ raw: slices[i], printId: id })
    }
  })

  test('an old four-part slice still parses, with no ID', () => {
    const [first] = generateEntropyShares(Mnemonic.fromRandom(128).toEntropy())
    expect(parseShare(first)?.printId).toBeUndefined()
  })
})
