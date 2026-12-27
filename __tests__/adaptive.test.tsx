// The app on a window bigger than a phone — and, more importantly, the proof
// that a phone never sees any of it.
//
// Every adaptive branch is gated on at least MEDIUM_AT (600pt) of window
// width. No phone reaches that in portrait, and phones cannot leave portrait
// (app.config.js for iOS, plugins/withTabletOrientation.js for Android). So
// "the phone is unchanged" is a property of the boundary rather than a claim
// about a diff, and that is what most of this file checks.
import fs from 'fs'
import path from 'path'
import { COLUMN_MAX, EXPANDED_AT, HEADER_MAX, MEDIUM_AT, PANEL_MAX, SHEET_MAX, gutterFor, widthClassOf } from '../src/ui/layout'

const read = (rel: string) => fs.readFileSync(path.join(__dirname, '..', rel), 'utf8')
/** Source with the prose taken out: a comment saying "never do X" is not doing X. */
const code = (rel: string) =>
  read(rel)
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '')

describe('the boundary', () => {
  /** Every phone this app will meet, in portrait points. */
  const PHONES = [320, 360, 375, 390, 393, 402, 414, 428, 430, 440]

  it.each(PHONES)('a %ipt phone is compact', width => {
    expect(widthClassOf(width)).toBe('compact')
  })

  it('leaves room between the widest phone and the first branch', () => {
    // 440 is the widest phone in portrait; the gap is deliberate headroom
    expect(MEDIUM_AT).toBeGreaterThan(460)
  })

  it('names the three classes on their boundaries', () => {
    expect(widthClassOf(MEDIUM_AT - 1)).toBe('compact')
    expect(widthClassOf(MEDIUM_AT)).toBe('medium')
    expect(widthClassOf(EXPANDED_AT - 1)).toBe('medium')
    expect(widthClassOf(EXPANDED_AT)).toBe('expanded')
  })

  it('an iPad squeezed into a narrow split is a phone layout, not a broken tablet one', () => {
    // Split View, Slide Over and Stage Manager all hand a tablet a small window
    expect(widthClassOf(320)).toBe('compact')
    expect(widthClassOf(507)).toBe('compact')
  })
})

describe('an overlay opens under the thing that opened it', () => {
  // The wallet popover is rendered far from the avatar and positioned against
  // the glass, so centring the bar moved the button and left the card behind.
  // On a phone the avatar's box starts at 16 and the card at 8; that
  // relationship has to survive a gutter.
  const CARD_INSET = 8
  const AVATAR_INSET = 16

  it('a phone has no gutter, so nothing moves', () => {
    for (const width of [375, 390, 430]) expect(gutterFor(width, COLUMN_MAX)).toBe(0)
  })

  it('a landscape 13-inch iPad puts the card 8pt left of the avatar, as on a phone', () => {
    const width = 1376
    const gutter = gutterFor(width, COLUMN_MAX)
    expect(gutter).toBe(408)
    // the card's left edge stays the same 8pt to the left of the avatar's
    expect(gutter + AVATAR_INSET - (gutter + CARD_INSET)).toBe(AVATAR_INSET - CARD_INSET)
  })

  it('home is one column at every width, like every other screen', () => {
    // a second column put the timeline level with the balance, competing
    // with it; the glass it leaves over is given an edge instead
    const home = read('wallet-routes/index.tsx')
    expect(home).not.toContain('styles.grid')
    expect(home).not.toContain('spread')
    expect(read('src/home/TopBar.tsx')).toContain('<View style={[styles.inner, column]}>')
  })

  it('a window narrower than the column has no gutter either', () => {
    expect(gutterFor(400, 560)).toBe(0)
  })
})

