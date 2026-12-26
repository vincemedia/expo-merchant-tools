// Pull to refresh, as Home and Activity both want it.
//
// The read behind it is local SQLite and usually lands in a few milliseconds,
// which would flick the spinner on and straight off again and read as the
// gesture having been ignored. So the spinner is held for a beat, and the pull
// answers in the hand the moment it fires.
import { useCallback, useEffect, useRef, useState } from 'react'
import { haptics } from './haptics'

/** long enough for the spinner to be seen as an answer, short enough not to wait on */
const BEAT = 600

export function usePullToRefresh(reload: () => void) {
  const [refreshing, setRefreshing] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current)
    },
    []
  )
  const onRefresh = useCallback(() => {
    haptics.confirm()
    setRefreshing(true)
    reload()
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      timer.current = null
      setRefreshing(false)
    }, BEAT)
  }, [reload])
  return { refreshing, onRefresh }
}
