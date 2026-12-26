// The slice a link brought in (src/restore/sliceLink.ts), for screens.
import { useEffect, useSyncExternalStore } from 'react'
import { showToast } from '../ui/Toast'
import { SLICE_COPY } from '../print/sliceCopy'
import { hasPendingSlice, subscribePendingSlice, takePendingSlice } from './sliceLink'

/** Whether a slice link is waiting for the import sheet. */
export const usePendingSlice = (): boolean => useSyncExternalStore(subscribePendingSlice, hasPendingSlice, hasPendingSlice)

/**
 * Home, with a wallet on the phone: a slice can't replace it, so a scanned
 * slice link is said no to, and the slice is dropped from memory then.
 */
export function useRefuseSliceLink(walletHere: boolean): void {
  const waiting = usePendingSlice()
  useEffect(() => {
    if (!waiting || !walletHere) return
    if (takePendingSlice()) showToast(SLICE_COPY.walletHere, { type: 'error' })
  }, [waiting, walletHere])
}