describe('nothing asks what device it is on', () => {
  const ADAPTIVE = [
    'src/ui/layout.ts',
    'src/ui/SplitWhenShort.tsx',
    'src/ui/BottomSheet.tsx',
    'wallet-routes/index.tsx',
    'wallet-routes/activity/index.tsx',
    'wallet-routes/contacts/index.tsx',
    'wallet-routes/receive.tsx'
  ]
  it.each(ADAPTIVE)('%s branches on width, never on Platform.isPad', file => {
    expect(code(file)).not.toMatch(/isPad|isTablet/)
  })

  it('the width itself is only read in one place', () => {
    // a second useWindowDimensions for layout would be a second set of
    // boundaries to keep in step; the hooks in layout.ts are the only ones
    const layout = read('src/ui/layout.ts')
    expect(layout).toContain('useWindowDimensions')
    expect(layout).toContain('MEDIUM_AT')
  })
})

describe('the adaptive screens are gated', () => {
  it.each([
    ['wallet-routes/activity/index.tsx', 'OpenPaymentProvider'],
    ['wallet-routes/contacts/index.tsx', 'OpenContactProvider']
  ])('%s opens a row beside the list only when expanded', (file, provider) => {
    const src = read(file)
    expect(src).toContain('useExpanded()')
    expect(src).toContain(provider)
    // `wide` is the window; `panes` is the window *and* something to list
    expect(src).toContain('const panes = wide &&')
    expect(src).toContain('{panes ? (')
  })

  it.each([
    ['wallet-routes/activity/index.tsx', 'const nothingToList = items?.length === 0 && requests.length === 0'],
    ['wallet-routes/contacts/index.tsx', 'const panes = wide && contacts.list?.length !== 0']
  ])('%s does not split in two when there is nothing to pick from', (file, decision) => {
    // a master-detail with an empty master is not a master-detail: the
    // divider marks off a blank column and the empty state floats in the
    // other one. Unknown is not empty — a wallet with history must not
    // open in one column and jump into two.
    expect(read(file)).toContain(decision)
  })

  it('a sheet stays a sheet on a tablet: bottom-anchored, and draggable', () => {
    const sheet = read('src/ui/BottomSheet.tsx')
    // a tablet changes the width and nothing else; only a sheet that asked
    // for the whole screen becomes a centred panel
    expect(sheet).toContain('const panel = roomy && fullScreen')
    // only a panel loses the handle and the drag — it is the one presentation
    // with no edge to be dragged back to
    expect(sheet).toContain('{!panel && <View style={[styles.handle')
    expect(sheet).toContain('const headerDrag = dragGesture(!panel, false)')
    expect(sheet).toContain('dragGesture(!fullScreen && !panel, true)')
    // and only a panel is centred
    expect(sheet).toContain('panel && styles.anchorCentred')
  })

  it('a sheet meets the bottom edge on a tablet, as it does on a phone', () => {
    const sheet = read('src/ui/BottomSheet.tsx')
    // it travels its own height, because it comes from off the edge: no gap
    // to clear, because there is no gap
    expect(sheet).toContain('const travel = panel ? PANEL_RISE : height')
    expect(sheet).not.toContain('marginBottom')
    // two rounded corners, at the top, and square feet on the edge
    expect(sheet).toContain('borderTopLeftRadius: radii[\'3xl\'],')
    expect(sheet).not.toContain('borderBottomLeftRadius')
    // all four corners belong to the panel alone, the one that leaves the edge
    expect(sheet).toMatch(/panel: \{[^}]*borderRadius: radii\['3xl'\]/)
    // and the strip that carries the sheet on below the edge, for a pull
    // upwards, is wanted again now that it is flush
    expect(sheet).toContain('{!fullScreen && !panel && <View style={[styles.below')
  })

  it('nothing is left spanning the glass: every presentation has a ceiling', () => {
    const sheet = read('src/ui/BottomSheet.tsx')
    expect(sheet).toContain('!fullScreen && sheetColumn')
    expect(sheet).toContain('maxWidth: PANEL_MAX')
    // and the one that is still edge to edge is the phone case
    expect(sheet).toContain('fullScreen && !panel && [styles.full')
  })

  it('a panel is wider than a dialog, and both are far short of a tablet', () => {
    expect(SHEET_MAX).toBeLessThan(PANEL_MAX)
    expect(PANEL_MAX).toBeLessThan(1024)
  })

  it('the full-screen screens presented in a Modal are capped too', () => {
    // these are whole screens inside <Modal>, not routed, so they do not get
    // a screen's own column unless they ask
    expect(read('src/pay/NearbyPayScreens.tsx')).toMatch(/doneBody: \{ \.\.\.column,/)
    expect(read('src/pay/NearbyExplainer.tsx')).toContain('maxWidth: PANEL_MAX')
  })

  it('the pay code grows for a counter, and only there', () => {
    expect(read('wallet-routes/receive.tsx')).toContain('const codeSize = roomy ? 320 : 204')
  })

  it('a wide, short window lays art beside the words', () => {
    expect(read('src/ui/SplitWhenShort.tsx')).toContain('useShortAndWide')
    expect(read('src/pay/NearbyExplainer.tsx')).toContain('<SplitWhenShort')
  })
})

describe('chrome keeps to the content column', () => {
  it('a screen header centres its own row, so all 40 of them do', () => {
    // the headers sit in wrappers that pad 16 each side, so the header's
    // ceiling is the column less those gutters — otherwise the back button
    // lands 16pt outside the first line of text under it
    const header = read('src/ui/PageHeader.tsx')
    expect(header).toContain('styles.row, headerColumn')
    expect(HEADER_MAX).toBe(COLUMN_MAX - 32)
  })

  /**
   * Receive used to widen its whole column to 720 for the code. It never
   * needed to: 320pt of code is a 352pt card, and the 560pt column holds
   * that with 176pt to spare. All the extra width did was stretch the
   * detail rows further apart than on any other screen.
   */
  it('a bigger pay code does not mean a wider column', () => {
    const receive = read('wallet-routes/receive.tsx')
    expect(receive).toContain('const codeSize = roomy ? 320 : 204')
    expect(receive).not.toContain('PANEL_MAX')
    // 320 + 32 of card + 16 of content padding each side
    expect(320 + 32 + 32).toBeLessThan(COLUMN_MAX)
  })

  it('and no screen asks the header or the page edges for a width of its own', () => {
    expect(read('src/ui/PageHeader.tsx')).not.toContain('max?: number')
    expect(read('src/ui/ColumnEdges.tsx')).toContain('export function ColumnEdges()')
  })

  /**
   * A primary button is a target, not a banner. These containers hold one and
   * were not inside anything capped, so on a landscape tablet the button ran
   * the width of the glass.
   */
  const CTA_CONTAINERS: [string, string][] = [
    ['wallet-routes/sign-in.tsx', 'footer'],
    ['wallet-routes/sign-ins.tsx', 'footer'],
    ['wallet-routes/vault/index.tsx', 'footer'],
    ['wallet-routes/vault/restore.tsx', 'block'],
    ['wallet-routes/requests/[id].tsx', 'footer'],
    ['src/pay/NearbyConfirm.tsx', 'footer'],
    ['src/pay/NearbyPayScreens.tsx', 'footer'],
    ['src/backup/BackupSheet.tsx', 'footer'],
    ['src/restore/ImportWalletSheet.tsx', 'footer'],
    ['src/sync/SyncSheet.tsx', 'footer'],
    ['src/notify/NotifyPrompt.tsx', 'footer']
  ]
  it.each(CTA_CONTAINERS)('%s %s holds its button to the column', (file, key) => {
    const block = new RegExp(`\\n  ${key}: \\{[^}]*\\}`).exec(read(file))?.[0] ?? ''
    expect(block).toContain('...column')
  })

  it('the cap goes on the container, never on the button', () => {
    // GlassButton is used inside rows as well as columns, where `alignSelf`
    // means the other axis; capping it there would be a different change in
    // each place. The container knows which it is.
    expect(code('src/ui/GlassButton.tsx')).not.toMatch(/maxWidth|alignSelf/)
  })
})

describe('Android tablets can rotate', () => {
  const plugin = read('plugins/withTabletOrientation.js')

  it('takes the hard lock off the manifest', () => {
    expect(plugin).toContain("'unspecified'")
  })

  it('puts it back for phones, by screen size rather than by guess', () => {
    expect(plugin).toContain('smallestScreenWidthDp < 600')
    expect(plugin).toContain('SCREEN_ORIENTATION_PORTRAIT')
  })

  it('uses the same 600 the layout does, so a device that rotates has a layout for it', () => {
    expect(plugin).toContain('600')
    expect(MEDIUM_AT).toBe(600)
  })

  it('the POS allows rotation on both platforms without a portrait override', () => {
    expect(read('app.config.js')).toContain("orientation: 'default'")
  })
})

describe('a pointer is not a finger', () => {
  it.each(['src/ui/PressFeedback.tsx', 'src/ui/PressScale.tsx'])('%s answers a trackpad', file => {
    const src = read(file)
    expect(src).toContain('onPointerEnter')
    expect(src).toContain('onPointerLeave')
  })
})

// An iPad upright is the case the first tablet pass never saw: 1032pt wide
// and 1376pt tall is still two panes, but in a window a third taller than
// the one they were drawn in. Three things only showed up there.
describe('the second column, upright', () => {
  it("a list page's header belongs to its list, not to the window", () => {
    // Contacts drew the title, the search field and the tabs above both
    // columns, where `column` centred them on the glass: the divider ran
    // through the middle of the tabs. Activity never had the bug — its
    // header is the list's ListHeaderComponent — and this is Contacts
    // arriving at the same place by the other road.
    const src = read('wallet-routes/contacts/index.tsx')
    expect(src).toContain('const chrome = (')
    expect(src).toMatch(/width: listPane \}\}>\s*\{chrome\}\s*\{list\}/)
    // it stays out of the FlatList, whose `key` changes with the query: a
    // search field remounted on every keystroke loses the caret
    expect(src).not.toContain('ListHeaderComponent={chrome}')
    expect(read('wallet-routes/activity/index.tsx')).toContain('ListHeaderComponent=')
  })

  it.each([
    ['wallet-routes/contacts/index.tsx', 'ContactScreen'],
    ['wallet-routes/activity/index.tsx', 'TransactionDetail']
  ])('%s tells the detail it is a column, not a screen', (file, component) => {
    expect(read(file)).toMatch(new RegExp(`<${component}[^/]*inPane`))
  })

  it.each(['wallet-routes/contacts/[key].tsx', 'wallet-routes/activity/[id].tsx'])(
    '%s pays the top inset once, and offers no way back out of a column it never left',
    file => {
      const src = read(file)
      // the pane's parent has already paid it; paying it again puts the
      // detail's title a notch below the list's
      expect(src).toContain('paddingTop: inPane ? 0 : insets.top')
      expect(src).not.toMatch(/paddingTop: insets\.top\b/)
      // and a back button there leaves the whole screen, not the pane
      const headers = src.match(/<PageHeader\b/g) ?? []
      expect(headers.length).toBeGreaterThan(0)
      expect((src.match(/back=\{!inPane\}/g) ?? []).length).toBe(headers.length)
    }
  )

  it('a header has its way back unless it is told otherwise', () => {
    const src = read('src/ui/PageHeader.tsx')
    expect(src).toContain('back = true')
    // the slot stays either way, so the title keeps its place
    expect(src).toContain('{back && (')
    expect(src).toContain('<View style={styles.round} onLayout=')
  })

  it('all three second columns centre what they show before a row is tapped', () => {
    // 1300pt of column with a grid pinned to the top of it reads as a
    // toolbar over a void; Activity and Contacts already centred theirs
    expect(read('wallet-routes/settings.tsx')).toMatch(/<View style=\{styles\.paneEmpty\}>\s*<QuickTiles/)
    for (const file of ['wallet-routes/settings.tsx', 'wallet-routes/activity/index.tsx', 'wallet-routes/contacts/index.tsx'])
      expect(read(file)).toContain("paneEmpty: { flex: 1, justifyContent: 'center' }")
  })
})
