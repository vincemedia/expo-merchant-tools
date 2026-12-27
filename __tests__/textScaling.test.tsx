// The phone's font size, and what the app does about it.
//
// src/theme/index.ts states the policy: body copy scales all the way, because
// someone who needs larger text needs it on the words; chrome stops at
// CHROME_SCALE, because a figure whose parts are placed by hand and a bar
// pinned to an edge start truncating past about a third larger. These are the
// two halves of keeping it — the boxes that hold text have to be free to
// grow, and the hand-placed things have to be capped.
import React from 'react'
import fs from 'fs'
import path from 'path'
import { render, screen } from '@testing-library/react-native'
import { CHROME_SCALE } from '../src/theme'

jest.mock('../src/ui/haptics', () => ({ haptics: { tap: jest.fn(), light: jest.fn() } }))

// eslint-disable-next-line import/first
import { GlassButton } from '../src/ui/GlassButton'
// eslint-disable-next-line import/first
import { RaisedAmount } from '../src/ui/RollingAmount'

const read = (rel: string) => fs.readFileSync(path.join(__dirname, '..', rel), 'utf8')
const flat = (style: unknown): Record<string, unknown> =>
  Array.isArray(style) ? Object.assign({}, ...style.map(flat)) : ((style as Record<string, unknown>) ?? {})

describe('a box that holds text is a floor, not a ceiling', () => {
  it('a CTA grows with its label instead of clipping it', () => {
    render(<GlassButton label="Send Payment" onPress={() => {}} />)
    // the pill is drawn a layer or two inside the pressable, so find the box
    // that carries the rounding rather than guessing which node it is
    const boxes = screen.UNSAFE_root.findAll(n => flat(n.props?.style).borderRadius === 999).map(n => flat(n.props.style))
    expect(boxes).not.toHaveLength(0)
    const pill = boxes[0]
    expect(pill.minHeight).toBe(48)
    expect(pill.height).toBeUndefined()
    // and it has room to breathe once the label is on two lines
    expect(pill.paddingVertical).toBeGreaterThan(0)
  })

  /**
   * The inputs, pills and CTAs that were pinned to an exact height. Art,
   * skeletons and fixed graphics are not here: those should not move.
   */
  const FREED: [string, string[]][] = [
    ['src/ui/GlassButton.tsx', ['default', 'lg', 'sm']],
    ['src/handles/HandleField.tsx', ['input']],
    ['src/home/CardStack.tsx', ['cta', 'link']],
    ['wallet-routes/send.tsx', ['search', 'from', 'description']],
    ['wallet-routes/contacts/index.tsx', ['textButton', 'search', 'batchButton', 'input']],
    ['src/backup/PhraseParts.tsx', ['ghost', 'solid', 'largeDone']],
    ['src/onboarding/CreateWalletSheet.tsx', ['busy']]
  ]
  it.each(FREED)('%s keeps its text boxes on minHeight', (file, keys) => {
    const src = read(file)
    for (const key of keys) {
      const block = new RegExp(`\\b${key}:\\s*\\{[^}]*\\}`).exec(src)?.[0] ?? ''
      expect(block).toContain('minHeight')
      expect(block).not.toMatch(/[^n]height:/i)
    }
  })
})

describe('the hand-placed things stop at the cap', () => {
  it('the raised figure caps every part, so the decimals stay put', () => {
    render(<RaisedAmount figure="1,234.56" unit="BSV" color="#000" />)
    const texts = screen.UNSAFE_getAllByType(require('react-native').Text)
    expect(texts.length).toBeGreaterThan(1)
    for (const t of texts) expect(t.props.maxFontSizeMultiplier).toBe(CHROME_SCALE)
  })

  it('a CTA label is chrome: it grows a third and no further', () => {
    render(<GlassButton label="Create wallet" onPress={() => {}} />)
    expect(screen.getByText('Create wallet').props.maxFontSizeMultiplier).toBe(CHROME_SCALE)
  })

  /** Pinned to an edge or placed off a point size: every Text in these is capped. */
  it.each(['src/ui/RollingAmount.tsx', 'src/ui/Toast.tsx', 'src/ui/OfflineBar.tsx', 'src/ui/RangeCalendar.tsx'])(
    '%s caps every text node it draws',
    file => {
      const src = read(file)
      const opens = src.match(/<Text(?=[\s>])/g) ?? []
      const capped = src.match(/<Text maxFontSizeMultiplier=\{CHROME_SCALE\}/g) ?? []
      expect(opens.length).toBeGreaterThan(0)
      expect(capped.length).toBe(opens.length)
    }
  )

  it('the hero balance caps itself when a caller forgets', () => {
    expect(read('src/ui/Money.tsx')).toContain('maxFontSizeMultiplier = CHROME_SCALE')
  })
})

