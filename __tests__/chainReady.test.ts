// The one thing a wallet cannot do without, and the one place it is said.
import fs from 'fs'
import path from 'path'

const read = (rel: string) => fs.readFileSync(path.join(__dirname, '..', rel), 'utf8')

describe('a wallet with no headers', () => {
  const home = read('wallet-routes/index.tsx')
  const welcome = read('wallet-routes/welcome.tsx')
  const hook = read('src/state/useChainReady.ts')

  it('cannot be made without a connection, and neither can one be restored', () => {
    // Skip makes a wallet too, so finish() is the gate for both it and Got it
    expect(welcome).toContain('if (creating || !online) return')
    // and the sign-in that restores one from a phrase
    expect(welcome).toContain('onPress={() => online && setImporting(true)}')
    expect(welcome).toContain('disabled={!online}')
  })

  it('holds Home’s actions, and says why above them', () => {
    expect(home).toContain('held={!chainReady}')
    expect(home).toContain("appT('firstWallet.homeBlocked')")
  })

  /**
   * The gate exists so a wallet can fetch headers once. After that the header
   * window is exactly what lets it work offline — OfflineFirstChaintracks
   * answers roots from the local window first — so bringing the gate back on
   * a later offline moment would undo the thing it was for, and break the
   * "no internet needed" nearby payments promise three screens make.
   */
  it('is held once and then never again', () => {
    expect(hook).toContain('getPrefs().chainReady')
    // set, never cleared: nothing anywhere may put it back to false
    expect(hook).toContain("setPref('chainReady', true)")
    expect(read('src/state/useChainReady.ts')).not.toContain("setPref('chainReady', false)")
    const sets = [read('wallet-routes/index.tsx'), read('wallet-routes/welcome.tsx'), read('src/state/prefs.ts'), hook]
      .join('\n')
      .match(/setPref\('chainReady',\s*\w+\)/g)
    expect(sets).toEqual(["setPref('chainReady', true)"])
  })

  it('only counts being online once there is a wallet to sync', () => {
    // online before a wallet exists proves nothing about its headers
    expect(hook).toContain('if (!hasWallet || !online')
    expect(home).toContain('useChainReady(data.hasWallet || opening)')
  })
})

describe('what it tells people', () => {
  const en = read('src/i18n/en.ts')

  it('carries the reason without the vocabulary', () => {
    const why = /why: '([^']+)'/.exec(en)?.[1] ?? ''
    expect(why).toContain('check that payments are real')
    // the technical version stays in the comment, not on the screen
    for (const jargon of ['block header', 'merkle', 'validate', 'SPV', 'chain tracker']) {
      expect(why.toLowerCase()).not.toContain(jargon.toLowerCase())
    }
    // short enough to read in one go
    expect(why.length).toBeLessThan(90)
  })
})

describe('the wait while a wallet is made', () => {
  const art = read('src/onboarding/CreatingWallet.tsx')
  const cycle = read('src/onboarding/hexCycle.ts')

  /**
   * A skeleton means "your things are coming back" and belongs on Home, where
   * there were things last time (prefs.homeShape, TxRowSkeleton). Creation is
   * the opposite and must not borrow its clothes.
   */
  it('is not a loading skeleton, and Home’s skeletons are untouched', () => {
    expect(art).not.toContain('SkeletonBar')
    expect(read('wallet-routes/welcome.tsx')).not.toContain('HomeArriving')
    const home = read('wallet-routes/index.tsx')
    expect(home).toContain('TxRowSkeleton')
    expect(home).toContain('AssetRowSkeleton')
    expect(home).toContain('loading={balanceLoading}')
  })

  it('shows nothing real, because this is a moment people film', () => {
    // random bytes only: no key, no address, nothing derived from the wallet
    expect(cycle).toContain("export const HEX = '0123456789abcdef'")
    expect(cycle).toContain('Math.random()')
    for (const src of [art, cycle]) expect(src).not.toMatch(/identityKey|getPublicKey|publicKey|mnemonic|phrase/)
  })

  it('stops moving when the phone asks it to', () => {
    expect(art).toContain('useReducedMotion')
    // reduced motion: the first version of each row and nothing else
    expect(art).toContain('{ opacity: i === 0 ? 1 : 0 }')
    expect(art).toContain('{!still && (')
  })

  /**
   * The point of the whole construction. This screen is on while
   * createNewWallet works the JS thread, so a timer ticking setState there is
   * the one thing guaranteed to stutter exactly when it is being watched.
   * Every frame is decided at mount and the motion is Reanimated CSS, which
   * runs on the UI thread.
   */
  it('runs no timer, because the JS thread is busy making the wallet', () => {
    // the prose above explains why there is no timer, so only code is checked
    const code = art.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')
    expect(code).not.toMatch(/setInterval\(|setTimeout\(|requestAnimationFrame\(/)
    expect(art).toContain('css.keyframes')
    // decided once: the rows are built in a useMemo with no dependencies
    expect(art).toContain('useMemo(() => Array.from({ length: ROWS }, buildRow), [])')
  })

  it('lights the characters that actually changed, so gold means something', () => {
    expect(cycle).toContain('fresh: Set<number>')
    expect(art).toContain('frame.fresh.has(n)')
    // what `fresh` actually holds is pinned by __tests__/hexCycle.test.ts
  })

  /**
   * Two half-opacity layers composite to 75%, not 100%, so cross-fading would
   * dim every unchanged character on every swap. The pairs of stops a
   * thousandth apart are a step written as a ramp too short to see.
   */
  it('cuts between versions rather than fading, so the still characters never dim', () => {
    expect(art).toContain('from - 0.001')
    expect(art).toContain('to - 0.001')
  })

  /**
   * It stands for key generation, which runs until there is a wallet. An
   * earlier version decelerated and stopped after about thirteen seconds,
   * which left the block frozen under a label still reading "Creating
   * wallet". Measured on an iPad: not one pixel changed between 14.5s and
   * 55s. The loop is closed instead (see __tests__/hexCycle.test.ts), so it
   * can repeat for as long as the wallet takes.
   */
  it('never stops, because making a wallet does not wind down early', () => {
    expect(art).not.toContain('forwards')
    // the versions and the sweep both repeat
    expect(art.match(/animationIterationCount: 'infinite'/g)).toHaveLength(2)
    // equal slots: a steady rate, not a deceleration
    expect(art).toContain('const from = i / FRAMES')
    expect(art).toContain('const to = (i + 1) / FRAMES')
  })

  it('turns over every position in a loop and puts each one back, so the wrap is a swap', () => {
    expect(cycle).toContain('const PER_STEP = (COLS * 2) / FRAMES')
    // the second turn restores the character the first turn replaced
    expect(cycle).toContain('chars[p] = base[p]')
    // a position whose two turns share a bucket would change nothing
    expect(cycle).toContain('new Set(b).size === b.length')
  })
})
