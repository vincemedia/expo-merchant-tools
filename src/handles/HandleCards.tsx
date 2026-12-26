// Home's two handle cards and where their buttons go: "Claim again" (a
// subscription that pays for no handle) to Profile, which claims with the
// purchase the store already has; "Buy back" (a released handle) to Profile's
// handle sheet, a normal purchase.
import React from 'react'
import { useRouter } from 'expo-router'
import { LapseCard } from './LapseCard'
import { ReleasedNotice } from './ReleasedNotice'
import { buyBackRoute, claimAgainRoute } from './claimAgain'
import type { HandlePhase, HandleStatus } from './status'

export function HandleCards({ status, phase }: { status: HandleStatus | null; phase: HandlePhase | null }) {
  const router = useRouter()
  return (
    <>
      <LapseCard status={status} phase={phase} onClaimAgain={handle => router.push(claimAgainRoute(handle))} />
      <ReleasedNotice status={status} phase={phase} onBuyBack={handle => router.push(buyBackRoute(handle))} />
    </>
  )
}
