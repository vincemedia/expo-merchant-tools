import React from 'react'
import { View } from 'react-native'
import {
  Banknote,
  Bitcoin,
  CreditCard,
  Coffee,
  Cookie,
  Croissant,
  CupSoda,
  GlassWater,
  Leaf,
  Milk,
  Package,
  Sandwich,
  Citrus,
  CakeSlice,
  Bean,
  IceCreamBowl,
  type LucideIcon
} from 'lucide-react-native'
import { useColors } from './ui'
import type { Tender } from './store'

export function Mark({ icon: Icon, tone, size = 40 }: { icon: LucideIcon; tone: string; size?: number }) {
  const c = useColors()
  return (
    <View
      style={{
        width: size,
        height: size,
        backgroundColor: tone === c.goldDeep ? c.wash : tone + '1c',
        borderRadius: size / 2,
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      <Icon color={tone} size={Math.round(size * 0.54)} strokeWidth={1.9} />
    </View>
  )
}
const tenders: Record<Tender, [LucideIcon, 'green' | 'goldDeep' | 'purple']> = {
  Cash: [Banknote, 'green'],
  BSV: [Bitcoin, 'goldDeep'],
  Card: [CreditCard, 'purple']
}
export function TenderMark({ tender }: { tender: Tender }) {
  // Older practice receipts can still contain a retired method.
  const [icon, tone] = tenders[tender] ?? tenders.Card
  return <Mark icon={icon} tone={useColors()[tone]} />
}

const café: Record<string, LucideIcon> = {
  Cappuccino: Coffee,
  'Flat white': Milk,
  Espresso: Bean,
  Latte: Coffee,
  'Iced coffee': CupSoda,
  Matcha: IceCreamBowl,
  'Mint tea': Leaf,
  'Orange juice': Citrus,
  Croissant: Croissant,
  'Banana bread': CakeSlice,
  Cookie: Cookie,
  Baguette: Sandwich
}
export function ProductMark({ name, category, size = 42 }: { name: string; category: string; size?: number }) {
  const c = useColors()
  const fallback =
    category === 'Food' ? Croissant : category === 'Drinks' ? GlassWater : category === 'Coffee' ? Coffee : Package
  const icon = Object.hasOwn(café, name) ? café[name] : fallback
  const tone =
    category === 'Coffee' ? c.goldDeep : category === 'Drinks' ? c.green : category === 'Food' ? c.purple : c.primary
  return <Mark icon={icon} tone={tone} size={size} />
}
