import React from 'react'
import { View, useWindowDimensions } from 'react-native'
import { ShoppingBag, Store, Wallet, type LucideIcon } from 'lucide-react-native'
import { copy } from '../i18n/merchant'
import { EmptyArt, type Scene } from './EmptyArt'
import { B, T } from './ui'
import type { Till } from './useTill'

type Action = { label: string; icon: LucideIcon; on: () => void }

export function orderAction({ shift, go, b }: Till): Action {
  if (!shift) return { label: copy('startShift'), icon: Wallet, on: () => go('Shift') }
  if (b.lines.length) return { label: copy('viewBasket'), icon: ShoppingBag, on: () => go('Basket') }
  return { label: copy('startOrder'), icon: Store, on: () => go('Counter') }
}

export function EmptyState({
  scene,
  title,
  hint,
  action,
  compact
}: {
  scene: Scene
  title: string
  hint?: string
  action: Action
  compact?: boolean
}) {
  const { height } = useWindowDimensions()
  const small = compact || height < 600
  return (
    <View
      style={{
        width: '100%',
        maxWidth: compact ? 390 : undefined,
        alignSelf: 'center',
        flexDirection: compact ? 'row' : 'column',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: small ? 6 : 24,
        gap: small ? 6 : 10
      }}
    >
      <EmptyArt scene={scene} compact={small} />
      <View style={{ alignItems: 'center', gap: small ? 6 : 10, flexShrink: 1, flexGrow: compact ? 1 : 0 }}>
        <T heading bold center size={small ? 18 : 22}>
          {title}
        </T>
        {!!hint && (
          <T center muted size={15} style={{ maxWidth: 310 }}>
            {hint}
          </T>
        )}
        <B {...action} style={{ marginTop: small ? 4 : 10, paddingHorizontal: compact ? 12 : 22, maxWidth: '100%' }} />
      </View>
    </View>
  )
}
