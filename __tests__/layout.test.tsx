// What the app does with a screen wider than a phone.
//
// app.config.js declares `supportsTablet: true` and gives the iPad all four
// orientations, so a 1366pt landscape canvas is a shipping configuration, not
// a hypothetical. Nothing in the UI knew that: every screen was a phone
// layout stretched flat. src/ui/layout.ts is the ceiling, and this is the
// guard that the screens keep opting into it.
import fs from 'fs'
import path from 'path'
import { COLUMN_MAX, LIST_PANE_MAX, LIST_PANE_MIN, SHEET_MAX, SHORT_BELOW, column, listPaneFor, sheetColumn, widthClassOf } from '../src/ui/layout'

const read = (rel: string) => fs.readFileSync(path.join(__dirname, '..', rel), 'utf8')

describe('the column', () => {
  it('is a ceiling, not a width: it does nothing on a phone', () => {
    // every phone is narrower than this, so the style is inert there — which
    // is why it needs no hook and no Platform check
    expect(COLUMN_MAX).toBeGreaterThan(440)
    expect(column).toEqual({ width: '100%', maxWidth: COLUMN_MAX, alignSelf: 'center' })
  })

  it('lets a sheet be wider than the column it covers, but not the whole glass', () => {
    expect(SHEET_MAX).toBeGreaterThan(COLUMN_MAX)
    expect(sheetColumn.maxWidth).toBe(SHEET_MAX)
    expect(sheetColumn.alignSelf).toBe('center')
  })

  it('keeps body copy near a readable measure', () => {
    // ~70 characters at 14–16pt; past that the eye loses the line
    expect(COLUMN_MAX).toBeLessThanOrEqual(640)
  })
})

describe('the screens opt in', () => {
  /** Screen, and the style entries that carry the column on it. */
  const SCREENS: [string, string[]][] = [
    ['wallet-routes/index.tsx', ['content']],
    ['wallet-routes/activity/index.tsx', ['page']],
    ['wallet-routes/activity/[id].tsx', ['pad', 'content']],
    ['wallet-routes/send.tsx', ['pad', 'list', 'footer', 'confirm', 'doneBody']],
    ['wallet-routes/receive.tsx', ['pad', 'content']],
    ['wallet-routes/settings.tsx', ['content']],
    ['wallet-routes/contacts/index.tsx', ['pad', 'list']],
    // the screens a PageHeader used to centre over a body that still spanned
    // the glass: the header promised a column the body did not keep
    ['wallet-routes/handles.tsx', ['content']],
    ['wallet-routes/sign-ins.tsx', ['content']],
    ['wallet-routes/connected-sites.tsx', ['content']],
    ['wallet-routes/contacts/add.tsx', ['content']],
    ['wallet-routes/profile.tsx', ['content']],
    ['wallet-routes/browser.tsx', ['content']],
    ['wallet-routes/coins/[id].tsx', ['content']],
    ['wallet-routes/logs.tsx', ['content']],
    ['wallet-routes/dev-push.tsx', ['content']],
    ['wallet-routes/vault/keys.tsx', ['content']],
    ['wallet-routes/app-icon.tsx', ['body']],
    // the detail a two-pane screen opens, which is a route on a phone and a
    // column on a tablet — so it needs the ceiling in both
    ['wallet-routes/contacts/[key].tsx', ['content']],
    ['wallet-routes/requests/[id].tsx', ['content']],
    // app/vault/index.tsx and the Post-quantum screens stand on these two
    ['src/vault/VaultSummary.tsx', ['content']],
    ['src/vaultPqc/PqcPage.tsx', ['content']],
    ['wallet-routes/vault/restore.tsx', ['content']]
  ]
  it.each(SCREENS)('%s centres its content', (file, keys) => {
    const src = read(file)
    for (const key of keys) expect(src).toContain(`\n  ${key}: { ...column,`)
  })

  it('home’s top bar spans the glass, and centres its controls over the content', () => {
    // the rule under it has to reach both edges; the avatar has to stay above
    // the column, because the wallet popover opens under the avatar
    const bar = read('src/home/TopBar.tsx')
    expect(bar).toContain('<View style={[styles.inner, column]}>')
    // the rule is its own style now, because it moves to the other edge when
    // Home's bar is pinned to the bottom (Settings → Search at bottom)
    expect(bar).toMatch(/bar: \{ paddingVertical: 10 \}/)
    expect(bar).toContain('ruleBelow:')
    expect(bar).toContain('ruleAbove:')
  })

  it('the wallet popover follows the avatar rather than the glass', () => {
    expect(read('src/home/WalletSwitcher.tsx')).toContain('left={gutter + 8}')
    expect(read('src/tour/HomeTour.tsx')).toContain('left={gutter + 8}')
  })

  it('a bottom sheet is a panel at the edge, except when it is the whole screen', () => {
    expect(read('src/ui/BottomSheet.tsx')).toContain('!fullScreen && sheetColumn')
  })
})

