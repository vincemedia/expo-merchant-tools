import React, { useState } from 'react'
import { copy } from '../i18n/merchant'
import { chain } from './gateway'
import { broadcasterUrl, transactionStatus, type Verdict } from './broadcaster'
import { B, T, useColors } from './ui'
export function StatusCheck({ id }: { id: string }) {
  const [state, set] = useState<Verdict | 'mined' | 'checking' | 'noStatus'>()
  const c = useColors()
  return (
    <>
      <B
        soft
        label={copy('verifyPayment')}
        disabled={state === 'checking'}
        on={async () => {
          set('checking')
          try {
            set(await transactionStatus(broadcasterUrl(chain, process.env.EXPO_PUBLIC_BSV_BROADCASTER_URL), id))
          } catch {
            set('noStatus')
          }
        }}
      />
      {!!state && (
        <T
          center
          bold
          color={
            state === 'conflict' || state === 'rejected'
              ? c.red
              : state === 'mined' || state === 'seen'
                ? c.green
                : c.muted
          }
        >
          {copy(state)}
        </T>
      )}
    </>
  )
}
