import React, { useState } from 'react'
import { View, useWindowDimensions } from 'react-native'
import {
  BarChart3,
  ChevronRight,
  Coffee,
  Gift,
  Package,
  ReceiptText,
  Store,
  type LucideIcon
} from 'lucide-react-native'
import { copy } from '../i18n/merchant'
import { B, Disclosure, Row, Sheet, T, useColors } from './ui'
import type { Till } from './useTill'

export type SetupRole = 'Merchant' | 'Cashier' | ''

function Task({ icon: Icon, label, detail, on }: { icon: LucideIcon; label: string; detail: string; on: () => void }) {
  const c = useColors()
  return (
    <B quiet label={label} hint={detail} on={on} style={{ backgroundColor: c.card, gap: 12, borderRadius: 18 }}>
      <Icon color={c.accentText} size={22} />
      <View style={{ flex: 1 }}>
        <T bold>{label}</T>
        <T size={14} muted>
          {detail}
        </T>
      </View>
      <ChevronRight color={c.muted} size={18} />
    </B>
  )
}

export function ResetDemo({ t }: { t: Till }) {
  return (
    <Disclosure label={copy('posResetDemo')}>
      <T>{copy('resetPractice')}</T>
      <B alert label={copy('posDeletePracticeData')} disabled={t.busy} on={t.resetDemo} />
    </Disclosure>
  )
}

export function Demo({
  t,
  close,
  start,
  setup
}: {
  t: Till
  close: () => void
  start: () => void
  setup: (role: SetupRole) => void
}) {
  const [reset, confirm] = useState(false)
  const { height, fontScale } = useWindowDimensions()
  if (!t.demo || t.ticket || t.job || t.busy) return null
  const sold = t.s.sales.some(sale => sale.paid)
  const open = (next: () => void) => () => {
    close()
    next()
  }
  if (reset) {
    return (
      <Sheet
        title={copy('posResetDemo')}
        close={() => confirm(false)}
        footer={<B soft label={copy('keepPractice')} on={() => confirm(false)} />}
      >
        <T>{copy('resetPractice')}</T>
        <B alert label={copy('posDeletePracticeData')} on={open(t.resetDemo)} />
      </Sheet>
    )
  }
  const actions = (
    <View style={{ gap: 8 }}>
      <T center muted size={14}>
        {copy(t.stored ? 'returnTillHint' : 'cleanStart')}
      </T>
      <B
        icon={Store}
        label={copy(t.stored ? 'returnTill' : 'owner')}
        on={open(() => setup(t.stored ? '' : 'Merchant'))}
      />
      <Row style={{ gap: 4 }}>
        {!t.stored && (
          <B quiet style={{ flex: 1, paddingHorizontal: 2 }} label={copy('pair')} on={open(() => setup('Cashier'))} />
        )}
        <B quiet style={{ flex: 1, paddingHorizontal: 2 }} label={copy('posResetDemo')} on={() => confirm(true)} />
      </Row>
    </View>
  )
  const pin = height >= 640 && fontScale <= 1.25
  return (
    <Sheet title={copy('exploreDemo')} close={close} footer={pin && actions}>
      <T>{copy('practiceOnly')}</T>
      <Task
        icon={Coffee}
        label={copy(t.shift ? 'posGuideMeThroughASale' : 'demoShift')}
        detail={copy(!t.shift ? 'demoShiftHint' : t.b.lines.length ? 'demoContinue' : 'practiceOrder')}
        on={open(() => {
          if (!t.shift) return t.go('Shift')
          t.go('Counter')
          start()
        })}
      />
      {sold && (
        <>
          <Task
            icon={BarChart3}
            label={copy('demoReports')}
            detail={copy('demoReportsHint')}
            on={open(() => t.go('Reports'))}
          />
          <Task
            icon={ReceiptText}
            label={copy('demoReceipt')}
            detail={copy('demoReceiptHint')}
            on={open(() => t.go('Sales'))}
          />
        </>
      )}
      <Task icon={Package} label={copy('demoStock')} detail={copy('demoStockHint')} on={open(() => t.go('Stock'))} />
      <Task icon={Gift} label={copy('demoRewards')} detail={copy('demoRewardsHint')} on={open(() => t.go('Loyalty'))} />
      {!pin && actions}
    </Sheet>
  )
}
