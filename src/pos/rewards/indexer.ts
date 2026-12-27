// The wallet page and the till can each have more than one scan in flight.
// Pace reads across all lookup() instances without caching spend decisions.
let next = 0
export async function paceRead(signal: AbortSignal) {
  while (next > Date.now()) {
    const delay = next - Date.now()
    if (delay > 15000)
      next = 0 // device clock moved backwards
    else await new Promise(resolve => setTimeout(resolve, delay))
    if (signal.aborted) throw Error('Card check timed out. Try again.')
  }
  next = Date.now() + 360
}
export function pauseReads(ms: number) {
  next = Math.max(next, Date.now() + ms)
}