describe('short and wide', () => {
  // The columns that stack [art, heading, actions] were drawn against a tall
  // phone. A window shorter than that is where they run off the bottom —
  // which is every tablet on its side but the largest.
  it('clears the landscape heights of the iPads that are short of room', () => {
    // mini 744, 11-inch Air and iPad 820, 11-inch Pro 834
    for (const h of [744, 820, 834]) expect(h).toBeLessThan(SHORT_BELOW)
  })

  it('leaves the 13-inch iPads alone, which have the height to stack', () => {
    // 13-inch Air 1024, 13-inch Pro 1032
    for (const h of [1024, 1032]) expect(h).toBeGreaterThanOrEqual(SHORT_BELOW)
  })

  it('still cannot fire on a phone, which never gets the width', () => {
    expect(widthClassOf(440)).toBe('compact')
  })
})

describe('two columns, where the glass has room for two', () => {
  it('settings puts a sub-screen beside its list rather than on top of it', () => {
    const src = read('wallet-routes/settings.tsx')
    // one list of rows serves both arrangements: the row asks, it does not decide
    expect(src).toContain('const openPane = (id: PaneId) => () => (wide ? setPane(id) : router.push(PANES[id].href))')
    // and a pane with nowhere to be drawn is a pane that has swallowed a tap
    expect(src).toContain('if (!wide) setPane(null)')
    expect(src).toContain('<View style={{ width: listPane }}>')
  })

  it('each sub-screen is one component, not one per arrangement', () => {
    // the route renders the body; so does the column. Two call sites, one tree.
    for (const [file, body] of [
      ['wallet-routes/profile.tsx', 'ProfileBody'],
      ['wallet-routes/handles.tsx', 'HandlesBody'],
      ['wallet-routes/sign-ins.tsx', 'SignInsBody'],
      ['wallet-routes/connected-sites.tsx', 'ConnectedSitesBody'],
      ['wallet-routes/app-icon.tsx', 'AppIconBody'],
      ['wallet-routes/browser.tsx', 'BrowserBody']
    ]) {
      const src = read(file)
      expect(src).toMatch(new RegExp(`export (function|const) ${body}\\b`))
      expect(src).toContain(`<${body} />`)
      expect(read('wallet-routes/settings.tsx')).toContain(`import { ${body} } from`)
    }
  })

  it('the backup briefing stands its art beside its words when the glass is short', () => {
    expect(read('src/backup/BriefingCard.tsx')).toContain('<SplitWhenShort')
  })
})