it('body copy is still free: the cap is not applied wholesale', () => {
  // If this ever fails because the number grew a lot, check it was not a
  // blanket find-and-replace: the words are supposed to scale.
  const everywhere = ['app', 'src']
    .flatMap(root => walk(path.join(__dirname, '..', root)))
    .filter(f => /\.tsx$/.test(f))
    .reduce((n, f) => n + (fs.readFileSync(f, 'utf8').match(/maxFontSizeMultiplier/g)?.length ?? 0), 0)
  expect(everywhere).toBeLessThan(60)
})

function walk(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    const full = path.join(dir, e.name)
    return e.isDirectory() ? walk(full) : [full]
  })
}

describe('long words and large text on Home', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const RN = require('react-native')
  const { QuickActions } = require('../src/home/QuickActions')
  const { ArrowUpRight } = require('lucide-react-native')
  const tiles = [
    { key: 'pay', label: 'Zahlen', icon: ArrowUpRight, onPress: () => {} },
    { key: 'receive', label: 'Bezahlt werden', icon: ArrowUpRight, onPress: () => {} },
    { key: 'vault', label: 'Tresor', icon: ArrowUpRight, onPress: () => {} }
  ]
  const withScale = (fontScale: number) =>
    jest.spyOn(RN, 'useWindowDimensions').mockReturnValue({ width: 375, height: 812, scale: 3, fontScale })
  afterEach(() => jest.restoreAllMocks())

  it('every tile fills its cell, so one long label does not change one tile’s shape', () => {
    render(<QuickActions actions={tiles} />)
    // the tile is drawn a layer inside the pressable: find it by its rounding
    const boxes = screen.UNSAFE_root.findAll(n => flat(n.props?.style).borderRadius === 20).map(n => flat(n.props.style))
    expect(boxes).not.toHaveLength(0)
    for (const tile of boxes) {
      expect(tile.flexGrow).toBe(1)
      expect(tile.height).toBeUndefined()
    }
  })

  it('at a normal size a long label shrinks a little to stay on one line', () => {
    withScale(1)
    render(<QuickActions actions={tiles} />)
    const label = screen.getByText('Bezahlt werden')
    expect(label.props.numberOfLines).toBe(1)
    expect(label.props.adjustsFontSizeToFit).toBe(true)
    expect(label.props.minimumFontScale).toBeGreaterThanOrEqual(0.7)
  })

  it('at a large size the label wraps instead: shrinking would undo what the person asked for', () => {
    withScale(2)
    render(<QuickActions actions={tiles} />)
    const label = screen.getByText('Bezahlt werden')
    expect(label.props.numberOfLines).toBeUndefined()
    expect(label.props.adjustsFontSizeToFit).toBe(false)
  })

  it('a CTA label wraps inside its pill rather than past the edge', () => {
    render(<GlassButton label="Wiederherstellungsphrase kopieren" onPress={() => {}} />)
    const label = flat(screen.getByText('Wiederherstellungsphrase kopieren').props.style)
    expect(label.flexShrink).toBe(1)
    expect(label.textAlign).toBe('center')
  })

  it.each(['src/ui/PageHeader.tsx', 'src/ui/BottomSheet.tsx'])('%s fits a long one-line title instead of cutting it off', file => {
    expect(read(file)).toMatch(/numberOfLines=\{1\}\s+adjustsFontSizeToFit\s+minimumFontScale/)
  })
})
