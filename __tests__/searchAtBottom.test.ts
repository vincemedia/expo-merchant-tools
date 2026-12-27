// Settings → Search at bottom: Home's bar pinned to the edge a thumb
// reaches, with the page running underneath it.
//
// The bar is not simply moved. Pinned to the bottom it becomes an overlay,
// so the page scrolls under it rather than stopping at it — which means the
// scroll has to get the bar's height back as padding or the last row is
// unreachable, the floating "See all activity" pill has to clear it, the
// hairline has to move to the bar's other edge, and the wallet popover has
// to open upwards from the avatar instead of downwards.
//
// Each of those is a thing that is easy to leave behind, so each is here.
import fs from 'fs'
import path from 'path'
import { inlineEnglish } from './support/inlineEnglish'

const read = (rel: string) => inlineEnglish(fs.readFileSync(path.join(__dirname, '..', rel), 'utf8'))
const home = read('wallet-routes/index.tsx')
const bar = read('src/home/TopBar.tsx')

describe('the setting', () => {
  it('is remembered, and off by default', () => {
    const prefs = read('src/state/prefs.ts')
    expect(prefs).toContain('searchAtBottom: boolean')
    expect(prefs).toContain('searchAtBottom: false')
  })

  it('is a switch in Settings, under the Vault button', () => {
    const settings = read('wallet-routes/settings.tsx')
    const vault = settings.indexOf('label="Vault button"')
    const search = settings.indexOf('label="Search at bottom"')
    expect(vault).toBeGreaterThan(-1)
    expect(search).toBeGreaterThan(vault)
  })

  it('says what it does in words a translator can reach', () => {
    expect(read('src/i18n/en.ts')).toContain("label: 'Search at bottom'")
  })

  it('keeps its description to one row', () => {
    // every other description on this screen that fits on one row is at most
    // 44 characters; the one that does not fit is the Denomination sheet's,
    // which is a paragraph on purpose
    const description = /searchAtBottom: \{[\s\S]*?description: '([^']*)'/.exec(read('src/i18n/en.ts'))?.[1] ?? ''
    expect(description).toBeTruthy()
    expect(description.length).toBeLessThanOrEqual(44)
  })
})

describe('the page runs under it', () => {
  it('the bar overlays rather than taking a row of the column', () => {
    expect(home).toContain("barBottom: { position: 'absolute', left: 0, right: 0, bottom: 0 }")
  })

  it('the scroll gets the bar’s height back, so the last row is reachable', () => {
    expect(home).toContain('paddingBottom: insets.bottom + 20 + (atBottom ? barH : 0)')
  })

  it('the height is measured, not guessed: the bar grows with the font size', () => {
    expect(home).toContain('onLayout={atBottom ? e => setBarH(e.nativeEvent.layout.height) : undefined}')
  })

  it('the floating See all pill clears it', () => {
    expect(home).toContain('bottom: Math.max(12, insets.bottom) + (atBottom ? barH : 0)')
  })

  it('is rendered on one side or the other, never both', () => {
    expect(home).toContain('{!atBottom && bar}')
    expect(home).toContain('{atBottom && bar}')
  })
})

describe('what had to follow it down', () => {
  it('the hairline moves to the edge facing the content', () => {
    expect(bar).toContain("edge === 'bottom' ? styles.ruleAbove : styles.ruleBelow")
    expect(bar).toContain('ruleAbove: { borderTopWidth')
    expect(bar).toContain('ruleBelow: { borderBottomWidth')
  })

  it('the bar is told which edge it is on', () => {
    expect(home).toContain("edge={atBottom ? 'bottom' : 'top'}")
    expect(bar).toContain("edge = 'top'")
  })

  it('the wallet popover opens from the avatar, not from the top of the screen', () => {
    expect(home).toContain('anchorBottom={atBottom ? insets.bottom + barH + 8 : undefined}')
    const switcher = read('src/home/WalletSwitcher.tsx')
    expect(switcher).toContain('anchorBottom === undefined ? { top: insets.top + 20 } : { bottom: anchorBottom }')
  })

  it('and grows out of the corner it is anchored to', () => {
    expect(read('src/home/WalletSwitcher.tsx')).toContain("bottom === undefined ? 'top left' : 'bottom left'")
  })
})
