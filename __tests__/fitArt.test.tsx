// The welcome illustration against the room it is given. EggsArt carries the
// "Paid with Bitcoin SV" pill on its own bottom edge, so an illustration that
// outgrows its slot does not merely look cramped -- the pill is painted over
// the title underneath it.
import React from 'react'
import { View } from 'react-native'
import { render } from '@testing-library/react-native'
import { act } from 'react-test-renderer'
import { ART_FLOOR, FitArt } from '../src/ui/FitArt'

// EggsArt's own box, and the slot screen 2 leaves it once the fee card has
// taken its share of the column
const ART = 224
const SQUEEZED = 160
const ROOMY = 400

/** the two measured boxes, outermost first: the slot, then the art in it */
const boxes = (tree: ReturnType<typeof render>) => tree.root.findAll(n => typeof n.props.onLayout === 'function')

const measure = (tree: ReturnType<typeof render>, slot: number, art: number) => {
  const [outer, inner] = boxes(tree)
  act(() => outer.props.onLayout({ nativeEvent: { layout: { height: slot } } }))
  act(() => inner.props.onLayout({ nativeEvent: { layout: { height: art } } }))
}

/** what the art is actually drawn at: 1 when it is left alone */
const drawnScale = (tree: ReturnType<typeof render>) => {
  const style = boxes(tree)[1].props.style
  const t = style && style.transform
  if (!t) return 1
  const scale = t.find((x: Record<string, number>) => 'scale' in x)
  return scale ? scale.scale : 1
}

const art = () => (
  <FitArt still>
    <View style={{ height: ART }} />
  </FitArt>
)

describe('the welcome illustration', () => {
  it('shrinks to the slot it is given, so nothing of it lands on the words below', () => {
    const tree = render(art())
    measure(tree, SQUEEZED, ART)
    const scale = drawnScale(tree)
    expect(scale).toBeCloseTo(SQUEEZED / ART, 5)
    // the whole point: drawn height now fits, where 224 into 160 did not
    expect(ART * scale).toBeLessThanOrEqual(SQUEEZED + 0.001)
  })

  it('stops shrinking at the floor rather than dwindling to a thumbnail', () => {
    const tree = render(art())
    // the slot a short screen leaves once the fee card has taken its share
    measure(tree, 24, ART)
    expect(drawnScale(tree)).toBe(ART_FLOOR)
  })

  it('holds its slot open at the floor, so the surplus becomes scroll', () => {
    const tree = render(art())
    measure(tree, 24, ART)
    const style = boxes(tree)[0].props.style.flat().filter(Boolean)
    const floor = style.find((s: Record<string, number>) => s && 'minHeight' in s)
    expect(floor.minHeight).toBeCloseTo(ART * ART_FLOOR, 5)
  })

  it('is left at full size when there is room, so a tall screen is unchanged', () => {
    const tree = render(art())
    measure(tree, ROOMY, ART)
    expect(drawnScale(tree)).toBe(1)
    expect(boxes(tree)[1].props.style).toBeNull()
  })

  it('never enlarges art that is smaller than its slot', () => {
    const tree = render(art())
    measure(tree, ROOMY, 100)
    expect(drawnScale(tree)).toBe(1)
  })

  it('draws at full size before anything has been measured', () => {
    const tree = render(art())
    expect(drawnScale(tree)).toBe(1)
  })
})
