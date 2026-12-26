// Back to Home, without a second Home on the stack.
//
// Home is singular in the root stack (app/_layout.tsx: dangerouslySingular),
// which keeps push and navigate (deep links too) to one Home. A replace does
// not check that: router.replace('/') or <Redirect href="/"> over a screen
// pushed from Home leaves [Home, Home]. Two Homes each read their own payments
// and coins, and each saves its own homeShape: they wrote it back and forth
// until React stopped them ("Maximum update depth exceeded").
//
// dismissTo pops back to the Home already on the stack; with none there (the
// welcome screens, a cold-start deep link), it replaces the screen with Home.
// __tests__/homeSingular.test.js keeps replace('/') and <Redirect href="/"> out.
import { useCallback } from 'react'
import { useFocusEffect, useRouter, type ImperativeRouter } from 'expo-router'

/** Home: the one on the stack, or Home in place of this screen when there's none. */
export function goHome(router: Pick<ImperativeRouter, 'dismissTo'>) {
  router.dismissTo('/')
}

/** <Redirect href="/"> that goes back to the Home on the stack. */
export function HomeRedirect() {
  const router = useRouter()
  useFocusEffect(
    useCallback(() => {
      goHome(router)
    }, [router])
  )
  return null
}
