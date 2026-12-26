// Safari bridge (@bsv/expo-safari-wallet-bridge): lets a page in iOS Safari use this wallet. Mounted once,
// inside the wallet provider and beside the permission sheet (app/_layout.tsx). It hands the kit's runtime
// the native module and the active profile's identity key; it resets nothing itself: logout and Delete
// Wallet both run the core's logout, whose session teardown resets the bridge (kit SafariBridgeHost).
import React, { useCallback, useMemo, useRef } from 'react'
import { Platform } from 'react-native'
import { useWallet } from '@bsv/expo-wallet-toolbox'
import { getBsvBridgeNative, SafariBridgeHost, type BsvBridgeNative } from '@bsv/expo-safari-wallet-bridge'

/** The kit's native module, or undefined off iOS and in a build without the module (a stale dev client). */
function loadNative(): BsvBridgeNative | undefined {
  if (Platform.OS !== 'ios') return undefined
  try {
    return getBsvBridgeNative()
  } catch (e) {
    console.warn('[safari-bridge] native module unavailable', e)
    return undefined
  }
}

export function SafariBridge({ native }: { native?: BsvBridgeNative }): React.ReactElement | null {
  const { managers, adminOriginator } = useWallet()
  const wallet = useRef(managers.permissionsManager)
  wallet.current = managers.permissionsManager
  const originator = useRef(adminOriginator)
  originator.current = adminOriginator
  const resolved = useMemo(() => native ?? loadNative(), [native])
  // the active profile's identity key, read the way the profile handle reads it
  const getIdentityKey = useCallback(async (): Promise<string | null> => {
    const w = wallet.current
    if (!w) return null
    const r = await w.getPublicKey({ identityKey: true }, originator.current).catch(() => null)
    return r?.publicKey ?? null
  }, [])
  if (!resolved) return null
  return <SafariBridgeHost native={resolved} getIdentityKey={getIdentityKey} />
}
