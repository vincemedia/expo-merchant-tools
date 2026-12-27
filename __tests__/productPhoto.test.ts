import { productPhoto } from '../src/pos/productPhoto'
import { fresh, menu } from '../src/pos/store'

it('provides local photography for every café item without copying it into the store', () => {
  const cafe = fresh(undefined, true)
  expect(cafe.items).toHaveLength(12)
  for (const item of cafe.items) {
    expect(productPhoto(item, true)).toBeDefined()
    expect(item.photo).toBeUndefined()
    expect(productPhoto(item, false)).toBeUndefined()
  }
  expect(fresh().items).toEqual([])
})

it('lets uploaded images win and avoids stale images when sample products change', () => {
  const changed = { ...menu[0], name: 'Soda' }
  expect(productPhoto(changed, true)).toBeUndefined()
  expect(productPhoto({ ...menu[0], id: 'my-coffee' }, true)).toBeUndefined()
  const photo = 'data:image/jpeg;base64,DA=='
  for (const demo of [true, false]) expect(productPhoto({ ...menu[0], photo }, demo)).toEqual({ uri: photo })
})
