// Opening a payment, from wherever the row happens to be.
//
// On a phone a row pushes the detail route. In a two-pane layout the detail
// is already on screen beside the list, so pushing would cover the list with
// a copy of the thing next to it — the row has to change the selection
// instead. Rows should not have to know which of those they are in, so they
// ask for the verb and get whichever one is in force.
//
// Default is the push, so any row rendered outside a provider — every row on
// a phone — behaves exactly as it always has.
import React, { createContext, useContext } from 'react'
import { useRouter } from 'expo-router'

type Open = (id: string) => void

const OpenPaymentContext = createContext<Open | null>(null)

export function OpenPaymentProvider({ open, children }: { open: Open; children: React.ReactNode }) {
  return <OpenPaymentContext.Provider value={open}>{children}</OpenPaymentContext.Provider>
}

/** How this row should open a payment: select it, or navigate to it. */
export function useOpenPayment(): Open {
  const selecting = useContext(OpenPaymentContext)
  const router = useRouter()
  return selecting ?? (id => router.push({ pathname: '/activity/[id]', params: { id } }))
}
