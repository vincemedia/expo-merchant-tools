import { Mnemonic } from '@bsv/sdk'
import { generateEntropyShares } from '@bsv/expo-wallet-toolbox/core/recovery/shares'
import { backupDocument } from '../src/print/document'
import type { NoteData } from '../src/print/designs'

// a throwaway wallet, made fresh each run: never a real one
const slices = generateEntropyShares(Mnemonic.fromRandom(128).toEntropy())
const svg = (n: number) => `<svg viewBox="0 0 1 1" data-qr="${n}"></svg>`
const data: NoteData = {
  kind: 'slice',
  slices,
  sliceQrs: slices.map((_, i) => svg(i)),
  walletId: '02' + 'ab'.repeat(32),
  walletIdQr: svg(-2)
}
const page = (legacy?: boolean) => backupDocument({ design: 'plain', data, legacy, printed: new Date('2026-10-11') })

describe('the full-page key slice page', () => {
  test('older slices no longer say they cannot open a Vault, and say they can', () => {
    const html = page(true)
    expect(html).not.toContain('can’t open a Vault')
    expect(html).toContain('your vault can be opened too')
  })

  test('current slices keep their sentence', () => {
    expect(page()).toContain('Your wallet comes back, with its balance and history.')
  })
})
