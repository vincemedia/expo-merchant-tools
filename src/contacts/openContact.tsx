// Opening a contact, from wherever the row happens to be.
//
// The twin of src/activity/openPayment.tsx, and for the same reason: in a
// two-pane layout the contact is already beside the list, so a row has to
// change the selection rather than push a route over the thing next to it.
// Outside a provider — which is every row on a phone — this is the push the
// list has always done.
import React, { createContext, useContext } from 'react'
import { useRouter } from 'expo-router'

type Open = (identityKey: string) => void

const OpenContactContext = createContext<Open | null>(null)

export function OpenContactProvider({ open, children }: { open: Open; children: React.ReactNode }) {
  return <OpenContactContext.Provider value={open}>{children}</OpenContactContext.Provider>
}

export function useOpenContact(): Open {
  const selecting = useContext(OpenContactContext)
  const router = useRouter()
  return selecting ?? (key => router.push({ pathname: '/contacts/[key]', params: { key } }))
}
