import { menuBounds, optionIndex } from '../src/pos/menu'

const values = ['All', 'Paid', 'Pending', 'Cash']
it('wraps keyboard focus, skips disabled rows and handles a fully disabled picker', () => {
  const skip = ['Paid', 'Cash']
  expect(optionIndex(values, skip, 0, 'ArrowDown')).toBe(2)
  expect(optionIndex(values, skip, 0, 'ArrowUp')).toBe(2)
  expect(optionIndex(values, skip, 2, 'ArrowDown')).toBe(0)
  expect(optionIndex(values, skip, 0, 'End')).toBe(2)
  expect(optionIndex(values, skip, 2, 'Home')).toBe(0)
  expect(optionIndex(values, values, 0, 'ArrowDown')).toBe(-1)
  expect(optionIndex([], [], 0, 'Home')).toBe(-1)
})

it('clamps a menu to the usable viewport in a sheet or landscape split view', () => {
  const safe = { left: 36, right: 24, top: 20, bottom: 30 }
  const screen = { width: 360, height: 480 }
  const anchor = { x: 290, y: 370, w: 60, h: 48 }
  expect(menuBounds(anchor, screen, safe, 420)).toEqual({ left: 104, width: 220, bottom: 116, maxHeight: 332 })
  expect(menuBounds({ ...anchor, x: 10, y: 40, w: 450 }, screen, safe, 420)).toEqual({
    left: 48,
    width: 276,
    top: 94,
    maxHeight: 344
  })
  expect(menuBounds({ ...anchor, y: 60 }, { ...screen, height: 155 }, safe, 420)).toMatchObject({
    top: 32,
    maxHeight: 81
  })
})
