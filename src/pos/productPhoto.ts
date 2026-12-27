import type { ImageSourcePropType } from 'react-native'
import type { Item } from './store'

// Keep bundled assets out of the store, sync payloads and receipts. Check the
// original label too, so repurposing a sample SKU doesn't leave a stale photo.
const cafe: Record<string, [string, ImageSourcePropType]> = {
  p0: ['Cappuccino', require('../../assets/cafe/cappuccino.jpg')],
  p1: ['Flat white', require('../../assets/cafe/flat-white.jpg')],
  p2: ['Espresso', require('../../assets/cafe/espresso.jpg')],
  p3: ['Latte', require('../../assets/cafe/latte.jpg')],
  p4: ['Iced coffee', require('../../assets/cafe/iced-coffee.jpg')],
  p5: ['Matcha', require('../../assets/cafe/matcha.jpg')],
  p6: ['Mint tea', require('../../assets/cafe/mint-tea.jpg')],
  p7: ['Orange juice', require('../../assets/cafe/orange-juice.jpg')],
  p8: ['Croissant', require('../../assets/cafe/croissant.jpg')],
  p9: ['Banana bread', require('../../assets/cafe/banana-bread.jpg')],
  p10: ['Cookie', require('../../assets/cafe/cookie.jpg')],
  p11: ['Baguette', require('../../assets/cafe/baguette.jpg')]
}

export function productPhoto(
  item: Pick<Item, 'id' | 'name' | 'photo'>,
  demo: boolean
): ImageSourcePropType | undefined {
  if (item.photo) return { uri: item.photo }
  const sample = demo && cafe[item.id]
  if (sample && sample[0] === item.name) return sample[1]
}
