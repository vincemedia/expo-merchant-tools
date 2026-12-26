// The hex block's churn, built once and then left alone.
//
// Pulled out of CreatingWallet.tsx so the one property that matters can
// actually be tested: that the loop is closed. The screen itself cannot be
// imported by a test without dragging in the theme and Reanimated, and the
// invariant below is pure arithmetic on characters, so it belongs on its own.

export const HEX = '0123456789abcdef'
export const COLS = 20

/**
 * Versions of each row, which is also the number of swaps in one loop.
 *
 * Each version rewrites PER_STEP of the row's positions, and over a whole loop
 * every position is rewritten exactly once and put back exactly once. That is
 * what makes the loop closed: the last version is what the first was built
 * from, so the animation repeats for as long as the wallet takes without a
 * reset frame where half the block jumps at once.
 */
export const FRAMES = 10
export const PER_STEP = (COLS * 2) / FRAMES

/** One version of one row: its characters, and which of them are new in it. */
export interface Frame {
  chars: string[]
  fresh: Set<number>
}

const byte = () => HEX[Math.floor(Math.random() * 16)]

function shuffle<T>(xs: T[]): T[] {
  for (let i = xs.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[xs[i], xs[j]] = [xs[j], xs[i]]
  }
  return xs
}

/**
 * Which positions each swap rewrites: every position listed twice, dealt into
 * equal buckets. The first time a position comes up it takes a new character,
 * the second time it takes its original back.
 *
 * A position whose two turns land in the same bucket would be written and
 * undone inside one swap, showing nothing, so that deal is thrown away.
 */
function deal(): number[][] {
  for (;;) {
    const turns: number[] = []
    for (let p = 0; p < COLS; p++) turns.push(p, p)
    shuffle(turns)
    const buckets: number[][] = []
    for (let s = 0; s < FRAMES; s++) buckets.push(turns.slice(s * PER_STEP, (s + 1) * PER_STEP))
    if (buckets.every(b => new Set(b).size === b.length)) return buckets
  }
}

/**
 * Every version of one row. `fresh` is exactly the positions that version
 * rewrote, which is what gets lit — so gold means "this byte just landed"
 * rather than being sprinkled at random.
 */
export function buildRow(): Frame[] {
  const base = Array.from({ length: COLS }, byte)
  const chars = [...base]
  const done = new Set<number>()
  const frames: Frame[] = []
  for (const bucket of deal()) {
    const fresh = new Set<number>()
    for (const p of bucket) {
      if (done.has(p)) {
        chars[p] = base[p]
      } else {
        // a rewritten character has to actually differ, or the swap shows nothing
        let next = byte()
        while (next === chars[p]) next = byte()
        chars[p] = next
        done.add(p)
      }
      fresh.add(p)
    }
    frames.push({ chars: [...chars], fresh })
  }
  return frames
}
