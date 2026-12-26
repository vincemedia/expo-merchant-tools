// The churn behind "Creating wallet", and the one property that makes it loop.
import { COLS, FRAMES, PER_STEP, buildRow } from '../src/onboarding/hexCycle'

/** Positions where two versions differ. */
const changed = (a: string[], b: string[]) =>
  new Set(a.map((c, i) => (c === b[i] ? -1 : i)).filter(i => i >= 0))

const rows = Array.from({ length: 200 }, buildRow)

describe('one loop of a row', () => {
  it('has a version per swap, each the full width', () => {
    for (const frames of rows) {
      expect(frames).toHaveLength(FRAMES)
      for (const f of frames) expect(f.chars).toHaveLength(COLS)
    }
  })

  /**
   * The whole point. The animation repeats for as long as the wallet takes to
   * make, so the step from the last version back to the first has to be an
   * ordinary swap. If it were not, the block would visibly reset — half its
   * characters jumping at once, once per loop.
   */
  it('closes: the wrap is the same size as every other swap', () => {
    for (const frames of rows) {
      for (let i = 0; i < FRAMES; i++) {
        const prev = frames[(i + FRAMES - 1) % FRAMES]
        expect(changed(prev.chars, frames[i].chars).size).toBe(PER_STEP)
      }
    }
  })

  it('rewrites every position exactly twice over the loop, which is why it closes', () => {
    for (const frames of rows) {
      const times = new Map<number, number>()
      for (const f of frames) for (const p of f.fresh) times.set(p, (times.get(p) ?? 0) + 1)
      expect(times.size).toBe(COLS)
      for (const n of times.values()) expect(n).toBe(2)
    }
  })

  it('lights exactly the characters that changed, so gold means something', () => {
    for (const frames of rows) {
      for (let i = 0; i < FRAMES; i++) {
        const prev = frames[(i + FRAMES - 1) % FRAMES]
        expect([...frames[i].fresh].sort()).toEqual([...changed(prev.chars, frames[i].chars)].sort())
      }
    }
  })

  it('never shows the same block twice running, at any step', () => {
    for (const frames of rows) {
      for (let i = 0; i < FRAMES; i++) {
        const prev = frames[(i + FRAMES - 1) % FRAMES]
        expect(frames[i].chars.join('')).not.toBe(prev.chars.join(''))
      }
    }
  })

  it('is hex and nothing else', () => {
    for (const frames of rows) for (const f of frames) expect(f.chars.join('')).toMatch(/^[0-9a-f]+$/)
  })

  it('differs from row to row, so the four are not one row drawn four times', () => {
    const firsts = new Set(rows.map(f => f[0].chars.join('')))
    expect(firsts.size).toBeGreaterThan(rows.length - 5)
  })
})
