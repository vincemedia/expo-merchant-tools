jest.mock('lucide-react-native', () => ({}))
jest.mock('../src/theme', () => ({ font: jest.fn(), radii: {}, usePalette: jest.fn() }))
jest.mock('../src/ui/BottomSheet', () => ({ BottomSheet: jest.fn(), afterSheetCloses: jest.fn() }))
jest.mock('../src/feedback/feedback', () => ({ openFeedbackForm: jest.fn() }))

import { QUICK } from '../src/settings/HelpSheet'
import { ABOUT_KEY } from '../src/vault/aboutKey'

const Q = 'Which YubiKeys work with my vault?'

describe('vault key help', () => {
  it('help has a USB-only answer', () => {
    const entry = QUICK.find(e => e.q === Q)
    expect(entry).toBeDefined()
    expect(entry!.a).toContain('NFC')
    expect(entry!.a).toContain('iPhone')
    expect(entry!.a).toContain('USB-C')
  })

  it('it is the last quick answer', () => {
    expect(QUICK[QUICK.length - 1].q).toBe(Q)
  })

  it('the vault explainer says only the tap works on an iPhone', () => {
    expect(ABOUT_KEY[0].p).toContain('On an iPhone only the tap works')
  })

  it('the buying advice does not tell people a USB-only key works on an iPhone', () => {
    const buy = ABOUT_KEY[3].p
    expect(buy).toContain('Choose a YubiKey 5 with NFC.')
    expect(buy).toContain('A key that only plugs into USB-C does not work on an iPhone.')
    expect(buy).not.toContain('NFC or USB-C works')
  })
})
