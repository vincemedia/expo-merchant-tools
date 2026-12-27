import React from 'react'
import { Share } from 'react-native'
import { copy } from '../i18n/merchant'
import { shiftReport, shiftTitle } from './handover'
import { B, Box, Disclosure, T } from './ui'
import type { Till } from './useTill'
import type { Shift } from './store'
export function ShiftReport({ t, x, current = false }: { t: Till; x: Shift; current?: boolean }) {
  return (
    <Disclosure label={current ? copy('shiftReport') : shiftTitle(t.s, x)}>
      <Report t={t} x={x} />
    </Disclosure>
  )
}
function Report({ t, x }: { t: Till; x: Shift }) {
  const message = shiftReport(t.s, x, t.demo)
  return (
    <Box>
      <T>{message}</T>
      <B soft label={copy('shareShift')} on={() => void t.run(() => Share.share({ message }))} />
    </Box>
  )
}
