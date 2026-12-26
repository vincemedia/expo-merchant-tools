// A key slice's QR code holds a bsv-wallet: link (src/restore/sliceLink.ts), so a phone's own camera opens the app
// with it rather than searching the web for it. Slices printed before the link, bare, still restore.
import { Mnemonic } from '@bsv/sdk'
import QRCode from 'qrcode'
import { parseShare } from '@bsv/expo-wallet-toolbox/core/recovery/shareParsing'
import { attachPrintId, generateEntropyShares, generatePrintId, recoverSecretFromShares } from '@bsv/expo-wallet-toolbox/core/recovery/shares'
import {
  SLICE_LINK_PREFIX,
  hasPendingSlice,
  isSliceLink,
  resetPendingSlice,
  setPendingSlice,
  sliceFromLink,
  sliceFromText,
  sliceLink,
  slicesFromText,
  takePendingSlice
} from '../src/restore/sliceLink'

const mnemonic = 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about'
const printId = generatePrintId()
const slices = generateEntropyShares(Mnemonic.fromString(mnemonic).toEntropy()).map(s => attachPrintId(s, printId))
// printed before the Print ID: four parts
const oldSlices = generateEntropyShares(Mnemonic.fromString(mnemonic).toEntropy())

beforeEach(resetPendingSlice)

describe('the slice link', () => {
  test('is the app scheme, and gives back the very slice it was made from', () => {
    for (const s of slices) {
      const link = sliceLink(s)
      expect(link.startsWith('bsv-wallet://s/')).toBe(true)
      expect(isSliceLink(link)).toBe(true)
      expect(sliceFromLink(link)).toBe(s)
      expect(sliceFromText(link)).toBe(s)
    }
    // the slices out of their links still make the wallet's key (the collector hands the core the four-part form)
    const two = slices.slice(1).map(s => parseShare(sliceFromText(sliceLink(s)) as string)?.raw as string)
    expect(recoverSecretFromShares(two)).toEqual(recoverSecretFromShares(slices.slice(0, 2).map(s => parseShare(s)?.raw as string)))
  })

  test('keeps the Print ID, so slices of two prints are still told apart', () => {
    expect(sliceFromLink(sliceLink(slices[0]))?.endsWith(`.${printId}`)).toBe(true)
  })

  test('takes the scheme and host in any case, and the slice percent-encoded or not', () => {
    expect(sliceFromLink(`BSV-WALLET://S/${slices[0]}`)).toBe(slices[0])
    expect(sliceFromLink(`${SLICE_LINK_PREFIX}${slices[0].replace(/\./g, '%2E')}`)).toBe(slices[0])
  })

  test('holds no slice when what follows is not one', () => {
    expect(sliceFromLink('bsv-wallet://s/')).toBeNull()
    expect(sliceFromLink('bsv-wallet://s/hello')).toBeNull()
    expect(sliceFromLink('bsv-wallet://s/%E0%A4%A')).toBeNull()
    expect(sliceFromLink('bsv-wallet://pay')).toBeNull()
    expect(isSliceLink('bsv-wallet://pay')).toBe(false)
    expect(isSliceLink('bsv-wallet://send')).toBe(false)
  })

  test('keeps a QR code no denser than version 7, well under the recovery phrase’s', () => {
    const version = (t: string) => (QRCode as any).create(t, { errorCorrectionLevel: 'M' }).version
    for (let i = 0; i < 25; i++) {
      const set = generateEntropyShares(Mnemonic.fromRandom(128).toEntropy()).map(s => attachPrintId(s, generatePrintId()))
      for (const s of set) expect(version(sliceLink(s))).toBeLessThanOrEqual(7)
    }
  })
})

describe('what the scanner and the paste field take', () => {
  test('a bare slice as printed before links, with or without a Print ID', () => {
    expect(sliceFromText(slices[0])).toBe(slices[0])
    expect(sliceFromText(` ${oldSlices[0]}\n`)).toBe(oldSlices[0])
  })

  test('two slices pasted together, in either form', () => {
    expect(slicesFromText(`${slices[0]}\n${sliceLink(slices[1])}`)).toEqual([slices[0], slices[1]])
    expect(slicesFromText(slices[2])).toEqual([slices[2]])
  })

  test('nothing else', () => {
    expect(sliceFromText(mnemonic)).toBeNull()
    expect(slicesFromText(mnemonic)).toBeNull()
    expect(slicesFromText(`${slices[0]} hello`)).toBeNull()
    expect(slicesFromText('')).toBeNull()
  })
})

describe('the slice a link brought in', () => {
  test('is taken once', () => {
    setPendingSlice(slices[0])
    expect(hasPendingSlice()).toBe(true)
    expect(takePendingSlice()).toBe(slices[0])
    expect(hasPendingSlice()).toBe(false)
    expect(takePendingSlice()).toBeNull()
  })

  test('the same link handed over twice at once is one scan, not two', () => {
    setPendingSlice(slices[0], 1000)
    expect(takePendingSlice()).toBe(slices[0])
    setPendingSlice(slices[0], 1500)
    expect(hasPendingSlice()).toBe(false)
    // scanned again later, it is a scan again
    setPendingSlice(slices[0], 9000)
    expect(takePendingSlice()).toBe(slices[0])
  })
})
