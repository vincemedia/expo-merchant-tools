import fs from 'fs'
import path from 'path'
import { Mnemonic } from '@bsv/sdk'
import {
  checkShareCompatibility,
  generateEntropyShares,
  parseShare
} from '@bsv/expo-wallet-toolbox/core/recovery/shares'
import { secretFromShares } from '@bsv/expo-wallet-toolbox/core/recovery/secret'
import { SLICE_COPY } from '../src/print/sliceCopy'
import { inlineEnglish } from './support/inlineEnglish'

const read = (file: string) => inlineEnglish(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'))

describe('slice copy', () => {
  test('exact copy', () => {
    expect(SLICE_COPY).toEqual({
      printAgainTitle: 'Print a new set?',
      printAgainBody:
        'A new print makes a new set with a new Print ID. Pages from the old print will not work with the new ones. Destroy the old pages once the new ones are safe.',
      printAgainCancel: 'Cancel',
      printAgainGo: 'Print a new set',
      scanHint: 'Use slices with the same Print ID.',
      walletHere:
        'That is a key slice, and this phone already has a wallet. A slice never replaces it. To restore from your slices, back this wallet up, then forget it in Settings › Forget wallet.',
      mixedSet:
        'Those slices don’t make a wallet together. They are probably from different prints. Check that every slice shows the same Print ID.'
    })
  })

  test('BackupSheet asks before printing again', () => {
    const src = read('src/backup/BackupSheet.tsx')
    expect(src).toContain('SLICE_COPY.printAgainTitle')
    expect(src).toContain('Print again')
    // only the first-print button keeps a bare onPress={print}
    expect(src.match(/onPress=\{print\}/g)).toHaveLength(1)
  })

  test('the restore path uses the new message', () => {
    const src = read('src/restore/ImportWalletSheet.tsx')
    expect(src).toContain('SLICE_COPY.mixedSet')
    expect(src).toContain('SLICE_COPY.scanHint')
    expect(src).not.toContain('Check they’re from the same set')
  })

  test('a cross-print pair is detected as one', () => {
    // throwaway entropy, made fresh each run
    const entropy = Mnemonic.fromRandom(128).toEntropy()
    const a = generateEntropyShares(entropy)
    const b = generateEntropyShares(entropy)
    const pair = [a[0], b[1]]
    // the integrity tags match, so the collector cannot reject the pair early...
    expect(checkShareCompatibility(parseShare(pair[1])!, [parseShare(pair[0])!])).toBeNull()
    // ...but the shares do not combine: a message is what the app can show today
    expect(() => secretFromShares(pair)).toThrow()
  })
})