describe('the glass either side of the column', () => {
  it('draws nothing until the window is wider than the column', () => {
    // the same discipline `column` keeps: inert on a phone by construction,
    // not by a Platform check
    const edges = read('src/ui/ColumnEdges.tsx')
    expect(edges).toContain('const gutter = gutterFor(width, COLUMN_MAX)')
    expect(edges).toContain('if (gutter <= 0) return null')
  })

  /**
   * The two themes are not symmetric and must not be treated as though they
   * were. Light has a desk at #f4f3f0 under a page at #ffffff, so there is
   * room below the desk and almost none above the page. Dark has a desk at
   * #0b0b0d, which is nearly black and has nowhere left to go, so only the
   * page can move. Each spends its effect on the side with room.
   */
  /**
   * The mistake this exists to stop, which I made and measured.
   *
   * A column screen's card is capped to COLUMN_MAX (app/_layout.tsx via
   * src/ui/pageCard), so a screen cannot reach its own margins: its card is
   * 560pt wide and `overflow: hidden`. Two desk views sized from the *window*
   * — `width: gutter` at each end — laid out in that card overlap by
   * 325 + 325 - 560 = 90pt, which draws a dark stripe down the middle of the
   * page. On an iPad it measured exactly that: 90 points, dead centre.
   *
   * So the margins are drawn once, behind the stack, and the screen's own
   * component draws only the page.
   */
  it('draws the margins behind the stack, because a card capped to the column cannot reach them', () => {
    expect(read('wallet-routes/_layout.tsx')).toContain('<ColumnGlass />')
    const edges = read('src/ui/ColumnEdges.tsx')
    const inScreen = edges.slice(edges.indexOf('export function ColumnEdges'), edges.indexOf('export function ColumnGlass'))
    // nothing in the screen's own layer may be sized or placed from the window
    expect(inScreen).not.toContain('width: gutter')
    expect(inScreen).not.toMatch(/left:|right:/)
    expect(inScreen).toContain('styles.page')
  })

  it('darkens the desk by day and lifts the page by night, because only one of them has room', () => {
    const edges = read('src/ui/ColumnEdges.tsx')
    // the page lift, which is what dark relies on
    expect(edges).toContain('backgroundColor: palette.surfaceRaised + PAGE_LIFT')
    // the desk shade, which is light's, and is drawn only there
    expect(edges).toContain('{!dark && (')
    expect(edges).toMatch(/const DESK_SHADE = '#000000[0-9a-f]{2}'/)
    // never toward `foreground`: that is two different effects, not one
    expect(edges).not.toContain('palette.foreground')
  })

  /**
   * A hairline is a drawing of an edge. The cast is drawn with a gradient
   * rather than shadowRadius/elevation because this layer sits behind the
   * screen's content, which is where the two platforms' shadows diverge.
   */
  it('gives the page an edge that falls away, and reverses its sign in the dark', () => {
    const edges = read('src/ui/ColumnEdges.tsx')
    // the prose above explains why neither is used, so only code is checked
    const code = edges.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')
    expect(code).not.toContain('hairlineWidth')
    expect(code).not.toMatch(/shadowRadius|elevation:/)
    // light: the page casts onto the desk. dark: it spills light onto it.
    expect(edges).toContain("{ color: palette.surfaceRaised, opacity: EDGE_IN_DARK }")
    expect(edges).toContain("{ color: '#000000', opacity: EDGE_IN_LIGHT }")
    // and it can never reach further onto the desk than the desk is wide
    expect(edges).toContain('Math.min(EDGE, gutter)')
  })

  it('is behind the content on every screen that is one column on a tablet', () => {
    for (const file of ['wallet-routes/index.tsx', 'wallet-routes/send.tsx', 'wallet-routes/receive.tsx', 'wallet-routes/coins/[id].tsx'])
      expect(read(file)).toContain('<ColumnEdges')
    // and on the two-pane screens only while they are one: an 11-inch iPad
    // upright is 834pt, too narrow for a second pane and wide enough to
    // leave 137pt of glass each side of the list. With two panes there is
    // no glass to dress, and a page drawn behind them would be wrong.
    // Settings always has a list to be the master of; Activity and Contacts
    // drop to one column when their list is empty as well as when the window
    // is narrow, so they test the same flag the panes do
    expect(read('wallet-routes/settings.tsx')).toContain('{!wide && <ColumnEdges />}')
    for (const file of ['wallet-routes/activity/index.tsx', 'wallet-routes/contacts/index.tsx'])
      expect(read(file)).toContain('{!panes && <ColumnEdges />}')
  })

  it('the same lift separates the two columns as separates the column from its gutters', () => {
    // a hairline alone left two panes reading as one screen with a scratch
    // down it: the second column is the page, the first is the desk
    for (const file of ['wallet-routes/settings.tsx', 'wallet-routes/activity/index.tsx', 'wallet-routes/contacts/index.tsx'])
      expect(read(file)).toContain('backgroundColor: palette.surfaceRaised + PAGE_LIFT')
  })

  it('getting paid is the same page as everything else, with a bigger code on it', () => {
    expect(read('wallet-routes/receive.tsx')).toContain('<ColumnEdges />')
  })
})

