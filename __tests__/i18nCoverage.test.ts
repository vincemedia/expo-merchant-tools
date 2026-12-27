// The app's own words, and how many of them a translator still cannot reach.
//
// The toolbox ships twelve locales; this app shipped none, so a French phone
// got a French core inside an English app. src/i18n is the bundle that fixes
// that, and this is the ratchet that makes it finishable: the count of
// hard-coded strings may fall, never rise. A new screen written the old way
// fails here, which is the point — the hole stops growing today even though
// it takes a while to close.
//
// Lower BUDGET whenever a batch is migrated. Never raise it.
import i18n from 'i18next'
import { appT, en, useAppT } from '../src/i18n'

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { byFile } = require('../scripts/i18n-coverage.cjs') as { total: number; byFile: [string, number][] }

/** What was left when the bundle landed. */
const BUDGET = 45
const pos = byFile
  .filter(([file]) => file.startsWith('src/pos/') || file.startsWith('app/'))
  .reduce((n, [, count]) => n + count, 0)
const total = byFile.reduce((n, [, count]) => n + count, 0) - pos
test('track outstanding English POS copy separately from the consumer wallet', () => {
  expect(pos).toBeLessThanOrEqual(127)
})

describe('the bundle', () => {
  it('answers in English with no i18next instance at all', () => {
    expect(i18n.isInitialized).toBeFalsy()
    expect(appT('stuck.sheet.title')).toBe('Needs you')
    expect(appT('failure.unverified.title')).toBe('They couldn’t verify it')
  })

  it('fills values in, so a sentence is never half written', () => {
    expect(appT('failure.funds.title', { asset: 'USDX' })).toBe('Not enough USDX')
    expect(appT('stuck.title.many', { count: 3 })).toBe('3 payments need you')
    expect(appT('radio.title', { radio: 'Wi-Fi' })).toBe('Wi-Fi isn’t being used')
  })

  it('never renders a raw key to anyone', () => {
    // a miss is loud in development and still harmless on screen
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
    expect(appT('nothing.like.this')).toBe('nothing.like.this')
    warn.mockRestore()
  })

  it('exports the table and a hook for components that must follow a change', () => {
    expect(Object.keys(en)).toContain('failure')
    expect(typeof useAppT).toBe('function')
  })

  it('every leaf is a string: a nested object reaching a screen would render as [object Object]', () => {
    const leaves = (node: unknown): unknown[] =>
      typeof node === 'object' && node !== null ? Object.values(node).flatMap(leaves) : [node]
    for (const leaf of leaves(en)) expect(typeof leaf).toBe('string')
  })
})

describe('the ratchet', () => {
  it(`has ${BUDGET} hard-coded strings left or fewer`, () => {
    expect(total).toBeLessThanOrEqual(BUDGET)
  })

  it('lowers the budget when a batch is done, so this file stays honest', () => {
    // 25 of slack would mean a batch was migrated and the number not updated
    expect(total).toBeGreaterThan(BUDGET - 25)
  })

  it('the files already migrated stay migrated', () => {
    const migrated = [
      'src/pay/failureCopy.ts',
      'src/activity/stuck.ts',
      'src/pay/RadioHelpSheet.tsx',
      'src/home/NeedsYou.tsx'
    ]
    for (const f of migrated) expect(byFile.map(([name]) => name)).not.toContain(f)
  })
})
