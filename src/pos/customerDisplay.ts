import { useEffect } from 'react'
import { AppState } from 'react-native'

// Optional bridge for a merchant's own customer-facing display. Emit only
// what is already on the guest screen. Never pass a Till, Sale or wallet.
export type CustomerFrame =
  | {
      stage: 'review'
      shop: string
      total: string
      items: { product: string; quantity: number; amount: string }[]
      tip: string
    }
  | { stage: 'request'; shop: string; total: string; caption: string; qr: string; expires: number }
  | { stage: 'complete'; shop: string; total: string; caption: string; stamps: number }
type Sink = (frame: CustomerFrame | null) => void
const displays = new Set<Sink>()
function paint(sink: Sink, frame: CustomerFrame | null) {
  try {
    sink(frame)
  } catch {
    /* A disconnected display must never interrupt checkout. */
  }
}
export function connectCustomerDisplay(sink: Sink) {
  displays.add(sink)
  paint(sink, null)
  return () => {
    displays.delete(sink)
    paint(sink, null)
  }
}
export function useCustomerDisplay(frame?: CustomerFrame) {
  const data = frame ? JSON.stringify(frame) : ''
  useEffect(() => {
    if (!data) return
    const frame: CustomerFrame = JSON.parse(data)
    function clear() {
      displays.forEach(s => paint(s, null))
    }
    function sync() {
      if (AppState.currentState !== 'active' || (frame.stage === 'request' && Date.now() >= frame.expires))
        return clear()
      displays.forEach(s => paint(s, frame))
    }
    const sub = AppState.addEventListener('change', sync)
    const timer = frame.stage === 'request' ? setTimeout(clear, Math.max(0, frame.expires - Date.now())) : undefined
    sync()
    return () => {
      sub.remove()
      clearTimeout(timer)
      clear()
    }
  }, [data])
}