describe('the second column, before anything is chosen for it', () => {
  it('offers the four things Settings is opened for, not a line of grey text', () => {
    const settings = read('wallet-routes/settings.tsx')
    expect(settings).toContain('<QuickTiles')
    expect(settings).not.toContain('pickOne')
  })

  it('a tile does exactly what its row does, from one place', () => {
    // the currency row refuses on testnet, where coins have no price; the
    // tile has to refuse identically, so both call the same function
    const settings = read('wallet-routes/settings.tsx')
    expect(settings).toContain('const chooseCurrency = ')
    expect(settings).toContain('onPress={chooseCurrency}')
    expect(settings).toContain('onCurrency={chooseCurrency}')
  })

  it('every mark holds still under Reduce Motion', () => {
    const tiles = read('src/settings/QuickTiles.tsx')
    expect(tiles).toContain('useReducedMotion()')
    // the invariant, rather than a count that drifts: every loop handed to a
    // view is gated on `still`. (The helper's own definition reads
    // `const loop = (`, so it is not one of these matches.)
    const used = (tiles.match(/loop\(/g) ?? []).length
    const gated = (tiles.match(/still \? null : loop\(/g) ?? []).length
    expect(used).toBeGreaterThan(0)
    expect(gated).toBe(used)
  })

  it('the tile’s sizing is on its cell, not inside PressScale', () => {
    // PressScale puts the style it is given on the view inside its
    // Pressable, where a flexBasis is read down the page rather than across
    // it — which turned four tiles into four tall empty boxes
    const tiles = read('src/settings/QuickTiles.tsx')
    expect(tiles).toMatch(/cell: \{ flexGrow: 1, flexBasis: '45%'/)
    expect(tiles).not.toMatch(/tile: \{[^}]*flexBasis/)
  })
})

describe('the list beside a detail', () => {
  it('takes a share of the window rather than a fixed 380', () => {
    // a fixed 380 cut Activity's filter pills off mid-word and scrolled them
    // sideways inside a column with a thousand points of glass beside it
    expect(listPaneFor(1376)).toBeGreaterThan(LIST_PANE_MIN) // 13-inch, on its side
    expect(listPaneFor(1032)).toBeGreaterThan(LIST_PANE_MIN) // 13-inch, upright
    // and a narrow window keeps the floor: a smaller screen is not a reason
    // to give the list more of it
    expect(listPaneFor(840)).toBe(LIST_PANE_MIN)
  })

  it('splits the same way upright as on its side, in a window a third taller', () => {
    // 13-inch iPad: 1376×1032 on its side, 1032×1376 upright. Both are
    // expanded, so both are two panes — portrait is not a narrower tablet,
    // it is the same tablet with the long side vertical.
    expect(widthClassOf(1032)).toBe('expanded')
    expect(widthClassOf(1376)).toBe('expanded')
    // the list is a share of the width, so it narrows with the window while
    // the detail keeps more than half of it either way
    expect(listPaneFor(1032)).toBeLessThan(listPaneFor(1376))
    for (const w of [1032, 1376]) expect(listPaneFor(w)).toBeLessThan(w / 2)
  })

  it('never goes under a row’s width, nor over its own ceiling', () => {
    for (const w of [600, 840, 1024, 1376, 4000]) {
      expect(listPaneFor(w)).toBeGreaterThanOrEqual(LIST_PANE_MIN)
      expect(listPaneFor(w)).toBeLessThanOrEqual(LIST_PANE_MAX)
    }
  })

  it('leaves the detail the larger half, even at the narrowest window that gets two panes', () => {
    // 840 is `expanded`: the list may not take half of it
    expect(listPaneFor(840)).toBeLessThan(840 / 2)
  })
})

describe('an empty list does not ask you to pick from it', () => {
  it.each([
    ['wallet-routes/activity/index.tsx', 'emptyState'],
    ['wallet-routes/contacts/index.tsx', 'emptyState']
  ])('%s puts its empty state in the column, not beside it', (file, name) => {
    const src = read(file)
    // named once and drawn in two places, so the list and the column cannot
    // show two different empty states
    expect(src).toContain(`const ${name} =`)
    expect(src).toContain(`<View style={styles.paneEmpty}>{${name}}</View>`)
    expect(src).not.toContain('pickOne')
  })

  it('both panes open on something rather than on nothing', () => {
    expect(read('wallet-routes/activity/index.tsx')).toContain('else if (!selected && first) setSelected(first)')
    expect(read('wallet-routes/contacts/index.tsx')).toContain('else if (!selected && firstContact) setSelected(firstContact)')
  })
})
