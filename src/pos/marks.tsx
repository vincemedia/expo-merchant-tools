import React from 'react'
import { View } from 'react-native'
import {
  Banknote,
  Bitcoin,
  Coins,
  CreditCard,
  CircleDollarSign,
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
import { dark, useColors } from './ui'
import type { Tender } from './store'

export function Mark({ icon: Icon, tone, size = 40 }: { icon: LucideIcon; tone: string; size?: number }) {
  const night = useColors() === dark
  return (
    <View
      style={{
        width: size,
        height: size,
        backgroundColor: tone + (night ? '36' : '1c'),
        borderRadius: size / 2,
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      <Icon color={night ? '#fff' : tone} size={Math.round(size * 0.54)} strokeWidth={1.9} />
    </View>
  )
}
const tenders: Record<Tender, [LucideIcon, string]> = {
  Cash: [Banknote, '#108553'],
  BSV: [Bitcoin, '#b46602'],
  Card: [CreditCard, '#3654c4'],
  Stablecoin: [CircleDollarSign, '#0071cd'],
  'Other crypto': [Coins, '#8440b8']
}
export function TenderMark({ tender }: { tender: Tender }) {
  const [icon, tone] = tenders[tender]
  return <Mark icon={icon} tone={tone} />
}

const café: Record<string, [LucideIcon, string]> = {
  Cappuccino: [Coffee, '#9b4c29'],
  'Flat white': [Milk, '#3b67bf'],
  Espresso: [Bean, '#844424'],
  Latte: [Coffee, '#c26512'],
  'Iced coffee': [CupSoda, '#295dbe'],
  Matcha: [IceCreamBowl, '#30814c'],
  'Mint tea': [Leaf, '#217958'],
  'Orange juice': [Citrus, '#c46205'],
  Croissant: [Croissant, '#bc5d00'],
  'Banana bread': [CakeSlice, '#85549e'],
  Cookie: [Cookie, '#a35724'],
  Baguette: [Sandwich, '#a77909']
}
export function ProductMark({ name, category }: { name: string; category: string }) {
  const fallback: [LucideIcon, string] =
    category === 'Food'
      ? [Croissant, '#ad5910']
      : category === 'Drinks'
        ? [GlassWater, '#197967']
        : category === 'Coffee'
          ? [Coffee, '#954719']
          : [Package, '#1766ce']
  const [icon, tone] = Object.hasOwn(café, name) ? café[name] : fallback
  return <Mark icon={icon} tone={tone} size={42} />
}
